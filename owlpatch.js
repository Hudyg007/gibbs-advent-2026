/* The owl double-take: approved standalone preview (anim-owl.html) wrapped for the village. Draws a patch in forest-painting pixels;
   village.html composites it into the forest texture before the colour grade. */
(function(){
const IMG_W=2752,IMG_H=1536,IMG_R=IMG_W/IMG_H;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const R0={x:640,y:120,w:400,h:420};
const ov=document.createElement('canvas');ov.width=R0.w;ov.height=R0.h;const o=ov.getContext('2d');
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}
['plate','body','head','face'].forEach(n=>load(n,'owl/o_'+n+'.png'));
/* ---------- drawing helpers ---------- */
function rnd(s){const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
const SNOW=[253,251,249],SNOWSH=[198,210,230];
function blob(c,x,y,r,seed,ink,alpha){c.save();c.globalAlpha*=alpha;c.beginPath();const n=8,P=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=1+.2*(rnd(seed+i)-.5);P.push([x+Math.cos(a)*r*k,y+Math.sin(a)*r*.82*k])}
  for(let i=0;i<=n;i++){const p=P[i%n],q=P[(i+1)%n];const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(!i)c.moveTo(m[0],m[1]);else c.quadraticCurveTo(p[0],p[1],m[0],m[1])}c.closePath();
  const gr=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);gr.addColorStop(0,`rgb(${SNOW})`);gr.addColorStop(.6,`rgb(${SNOW})`);gr.addColorStop(1,`rgb(${SNOWSH})`);c.fillStyle=gr;c.fill();
  if(ink){c.strokeStyle=`rgba(30,24,32,${ink})`;c.lineWidth=Math.max(.8,r*.1);c.stroke()}c.restore()}

/* ---------- the owl rig: body and head cut from the painting; the face slides round the head to turn it ---------- */
const RIG={origin:[740,200],off:{body:[44,85],head:[65,43],face:[80,52],plate:[42,41]},neck:[110,100],feet:[105,194],fc:[116,78]};
const EYES=[[102,74,7.5,6.5],[130,74.5,7,6.5]],CREAM='rgb(236,228,219)',IRIS='rgb(30,23,26)';
const owl={t:-1,blinkAt:3,blink:0,idleAt:6,idle:null};
const parts=[];const headCv=document.createElement('canvas');const hc=headCv.getContext('2d');
const E={l:t=>t,io:ease,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,b:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*E[b[2]||'io']((t-a[0])/(b[0]-a[0]))}return K[K.length-1][1]}
const D=Math.PI/180,PI=Math.PI;
const SEQ={
  sx:[[0,1],[.1,.84,'o'],[.7,.84],[.88,1.2,'b'],[1.05,1.08],[3.7,1.08],[4.6,1.08],[5.0,1.06],[5.7,1,'io']],
  sy:[[0,1],[.1,1.12,'o'],[.7,1.12],[.88,.93,'b'],[1.05,.98],[3.7,.98],[5.7,1,'io']],
  eye:[[0,1],[.1,1.5,'o'],[.7,1.5],[.9,1.12],[2.0,1.12],[2.12,1.55,'o'],[2.8,1.5],[3.0,1.2],[4.6,1.1],[5.0,1]],
  turn:[[0,0],[1.1,0],[1.45,PI,'io'],[2.0,PI],[2.12,2*PI,'o']],
  tilt:[[0,0],[2.12,0],[2.22,-8,'o'],[2.35,4],[2.5,0],[2.8,0],[3.05,22,'io'],[3.2,22],[3.45,-20,'io'],[3.6,-20],[3.85,0,'io']],
  headY:[[0,0],[.1,-5,'o'],[.7,-5],[.9,1],[1.1,0],[1.45,2],[2.0,2],[2.12,-3,'o'],[2.4,0]],
};
function startle(){if(owl.t>=0)return;owl.t=0;}

function feather(x,y,s){parts.push({k:'f',x,y,vx:(rnd(s)-.5)*60,vy:-30-rnd(s+1)*40,t:0,life:2.6,s,rot:rnd(s+2)*6})}
function snowDrop(x,y,s){parts.push({k:'s',x,y,vx:(rnd(s)-.5)*30,vy:-10,t:0,life:1.4,s,r:2+rnd(s+3)*3})}
function breath(x,y){parts.push({k:'b',x,y,t:0,life:1.6,s:0})}

function pose(T,dt){
  const P={sx:1,sy:1+.006*Math.sin(T*2),eye:1,turn:0,tilt:0,headY:0,lid:0,beak:0,lidL:0};
  owl.blinkAt-=dt;if(owl.blinkAt<0){owl.blink=.5;owl.blinkAt=3.5+Math.random()*4}
  if(owl.blink>0){owl.blink-=dt;const k=owl.blink/.5;P.lid=k>.7?(1-k)/.3:k>.5?1:k/.5} // slow owl blink: close, hold, open
  if(owl.t<0){owl.idleAt-=dt;if(owl.idleAt<0){owl.idle={t:0,kind:Math.random()<.5?'tilt':'peek',dir:Math.random()<.5?1:-1};owl.idleAt=8+Math.random()*7}
    if(owl.idle){const I=owl.idle;I.t+=dt;const k=Math.sin(clamp(I.t/1.8,0,1)*PI);
      if(I.kind==='tilt')P.tilt=12*D*k*I.dir;else P.turn=.55*k*I.dir;if(I.t>1.8)owl.idle=null}}
  else{const t=owl.t;P.sx=tr(SEQ.sx,t);P.sy*=tr(SEQ.sy,t);P.eye=tr(SEQ.eye,t);P.turn=tr(SEQ.turn,t);P.tilt=tr(SEQ.tilt,t)*D;P.headY=tr(SEQ.headY,t);
    if(t>.12&&t<.7)P.sx+=Math.sin(t*90)*.012; // trembling, very thin owl
    if(t>1.45&&t<2.0)P.turn+=Math.sin((t-1.45)*9)*.18; // peering behind
    for(const h of[3.8,4.3]){const k=t-h;if(k>0&&k<.42){const e=Math.sin(k/.42*PI);P.beak=Math.max(P.beak,e);P.headY+=e*4;P.sy*=1-e*.035;P.sx*=1+e*.03}}
    if(t>4.65&&t<5.15){const k=(t-4.65)/.5;P.lid=Math.max(P.lid,k<.35?k/.35:k<.65?1:(1-k)/.35)}
    if(t>5.05&&t<5.6){const k=Math.sin((t-5.05)/.55*PI),w=Math.sin((t-5.05)*2*PI*8)*k;P.sx+=w*.06;P.tilt+=w*8*D;P.headY+=Math.abs(w)*-1.5}
  }
  P.turn=((P.turn%(2*PI))+2*PI)%(2*PI);if(P.turn>PI)P.turn-=2*PI;
  return P}

function timeline(t,prev){const at=s=>prev<s&&t>=s;const O=RIG.origin;
  if(at(.88))for(let i=0;i<5;i++)feather(O[0]+70+rnd(i)*80,O[1]+110+rnd(i+9)*60,i*7+1);
  if(at(3.8))breath(O[0]+112,O[1]+98);if(at(4.3))breath(O[0]+112,O[1]+98);
  if(at(5.1))for(let i=0;i<4;i++)feather(O[0]+60+rnd(i+20)*90,O[1]+100+rnd(i+30)*70,i*5+40);
  if(at(5.15))for(let i=0;i<9;i++)snowDrop(O[0]+70+rnd(i+50)*80,O[1]+194+rnd(i+60)*4,i+70);
}

function drawEyes(c,P){
  const k=P.eye,lid=P.lid;if(Math.abs(k-1)<.02&&lid<.02)return;
  EYES.forEach(([x,y,rx,ry],i)=>{
    if(Math.abs(k-1)>=.02){c.fillStyle=CREAM;c.beginPath();c.ellipse(x,y,rx+1.5,ry+1.5,0,0,6.283);c.fill();
      c.fillStyle=IRIS;c.beginPath();c.ellipse(x,y,rx*k,ry*k,0,0,6.283);c.fill();
      c.fillStyle='rgba(255,252,245,.95)';c.beginPath();c.arc(x-rx*k*.32,y-ry*k*.35,1.6*k,0,6.283);c.fill()}
    if(lid>.02){const R=Math.max(rx*k,rx)+1.6,Ry=Math.max(ry*k,ry)+1.6;c.save();c.beginPath();c.ellipse(x,y,R,Ry,0,0,6.283);c.clip();
      const top=y-Ry,edge=top+Ry*2*lid;c.fillStyle=CREAM;c.fillRect(x-R,top-1,R*2,edge-top+1);
      c.strokeStyle='rgb(26,18,18)';c.lineWidth=lid>.95?2.3:1.5;c.beginPath();c.moveTo(x-R,edge-(lid>.95?1.5:0));c.quadraticCurveTo(x,edge+(lid>.95?2:1.2),x+R,edge-(lid>.95?1.5:0));c.stroke();c.restore()}})}

function drawHead(P){ // composited on its own canvas so the sliding face stays inside the head outline
  const hi=IMG.head,ho=RIG.off.head;if(headCv.width!==hi.width){headCv.width=hi.width;headCv.height=hi.height}
  hc.clearRect(0,0,hi.width,hi.height);hc.drawImage(hi,0,0);
  const cs=Math.cos(P.turn),sn=Math.sin(P.turn);
  if(cs>0.02){hc.save();hc.translate(-ho[0],-ho[1]);const fc=RIG.fc;hc.translate(fc[0]+sn*34,0);hc.scale(cs,1);hc.translate(-fc[0],0);
    hc.drawImage(IMG.face,RIG.off.face[0],RIG.off.face[1]);drawEyes(hc,P);
    if(P.beak>.02){hc.fillStyle='rgba(60,30,30,.9)';hc.beginPath();hc.ellipse(117,98.5,2.8*P.beak+.5,2.6*P.beak,0,0,6.283);hc.fill()}
    hc.restore();hc.globalCompositeOperation='destination-in';hc.drawImage(hi,0,0);hc.globalCompositeOperation='source-over'}
  return headCv}

function drawOwl(P){
  const O=RIG.origin;o.save();o.translate(O[0]-R0.x,O[1]-R0.y);
  o.drawImage(IMG.plate,RIG.off.plate[0],RIG.off.plate[1]);
  const f=RIG.feet;o.translate(f[0],f[1]);o.scale(P.sx,P.sy);o.translate(-f[0],-f[1]);
  o.drawImage(IMG.body,RIG.off.body[0],RIG.off.body[1]);
  const n=RIG.neck;o.translate(n[0],n[1]+P.headY);o.rotate(P.tilt);o.translate(-n[0],-n[1]);
  o.drawImage(drawHead(P),RIG.off.head[0],RIG.off.head[1]);
  o.restore()}

function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;const a=clamp(1-p.t/p.life,0,1);if(a<=0){parts.splice(i,1);continue}
  const x=p.x-R0.x,y=p.y-R0.y;
  if(p.k==='f'){p.vy=Math.min(p.vy+60*dt,28);p.x+=(p.vx*Math.exp(-p.t*2)+Math.sin(p.t*4+p.s)*18)*dt;p.y+=p.vy*dt;
    o.save();o.globalAlpha=Math.min(1,a*2);o.translate(x,y);o.rotate(p.rot+Math.sin(p.t*4+p.s)*.6);o.fillStyle=p.s%2?'rgb(150,126,104)':'rgb(222,210,196)';o.strokeStyle='rgba(40,30,26,.6)';o.lineWidth=.7;
    o.beginPath();o.ellipse(0,0,4.2,1.6,0,0,6.283);o.fill();o.stroke();o.beginPath();o.moveTo(-4.5,0);o.lineTo(4.5,0);o.stroke();o.restore()}
  else if(p.k==='s'){p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;blob(o,x,y,p.r,p.s,p.r>3?.4:0,Math.min(1,a*2))}
  else if(p.k==='b'){const k=p.t/p.life;const r=6+k*22;const g=o.createRadialGradient(x-k*14,y-k*16,0,x-k*14,y-k*16,r);g.addColorStop(0,`rgba(240,244,252,${.55*(1-k)})`);g.addColorStop(1,'rgba(240,244,252,0)');o.fillStyle=g;o.fillRect(x-k*14-r,y-k*16-r,r*2,r*2)}}}

let T=0;
function update(dt){T+=dt;if(pending)return false;
  if(owl.t>=0){const prev=owl.t;owl.t+=dt;timeline(owl.t,prev);if(owl.t>6.2)owl.t=-1}
  o.clearRect(0,0,R0.w,R0.h);const P=pose(T,dt);drawOwl(P);drawParts(dt);return true}
function tap(x,y){if(x>775&&x<905&&y>225&&y<410){const was=owl.t>=0;startle();return was?'busy':'start'}return false}
window.OWLPATCH={R0,canvas:ov,update,tap,startle,get t(){return owl.t},_owl:owl};
})();
