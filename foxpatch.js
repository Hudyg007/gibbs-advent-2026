/* The fox pounce: approved standalone preview (anim-fox.html) wrapped for the village. Draws a patch in forest-painting pixels;
   village.html composites it into the forest texture before the colour grade. */
(function(){
const IMG_W=2752,IMG_H=1536,IMG_R=IMG_W/IMG_H;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const R0={x:1540,y:1130,w:700,h:406};const FOXC={x:1940,y:1420};
const ov=document.createElement('canvas');ov.width=R0.w;ov.height=R0.h;const o=ov.getContext('2d');
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}
['plate','head','torso','tail','flf','fln','hlf','hln'].forEach(n=>load(n,'fox/'+(n==='plate'?'plate':'p_'+n)+'.png'));
/* ---------- drawing helpers (painting palette: watercolour snow, navy-brown ink) ---------- */
const INK='rgba(30,24,32,.75)',SNOW=[253,251,249],SNOWSH=[198,210,230];
function rnd(s){const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
function lumpPath(c,x,y,rx,ry,seed,n=9){c.beginPath();const P=[];for(let i=0;i<n;i++){const a=i/n*6.283;const k=1+.2*(rnd(seed+i)-.5);P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i===0)c.moveTo(m[0],m[1]);else c.quadraticCurveTo(a[0],a[1],m[0],m[1])}
  const a=P[0],b=P[1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);c.closePath()}
function snowBlob(c,x,y,r,seed,ink=.55,alpha=1){c.save();c.globalAlpha*=alpha;lumpPath(c,x,y,r,r*.82,seed);
  const gr=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);gr.addColorStop(0,`rgb(${SNOW})`);gr.addColorStop(.6,`rgb(${SNOW})`);gr.addColorStop(1,`rgb(${SNOWSH})`);c.fillStyle=gr;c.fill();
  if(ink>0){c.strokeStyle=`rgba(30,24,32,${ink})`;c.lineWidth=Math.max(.8,r*.09);c.stroke()}c.restore()}

/* ---------- the fox rig: pieces cut from the painting, pivots in fox-crop pixels ---------- */
const RIG={origin:[1790,1270],off:{head:[36,18],torso:[53,59],tail:[197,103],flf:[71,117],fln:[102,117],hlf:[153,117],hln:[195,117]},
  piv:{flf:[90,140],fln:[116,140],hlf:[178,140],hln:[214,132],head:[92,88],tail:[214,118]},C:[150,150],feet:65};
const EYES=[[52.5,63.7,4.6,4.1],[75.6,66.9,4.4,3.7]],FUR='rgb(218,130,58)';
const HOME_GROUND=1485,DIVE={x:-90,y:-40,ground:1425};
const fox={t:-1,bbox:[1810,1280,2120,1500],blinkAt:2.5,blink:0,nodAt:7,nod:0,clump:0,nose:0};
const parts=[],mouse={on:false};let mound=null;

// keyframe tracks: [time, value, easing of the segment that ends here]
const E={l:t=>t,io:ease,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,b:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},h:t=>0};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*E[b[2]||'io']((t-a[0])/(b[0]-a[0]))}return K[K.length-1][1]}
const D=Math.PI/180;
const SEQ={
  x:[[0,0],[2.05,0],[2.58,DIVE.x,'io'],[4.75,DIVE.x],[5.25,0,'io']],
  y:[[0,0],[1.1,0],[1.35,6],[1.9,6],[2.05,9],[2.38,-118,'o'],[2.7,DIVE.y,'i'],[4.62,DIVE.y],[4.75,DIVE.y+9,'o'],[5.0,-92,'o'],[5.25,0,'i']],
  pitch:[[0,0],[1.1,0],[1.35,-6],[1.9,-6],[2.05,5],[2.22,32,'o'],[2.45,-35,'io'],[2.6,-97,'io'],[4.75,-97],[5.05,40,'o'],[5.25,0,'io']],
  sx:[[0,1],[.15,.98],[.3,1],[1.1,1],[1.35,1.06],[1.9,1.06],[2.05,1.1],[2.12,.9,'o'],[2.38,1,'io'],[2.7,.92,'i'],[2.78,1.05,'o'],[2.95,1],[5.25,1],[5.33,1.13,'o'],[5.48,.97,'io'],[5.62,1],[6.1,1],[6.35,.98],[6.42,1.06,'o'],[6.7,1]],
  sy:[[0,1],[.15,1.04],[.3,1],[1.1,1],[1.35,.86],[1.9,.86],[2.05,.8],[2.12,1.18,'o'],[2.38,1,'io'],[2.7,1.12,'i'],[2.78,.9,'o'],[2.95,1],[5.25,1],[5.33,.8,'o'],[5.48,1.05,'io'],[5.62,1],[6.1,1],[6.35,1.04],[6.42,.9,'o'],[6.7,1]],
  head:[[0,0],[.25,-15,'o'],[.5,-12],[.85,-12],[.95,-22,'o'],[1.1,-17],[1.9,-17],[2.05,-8],[2.3,10],[2.7,-10],[4.75,-10],[5.05,8],[5.25,0],[5.6,0],[5.75,4],[5.9,-3],[6.1,0],[6.35,15,'io'],[6.42,-21,'o'],[6.7,0,'io'],[7.6,0],[7.9,7,'io'],[8.3,7],[8.6,0]],
  headX:[[0,0],[.3,0],[.55,-5,'io'],[1.9,-5],[2.1,0]],
  tail:[[0,0],[1.35,0],[2.05,0],[2.25,-25,'o'],[2.7,20],[2.95,0],[4.75,0],[5.05,-30],[5.4,10],[5.6,0]],
  fl:[[0,0],[1.1,0],[1.35,-8],[1.9,-8],[2.05,-14],[2.25,30,'o'],[2.7,55],[4.75,55],[5.05,10],[5.25,-6],[5.45,0]],
  hl:[[0,0],[1.1,0],[1.35,10],[1.9,10],[2.05,16],[2.2,-45,'o'],[2.7,-25],[2.9,0],[4.75,0],[5.0,-35],[5.25,8],[5.45,0]],
};
function pounce(){if(fox.t>=0)return;fox.t=0;fox.clump=0;fox.nose=0;mouse.on=false;}

function burst(x,y,n,spd,up,size,seed){for(let i=0;i<n;i++){const a=-Math.PI/2+(rnd(seed+i)-.5)*up;const s=spd*(.45+rnd(seed+i*3.1)*.7);
  parts.push({x:x+(rnd(seed+i*5.7)-.5)*20,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:size*(.5+rnd(seed+i*2.3)),t:0,life:.9+rnd(seed+i)*.5,s:seed+i})}}

function pose(T,dt){
  const P={x:0,y:0,pitch:0,sx:1,sy:1,head:0,headX:0,tail:0,flf:0,fln:0,hlf:0,hln:0,lid:0,buried:0};
  // idle life: breathing, slow tail sway, blinks, an occasional sniff
  P.sy=1+.007*Math.sin(T*2.3);P.tail=Math.sin(T*.9)*3*D;
  fox.blinkAt-=dt;if(fox.blinkAt<0){fox.blink=.16;fox.blinkAt=2.5+Math.random()*4}
  if(fox.blink>0){fox.blink-=dt;P.lid=1}
  if(fox.t<0){fox.nodAt-=dt;if(fox.nodAt<0){fox.nod=1.6;fox.nodAt=7+Math.random()*6}
    if(fox.nod>0){fox.nod-=dt;const k=Math.sin(clamp(1-fox.nod/1.6,0,1)*Math.PI);P.head=-7*D*k+Math.sin(fox.nod*18)*1.2*D*k}}
  if(fox.t>=0){const t=fox.t;
    for(const k of['x','y','sx','headX'])P[k]=tr(SEQ[k],t);
    P.sy*=tr(SEQ.sy,t);P.pitch=tr(SEQ.pitch,t)*D;P.head=tr(SEQ.head,t)*D;P.tail+=tr(SEQ.tail,t)*D;
    const fl=tr(SEQ.fl,t)*D,hl=tr(SEQ.hl,t)*D;P.flf=fl*1.1;P.fln=fl;P.hlf=hl;P.hln=hl*1.1;
    // butt wiggle before the leap
    if(t>1.4&&t<1.95){const w=Math.sin((t-1.4)*2*Math.PI*4.5)*Math.sin((t-1.4)/.55*Math.PI);P.pitch+=w*2.6*D;P.tail+=w*14*D;P.hlf+=w*7*D;P.hln-=w*7*D;P.x+=w*1.2}
    // stuck in the snow: kicking legs, wagging tail, a still beat, then frantic
    if(t>2.62&&t<4.75){P.buried=1;}if(t>2.78&&t<4.75){const still=t>3.45&&t<3.85;const f=t>3.85?9:6,A=still?0:(t>3.85?40:30);
      P.hlf+=Math.sin(t*f*6.283)*A*D;P.hln+=Math.sin(t*f*6.283+Math.PI)*A*D;P.tail+=(still?6:24)*Math.sin(t*(still?2:5)*6.283)*D;P.pitch+=Math.sin(t*7)*(still?0:3)*D}
    if(t>4.62&&t<4.85)P.buried=1;
    // dazed blinks, the sneeze, the big shake
    if((t>5.68&&t<5.82)||(t>5.98&&t<6.1)||(t>8.0&&t<8.14))P.lid=1;
    if(t>6.36&&t<6.44)P.lid=1;
    if(t>6.75&&t<7.6){const k=Math.sin((t-6.75)/.85*Math.PI);const w=Math.sin((t-6.75)*2*Math.PI*7.5)*k;P.pitch+=w*4.5*D;P.head-=w*9*D;P.tail+=w*32*D;P.x+=w*2;P.sx*=1+Math.abs(w)*.02}
  }
  return P}

function timeline(t,prev){ // one-off events at their moment
  const at=s=>prev<s&&t>=s;
  const C=RIG.C,cx=FOXC.x,gy=DIVE.ground;
  if(at(2.05))burst(cx-10,HOME_GROUND-2,10,180,1.6,4,11);
  if(at(2.62)){mound={x:1794,y:gy,t:0,a:1};burst(1805,gy-10,30,340,2.2,5,23)}
  if(at(3.05)){mouse.on=true;mouse.t=0;burst(1712,gy+3,7,110,1.4,2.5,31)}
  if(at(4.75)){fox.clump=1;fox.nose=1;burst(1805,gy-14,20,270,1.8,4.5,41)}
  if(at(6.4)){fox.nose=0;const hx=cx-92,hy=1352;burst(hx,hy,16,240,.9,2.8,51);parts.forEach(p=>{if(p.s>=51&&p.s<67){p.vx=-Math.abs(p.vx)-120;p.vy-=40}});
    parts.push({x:hx+6,y:hy-4,vx:-210,vy:-160,r:7,t:0,life:1.4,s:77,clump:1})}
  if(at(6.42))fox.clump=.55;
  if(at(6.85))fox.clump=0;
  if(t>6.8&&t<7.4&&Math.random()<.5){const a=Math.random()*6.283;parts.push({x:cx+Math.cos(a)*60,y:1410+Math.sin(a)*30,vx:Math.cos(a)*220,vy:-120-Math.random()*120,r:1.5+Math.random()*2.5,t:0,life:.8,s:Math.random()*99})}
}

function drawPart(n,ang){const p=RIG.piv[n];if(p&&ang){o.save();o.translate(p[0],p[1]);o.rotate(ang);o.translate(-p[0],-p[1]);o.drawImage(IMG[n],RIG.off[n][0],RIG.off[n][1]);o.restore()}else o.drawImage(IMG[n],RIG.off[n][0],RIG.off[n][1])}

function drawFox(P){
  const C=RIG.C,depth=lerp(1,.93,clamp(-P.x/90,0,1));
  const cx=FOXC.x-R0.x+P.x,cy=FOXC.y-R0.y+P.y;
  // a soft shadow once the fox has left its painted spot
  const away=Math.hypot(P.x,P.y);if(away>3&&!P.buried){const gy=lerp(HOME_GROUND,DIVE.ground,clamp(-P.x/90,0,1))-R0.y,h=clamp((gy-(cy+RIG.feet))/150,0,1);
    o.save();o.globalAlpha=.2*(1-h)*clamp(away/30,0,1);o.fillStyle='rgb(92,112,160)';o.beginPath();o.ellipse(cx-6,gy+2,78*depth*(1-h*.4),8*(1-h*.4),0,0,6.283);o.fill();o.restore()}
  o.save();
  if(P.buried){o.beginPath();o.rect(0,0,R0.w,DIVE.ground-R0.y-10);o.clip()}
  o.translate(cx,cy);o.rotate(P.pitch);o.scale(depth,depth);o.translate(0,RIG.feet);o.scale(P.sx,P.sy);o.translate(0,-RIG.feet);o.translate(-C[0],-C[1]);
  drawPart('tail',P.tail);drawPart('hlf',P.hlf);drawPart('flf',P.flf);drawPart('hln',P.hln);drawPart('fln',P.fln);drawPart('torso',0);
  const hp=RIG.piv.head;o.save();o.translate(P.headX,0);o.translate(hp[0],hp[1]);o.rotate(P.head);o.translate(-hp[0],-hp[1]);
  o.drawImage(IMG.head,RIG.off.head[0],RIG.off.head[1]);
  if(P.lid)EYES.forEach(([x,y,rx,ry])=>{o.fillStyle=FUR;o.beginPath();o.ellipse(x,y,rx+1.2,ry+1.2,0,0,6.283);o.fill();o.strokeStyle='rgba(40,22,14,.9)';o.lineWidth=1.3;o.beginPath();o.moveTo(x-rx,y+.5);o.quadraticCurveTo(x,y+ry*.9,x+rx,y+.5);o.stroke()});
  if(fox.clump>0){snowBlob(o,66,22,19*fox.clump,3,.5);snowBlob(o,48,30,11*fox.clump,7,.45);snowBlob(o,80,27,9*fox.clump,5,.45)}
  if(fox.nose)snowBlob(o,32,73,8,9,.5);
  o.restore();o.restore();
  // bbox for taps (painting px)
  fox.bbox=[FOXC.x+P.x-135,FOXC.y+P.y-140,FOXC.x+P.x+175,FOXC.y+P.y+70]}

const MOUND=[[-44,3,10],[-31,-3,14],[-15,-11,16],[2,-15,17],[19,-10,15],[34,-3,13],[47,3,9],[-8,0,18],[12,1,18]];
function drawMound(dt){if(!mound)return;mound.t+=dt;const k=mound.t<.2?.6+.4*E.b(mound.t/.2):1;
  if(fox.t<0||fox.t>11)mound.a=Math.max(0,mound.a-dt*.6);if(mound.a<=0){mound=null;return}
  const x=mound.x-R0.x,y=mound.y-R0.y,open=fox.t>4.78||fox.t<0;
  o.save();o.globalAlpha=mound.a;o.translate(x,y);o.scale(k*1.25,k);
  // a lumpy drift of snow thrown up where the fox went in: ink outline round the whole pile, then the snow on top
  o.strokeStyle='rgba(30,24,32,.55)';o.lineWidth=2.6;MOUND.forEach(([bx,by,r],i)=>{lumpPath(o,bx,by,r,r*.8,i*3+1);o.stroke()});
  MOUND.forEach(([bx,by,r],i)=>{lumpPath(o,bx,by,r,r*.8,i*3+1);const gr=o.createLinearGradient(0,by-r,0,by+r*.8);gr.addColorStop(0,`rgb(${SNOW})`);gr.addColorStop(.55,`rgb(${SNOW})`);gr.addColorStop(1,`rgb(${SNOWSH})`);o.fillStyle=gr;o.fill()});
  // soft blue watercolour shading under the lumps
  o.fillStyle='rgba(170,188,220,.35)';o.beginPath();o.ellipse(2,6,48,6,0,0,6.283);o.fill();
  if(open){o.fillStyle='rgba(120,145,190,.7)';o.beginPath();o.ellipse(0,-12,15,5.5,-.06,0,6.283);o.fill();o.strokeStyle='rgba(30,24,32,.35)';o.lineWidth=1;o.stroke()}
  o.restore()}

function drawMouse(dt){if(!mouse.on)return;mouse.t+=dt;const t=mouse.t,gy=DIVE.ground-R0.y+3;
  // pops up, stares at the kicking fox, a giggly double hop, then scurries into the grass
  let x=1712-R0.x,face=1,rise=Math.min(1,E.b(clamp(t/.3,0,1))),hop=0,run=0;
  if(t>.85&&t<1.25)hop=Math.abs(Math.sin((t-.85)/.4*2*Math.PI))*5;
  if(t>1.3){face=-1;const k=clamp((t-1.3)/.6,0,1);x=lerp(1712,1652,E.io(k))-R0.x;run=k<1?1:0}
  if(t>1.95){mouse.on=false;burst(1650,DIVE.ground+12,5,90,1.4,2,61);return}
  const y=gy+ (1-rise)*16-hop;
  o.save();o.beginPath();o.rect(0,0,R0.w,gy+1);o.clip();o.translate(x,y);o.scale(face*1.45,1.45);
  const leg=run?Math.sin(t*50)*2.2:0;
  o.lineWidth=1;o.strokeStyle='rgba(42,29,20,.85)';
  o.beginPath();o.moveTo(9,-4);o.quadraticCurveTo(20,-2,22,-10);o.quadraticCurveTo(23,-15,27,-14);o.stroke(); // tail
  o.fillStyle='rgb(150,132,116)';o.beginPath();o.ellipse(1,-6,10,6.2,0,0,6.283);o.fill();o.stroke();
  o.fillStyle='rgb(236,224,210)';o.beginPath();o.ellipse(-1,-3.6,6,2.3,0,0,6.283);o.fill();
  o.fillStyle='rgb(150,132,116)';o.beginPath();o.ellipse(-8,-9,5.6,4.6,-.3,0,6.283);o.fill();o.stroke();
  o.beginPath();o.ellipse(-6,-14.5,3.4,3.6,0,0,6.283);o.fill();o.stroke();o.fillStyle='rgb(222,160,150)';o.beginPath();o.ellipse(-6,-14.5,1.7,2,0,0,6.283);o.fill();
  o.fillStyle='rgb(30,20,16)';o.beginPath();o.arc(-10,-10,1.1,0,6.283);o.fill();o.fillStyle='rgb(200,120,120)';o.beginPath();o.arc(-13.3,-8,1,0,6.283);o.fill();
  o.strokeStyle='rgba(42,29,20,.85)';o.beginPath();o.moveTo(-4+leg,-1);o.lineTo(-5+leg,1);o.moveTo(5-leg,-1);o.lineTo(6-leg,1);o.stroke();
  o.restore()}

function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.vy+=520*dt;p.vx*=1-dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const a=clamp(1-p.t/p.life,0,1);if(a<=0){parts.splice(i,1);continue}
  snowBlob(o,p.x-R0.x,p.y-R0.y,p.r*(p.clump?1:1),p.s,p.clump?.5:(p.r>3.5?.35:0),Math.min(1,a*1.6))}}

let T=0;
function update(dt){T+=dt;if(pending)return false;
  if(fox.t>=0){const prev=fox.t;fox.t+=dt;timeline(fox.t,prev);if(fox.t>8.8)fox.t=-1}
  o.clearRect(0,0,R0.w,R0.h);const P=pose(T,dt);
  o.drawImage(IMG.plate,RIG.origin[0]-R0.x,RIG.origin[1]-R0.y);
  drawMound(dt);drawFox(P);if(mound&&P.buried)drawMound(0);drawMouse(dt);drawParts(dt);return true}
function tap(x,y){const b=fox.bbox;if(x>b[0]-14&&x<b[2]+14&&y>b[1]-14&&y<b[3]+14){const was=fox.t>=0;pounce();return was?'busy':'start'}return false}
window.FOXPATCH={R0,canvas:ov,update,tap,pounce,get t(){return fox.t},_fox:fox};
})();
