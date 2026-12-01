/* Deer with chickadees + rabbits by the lake: approved standalone preview (anim-deer.html) wrapped for the village.
   Two patches in forest-painting px; village.html packs them into the forest atlas texture before the colour grade. */
(function(){
const IMG_W=2752,IMG_H=1536,IMG_R=IMG_W/IMG_H;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const PATCH=[{x:740,y:760,w:360,h:400},{x:2090,y:1130,w:340,h:270}];
PATCH.forEach(p=>{p.cv=document.createElement('canvas');p.cv.width=p.w;p.cv.height=p.h;p.g=p.cv.getContext('2d')});
let o=PATCH[0].g,R0=PATCH[0];function usePatch(i){o=PATCH[i].g;R0=PATCH[i]}
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}
['d_plate','d_body','d_head','d_tail','r_plate','r_small','r_big'].forEach(n=>load(n,'deer/'+n+'.png'));
/* ---------- shared helpers ---------- */
function rnd(s){const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
const SNOW=[253,251,249],SNOWSH=[198,210,230];
const E={l:t=>t,io:ease,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,b:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*E[b[2]||'io']((t-a[0])/(b[0]-a[0]))}return K[K.length-1][1]}
const D=Math.PI/180,PI=Math.PI;
function blob(c,x,y,r,seed,ink,alpha){c.save();c.globalAlpha*=alpha;c.beginPath();const n=8,P=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=1+.2*(rnd(seed+i)-.5);P.push([x+Math.cos(a)*r*k,y+Math.sin(a)*r*.82*k])}
  for(let i=0;i<=n;i++){const p=P[i%n],q=P[(i+1)%n];const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(!i)c.moveTo(m[0],m[1]);else c.quadraticCurveTo(p[0],p[1],m[0],m[1])}c.closePath();
  const gr=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);gr.addColorStop(0,`rgb(${SNOW})`);gr.addColorStop(.6,`rgb(${SNOW})`);gr.addColorStop(1,`rgb(${SNOWSH})`);c.fillStyle=gr;c.fill();
  if(ink){c.strokeStyle=`rgba(30,24,32,${ink})`;c.lineWidth=Math.max(.8,r*.1);c.stroke()}c.restore()}
function lidOver(c,x,y,rx,ry,k,fur){if(k<.02)return;c.save();c.beginPath();c.ellipse(x,y,rx+1.3,ry+1.3,0,0,6.283);c.clip();const top=y-ry-1.3,e=top+(ry+1.3)*2*k;
  c.fillStyle=fur;c.fillRect(x-rx-2,top-1,rx*2+4,e-top+1);c.strokeStyle='rgb(30,20,16)';c.lineWidth=k>.95?1.6:1.1;c.beginPath();c.moveTo(x-rx-1,e-(k>.95?1:0));c.quadraticCurveTo(x,e+1.2,x+rx+1,e-(k>.95?1:0));c.stroke();c.restore()}
const parts=[];
function drawParts(dt,pi){usePatch(pi);for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(p.pi!==pi)continue;p.t+=dt;const a=clamp(1-p.t/p.life,0,1);if(a<=0){parts.splice(i,1);continue}
  p.vy+=(p.g??480)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;blob(o,p.x-R0.x,p.y-R0.y,p.r,p.s,p.r>3?.35:0,Math.min(1,a*1.8))}}
function puff(pi,x,y,n,spd,seed){for(let i=0;i<n;i++){const a=-PI/2+(rnd(seed+i)-.5)*2.4,s=spd*(.4+rnd(seed+i*3)*.7);parts.push({pi,x:x+(rnd(seed+i*5)-.5)*10,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:1.5+rnd(seed+i*2)*2.2,t:0,life:.6+rnd(seed+i)*.4,s:seed+i})}}

/* ---------- chickadees (drawn in the painting's ink-and-wash style) ---------- */
function bird(c,x,y,face,flap,perched,s=1.5){c.save();c.translate(x,y);c.scale(face*s,s);c.lineJoin=c.lineCap='round';
  const ink='rgba(28,22,24,.9)';c.lineWidth=.9;c.strokeStyle=ink;
  if(!perched){const w=Math.sin(flap)*7;c.fillStyle='rgb(120,118,120)';c.beginPath();c.moveTo(-1,-7);c.quadraticCurveTo(-5,-9-w,-9,-8-w*1.6);c.quadraticCurveTo(-4,-5,1,-6);c.closePath();c.fill();c.stroke()}
  c.fillStyle='rgb(110,108,112)';c.beginPath();c.moveTo(-6,-6);c.lineTo(-13,-5+(perched?2:0));c.lineTo(-12,-3+(perched?2:0));c.lineTo(-5,-4);c.closePath();c.fill();c.stroke(); // tail
  c.fillStyle='rgb(214,196,172)';c.beginPath();c.ellipse(-1,-6,6.4,4.6,-.12,0,6.283);c.fill();c.stroke(); // body
  c.fillStyle='rgb(244,240,232)';c.beginPath();c.ellipse(0,-4.6,4.2,2.6,-.1,0,6.283);c.fill();
  c.fillStyle='rgb(132,130,134)';c.beginPath();c.ellipse(-2.6,-6.8,3.8,2.4,-.25,0,6.283);c.fill(); // folded wing
  c.fillStyle='rgb(244,240,232)';c.beginPath();c.arc(4.4,-10.6,3.8,0,6.283);c.fill();c.stroke(); // head
  c.fillStyle='rgb(26,22,24)';c.beginPath();c.arc(4.4,-10.6,3.8,PI*1.02,PI*2.05);c.closePath();c.fill(); // cap
  c.beginPath();c.moveTo(5.5,-8.6);c.quadraticCurveTo(7,-7,5,-6.6);c.quadraticCurveTo(4,-7.6,5.5,-8.6);c.fill(); // bib
  c.fillStyle='rgb(10,8,8)';c.beginPath();c.arc(5.6,-10.4,.8,0,6.283);c.fill();
  c.fillStyle='rgb(60,50,44)';c.beginPath();c.moveTo(8,-10.2);c.lineTo(10,-9.8);c.lineTo(8,-9.2);c.fill();
  if(perched){c.strokeStyle='rgba(40,30,26,.9)';c.lineWidth=.8;c.beginPath();c.moveTo(-1,-1.6);c.lineTo(-1,0);c.moveTo(1.5,-1.6);c.lineTo(1.5,0);c.stroke()}
  if(!perched){const w=Math.sin(flap)*7;c.fillStyle='rgb(140,138,142)';c.strokeStyle=ink;c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(-3,-12-w,-7,-15-w*1.8);c.quadraticCurveTo(-1,-10,2,-7);c.closePath();c.fill();c.stroke()}
  c.restore()}

/* ---------- the deer: body, head-and-antlers, tail cut from the painting ---------- */
const DEER={origin:[780,820],off:{body:[28,140],head:[149,19],tail:[29,159],plate:[26,17]},neck:[186,168],tailP:[48,170],eye:[204,112.5,5,3.6],FUR:'rgb(178,142,110)',
  perch:[[171,23],[222,21],[256,55]]};
const deer={t:-1,blinkAt:2,blink:0,flickAt:3,flick:0};
const birds=[ // start point (painting px relative to deer origin), perch index, arrival time, facing when perched
  {from:[-160,-140],p:0,arrive:1.2,face:1},{from:[420,-120],p:1,arrive:2.5,face:-1},{from:[420,60],p:2,arrive:3.5,face:-1}];
const DSEQ={
  head:[[0,0],[.25,-3,'o'],[1.2,-3],[1.28,-1,'o'],[1.45,-3],[2.5,-3],[2.58,0,'o'],[2.75,-2.4],[3.5,-2.4],[3.6,2.6,'o'],[3.8,1.2],[4.4,-1.5],[4.75,3,'io'],[4.85,3],[5.6,0],[6,0]],
  sx:[[0,1],[3.9,1],[4.3,1.025,'io'],[4.75,1.025],[5.2,1]],
  look:[[0,0],[1.25,0],[1.5,1,'o'],[2.2,1],[2.4,0],[3.55,0],[3.75,1,'o'],[4.5,1],[4.65,0]],
};
function deerGo(){if(deer.t>=0)return;deer.t=0;deer.flick=.35}
function deerPose(T,dt){const P={head:Math.sin(T*.7)*.6*D,tail:0,lid:0,look:0,sx:1,sy:1+.005*Math.sin(T*1.9)};
  deer.blinkAt-=dt;if(deer.blinkAt<0){deer.blink=.18;deer.blinkAt=3+Math.random()*3}if(deer.blink>0){deer.blink-=dt;P.lid=1}
  deer.flickAt-=dt;if(deer.flickAt<0){deer.flick=.35;deer.flickAt=2.5+Math.random()*4}
  if(deer.flick>0){deer.flick-=dt;const k=1-deer.flick/.35;P.tail=-Math.sin(k*PI)*28*D*(1+.3*Math.sin(k*PI*3))}
  if(deer.t>=0){const t=deer.t;P.head+=tr(DSEQ.head,t)*D;P.sx=tr(DSEQ.sx,t);P.look=tr(DSEQ.look,t);
    if(t>2.6&&t<3.05){const k=(t-2.6)/.45;P.lid=Math.max(P.lid,k<.35?k/.35:k<.6?1:(1-k)/.4)} // deadpan slow blink
    if(t>4.7&&t<4.95)P.lid=Math.max(P.lid,.8);
    if(t>4.85&&t<5.6){const k=1-(t-4.85)/.75;P.head+=Math.sin((t-4.85)*2*PI*7.5)*7*D*k;P.sx*=1+.01*Math.sin((t-4.85)*40)*k}
    if(t>5.7&&t<6)deer.flick=Math.max(deer.flick,.0)}
  return P}
function birdState(B,t,P){ // where each bird is, in deer-local coordinates (before the head transform when perched)
  const pp=DEER.perch[B.p],fly=.75;const leave=4.88+B.p*.06;
  if(t<B.arrive-fly)return null;
  if(t<B.arrive){const k=(t-(B.arrive-fly))/fly,e=E.o(k);const mx=(B.from[0]+pp[0])/2,my=Math.min(B.from[1],pp[1])-50;
    const x=(1-e)*(1-e)*B.from[0]+2*(1-e)*e*mx+e*e*pp[0],y=(1-e)*(1-e)*B.from[1]+2*(1-e)*e*my+e*e*pp[1];return{x,y,face:B.from[0]<pp[0]?1:-1,flap:t*38,perched:false,local:false}}
  if(t<leave){const k=t-B.arrive;const bob=k<.25?Math.sin(k/.25*PI)*2.5:0;const hop=(Math.floor((t-B.arrive)/0.9+B.p)%3===0&&((t-B.arrive)%0.9)<.18)?Math.sin(((t-B.arrive)%0.9)/.18*PI)*3:0;
    return{x:pp[0],y:pp[1]+bob-hop,face:(t>3.9&&t<4.3&&B.p===1)?-B.face:B.face,perched:true,local:true}}
  const k=t-leave;if(k>1.6)return null;const dir=[-1,.4,1][B.p];
  return{x:pp[0]+dir*k*140+Math.sin(k*9)*4,y:pp[1]-k*120-k*k*40,face:dir<0?-1:1,flap:t*40,perched:false,local:true,fromHead:true}}
function drawDeer(P){usePatch(0);o.clearRect(0,0,R0.w,R0.h);const O=DEER.origin;o.save();o.translate(O[0]-R0.x,O[1]-R0.y);
  o.drawImage(IMG.d_plate,DEER.off.plate[0],DEER.off.plate[1]);
  o.translate(110,320);o.scale(P.sx,P.sy);o.translate(-110,-320);
  o.drawImage(IMG.d_body,DEER.off.body[0],DEER.off.body[1]);
  const tp=DEER.tailP;o.save();o.translate(tp[0],tp[1]);o.rotate(P.tail);o.translate(-tp[0],-tp[1]);o.drawImage(IMG.d_tail,DEER.off.tail[0],DEER.off.tail[1]);o.restore();
  const n=DEER.neck;o.save();o.translate(n[0],n[1]);o.rotate(P.head);o.translate(-n[0],-n[1]);o.drawImage(IMG.d_head,DEER.off.head[0],DEER.off.head[1]);
  const [ex,ey,rx,ry]=DEER.eye;if(P.look>.02){o.fillStyle='rgb(250,246,240)';o.beginPath();o.ellipse(ex,ey,rx,ry,0,0,6.283);o.fill();o.fillStyle='rgb(26,18,16)';o.beginPath();o.ellipse(ex+.6*P.look,ey-1.6*P.look,2.9,2.7,0,0,6.283);o.fill();o.strokeStyle='rgba(26,18,16,.9)';o.lineWidth=.9;o.beginPath();o.ellipse(ex,ey,rx,ry,0,0,6.283);o.stroke()}
  lidOver(o,ex,ey,rx,ry,P.lid,DEER.FUR);
  const t=deer.t;if(t>=0)birds.forEach(B=>{const s=birdState(B,t,P);if(s&&s.local&&s.perched)bird(o,s.x,s.y,s.face,0,true)});
  o.restore();
  if(t>=0)birds.forEach(B=>{const s=birdState(B,t,P);if(s&&!s.perched){bird(o,s.x,s.y,s.face,s.flap,false)}});
  o.restore()}

/* ---------- the rabbits by the lake ---------- */
const RAB={origin:[2130,1220],off:{small:[28,50],big:[143,7],plate:[26,5]},small:{cx:70,feet:139,eye:[51.5,103.5,3.4,3.2]},big:{cx:192,feet:146,eye:[166,61,3.6,3.3]},FUR:'rgb(176,148,124)'};
const rab={t:-1,blinkAt:[2,3.4],blink:[0,0],hopAt:9,hop:0};
const RS={ // tracks for [small, big]
  small:{y:[[0,0],[.15,0],[.2,3],[.42,-42,'o'],[.62,0,'i'],[.8,0],[1.05,-6,'o'],[4.95,-6],[5.1,0,'i'],[5.4,0],[5.55,-10,'o'],[5.7,0,'i']],
    sx:[[0,1],[.15,1],[.2,1.12],[.3,.86,'o'],[.55,1],[.62,1.15,'o'],[.75,1],[.8,1],[1.05,.84,'b'],[4.95,.84],[5.1,1.14,'o'],[5.25,1],[5.7,1]],
    sy:[[0,1],[.15,1],[.2,.86],[.3,1.2,'o'],[.55,1],[.62,.84,'o'],[.75,1],[.8,1],[1.05,1.27,'b'],[4.95,1.27],[5.1,.86,'o'],[5.25,1],[5.7,1]],
    spin:[[0,0],[.3,0],[.4,-30,'o'],[.52,22,'io'],[.62,0,'io']],
    face:[[0,1],[1.3,1],[1.75,-1],[2.3,-1],[2.75,1],[3.6,1],[4.0,-1],[4.4,-1],[4.85,1]]},
  big:{y:[[0,0],[.8,0],[1.05,-6,'o'],[4.95,-6],[5.1,0,'i']],
    sx:[[0,1],[.06,1.08,'o'],[.14,1],[.3,1.08,'o'],[.38,1],[.8,1],[1.05,.84,'b'],[4.95,.84],[5.1,1.12,'o'],[5.25,1]],
    sy:[[0,1],[.06,.93,'o'],[.14,1],[.3,.93,'o'],[.38,1],[.8,1],[1.05,1.25,'b'],[4.95,1.25],[5.1,.88,'o'],[5.25,1]],
    face:[[0,1],[1.3,1],[1.75,-1],[2.3,-1],[2.75,1],[3.15,1],[3.6,-1],[4.4,-1],[4.85,1]]}};
function rabGo(){if(rab.t>=0)return;rab.t=0}
function stepTr(K,t){let v=K[0][1];for(const k of K)if(t>=k[0])v=k[1];return v}
function rabPose(T,dt,who,i){const P={y:0,sx:1,sy:1+.008*Math.sin(T*3.1+i),face:1,spin:0,lid:0};
  rab.blinkAt[i]-=dt;if(rab.blinkAt[i]<0){rab.blink[i]=.14;rab.blinkAt[i]=2.5+Math.random()*4}if(rab.blink[i]>0){rab.blink[i]-=dt;P.lid=1}
  if(i===0&&rab.t<0){rab.hopAt-=dt;if(rab.hopAt<0){rab.hop=.42;rab.hopAt=7+Math.random()*6}if(rab.hop>0){rab.hop-=dt;const k=1-rab.hop/.42;P.y=-Math.sin(k*PI)*9;P.sy*=1+Math.sin(k*PI)*.08;P.sx*=1-Math.sin(k*PI)*.05}}
  if(rab.t>=0){const t=rab.t,S=RS[who];P.y=tr(S.y,t);P.sx=tr(S.sx,t);P.sy*=tr(S.sy,t);const f=tr(S.face,t),af=Math.abs(f);P.f=f;P.y-=9*(1-af);P.sy*=1+.06*(1-af);if(S.spin)P.spin=tr(S.spin,t);
    if(t>5.1&&t<5.4)P.y+=Math.sin(t*60)*.6; // nose-twitch shiver
  }
  return P}
function drawRab(name,P){const R=RAB[name],O=RAB.origin;o.save();o.translate(O[0]-R0.x,O[1]-R0.y);
  const up=-P.y;if(up>3){o.save();o.globalAlpha=.18*clamp(1-up/60,0,1);o.fillStyle='rgb(92,112,160)';o.beginPath();o.ellipse(R.cx,R.feet+1,30*(1-up/120),4,0,0,6.283);o.fill();o.restore()}
  o.translate(R.cx,R.feet+P.y-35);o.rotate(P.spin*D);o.translate(0,35);
  // turning: a quick hop, and at the top the rabbit swaps sides through a short blend (no paper-thin flip)
  const f=P.f??1,af=Math.abs(f),wp=clamp((f+.15)/.3,0,1),k=wp*wp*(3-2*wp),narrow=.72+.28*af,lean=(1-af)*(f>0?1:-1)*.08;
  o.rotate(lean);
  const one=(side,alpha)=>{if(alpha<=.01)return;o.save();o.globalAlpha=alpha;o.scale(side*P.sx*narrow,P.sy);o.translate(-R.cx,-R.feet);
    o.drawImage(IMG['r_'+name],RAB.off[name][0],RAB.off[name][1]);const [ex,ey,rx,ry]=R.eye;lidOver(o,ex,ey,rx,ry,P.lid,RAB.FUR);o.restore()};
  if(k>=.5){one(1,1);one(-1,Math.min(1,(1-k)*2))}else{one(-1,1);one(1,Math.min(1,k*2))}
  o.restore()}
function drawRabbits(T,dt){usePatch(1);o.clearRect(0,0,R0.w,R0.h);const O=RAB.origin;o.drawImage(IMG.r_plate,O[0]-R0.x+RAB.off.plate[0],O[1]-R0.y+RAB.off.plate[1]);
  const Ps=rabPose(T,dt,'small',0),Pb=rabPose(T,dt,'big',1);drawRab('small',Ps);drawRab('big',Pb)}

let T=0;
function update(dt){T+=dt;if(pending)return false;
  if(deer.t>=0){deer.t+=dt;if(deer.t>6.6)deer.t=-1}
  if(rab.t>=0){const pr=rab.t;rab.t+=dt;const at=s=>pr<s&&rab.t>=s;
    if(at(.06))puff(1,2130+225,1220+146,5,70,3);if(at(.3))puff(1,2130+225,1220+146,5,70,9);if(at(.62))puff(1,2130+70,1220+139,6,80,17);if(at(5.1)){puff(1,2130+70,1220+139,4,60,23);puff(1,2130+192,1220+146,4,60,29)}
    if(rab.t>6.1)rab.t=-1}
  drawDeer(deerPose(T,dt));drawParts(dt,0);drawRabbits(T,dt);drawParts(dt,1);return true}
function tap(x,y){if(x>790&&x<1060&&y>820&&y<1150){const was=deer.t>=0;deerGo();return was?'busy':'start'}if(x>2150&&x<2380&&y>1225&&y<1375){const was=rab.t>=0;rabGo();return was?'busy':'start'}return false}
window.DEERPATCH={PATCH,update,tap,deer,rab,deerGo,rabGo};
})();
