/* Reindeer flying practice: the painted reindeer lying in the pen (cut out of the painting) tries to fly when tapped.
   Needs reindeer-parts.png (body | head) and northpole-anim.jpg (the painting with this reindeer removed).
   Hooks: REINDEER.update(dt), REINDEER.draw(g, ctx), REINDEER.tap(x, y) with x, y in North Pole painting units (0..1). */
(function(){
const IW=2752,IH=1536,X0=2036,Y0=616,SW=106,SH=106,PIV=[79.8,68.2],FOOT=[56,100.5];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const img=new Image();img.src='reindeer-parts.png';let ok=false;img.onload=()=>{ok=true;key=''};
const cv=[0,1].map(()=>{const c=document.createElement('canvas');c.width=SW;c.height=SH;return c});let key='';
function grade(cur){const k=cur.bright.toFixed(2)+cur.sat.toFixed(2);if(k===key||!ok)return;key=k;
  cv.forEach((c,i)=>{const x=c.getContext('2d');x.clearRect(0,0,SW,SH);x.filter=`saturate(${cur.sat}) brightness(${cur.bright*(1+cur.lift*1.5)})`;x.drawImage(img,i*SW,0,SW,SH,0,0,SW,SH);x.filter='none'})}

/* state: y is height above the ground in painting pixels */
const st={mode:'idle',t:0,y:0,vy:0,sqx:1,sqy:1,tilt:0,head:0,headV:0,headT:0,look:0,lookT:2.5,blink:0,nextBlink:2,dizzy:0,breathe:0,tries:0,leg:0,shim:0};
const fx=[];
const has=()=>typeof audio==='function';
function jingle(){if(!has())return;[0,.09,.18,.3,.39].forEach((t,i)=>{tone(1568+((i*3)%4)*120,t,.35,.025,'triangle');tone(2637,t,.2,.012)})}
function boingUp(){const a=has()&&audio();if(!a)return;const o=a.createOscillator(),gn=a.createGain(),t=a.currentTime;o.type='triangle';o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(900,t+.45);gn.gain.setValueAtTime(.06,t);gn.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+.55)}
function fizzle(){if(!has())return;[0,.12,.26].forEach((t,i)=>tone(1200-i*300,t,.12,.03,'square'))}
function whee(){const a=has()&&audio();if(!a)return;const o=a.createOscillator(),gn=a.createGain(),t=a.currentTime;o.type='sine';o.frequency.setValueAtTime(1100,t);o.frequency.exponentialRampToValueAtTime(240,t+.5);gn.gain.setValueAtTime(.05,t);gn.gain.exponentialRampToValueAtTime(.001,t+.55);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+.6)}
function flump(){if(!has())return;noise(.45,380,.6);tone(110,0,.25,.07,'sine')}
function brr(){if(!has())return;for(let i=0;i<6;i++)setTimeout(()=>noise(.05,1800,.12),i*55)}

function setMode(m){st.mode=m;st.t=0}
function update(dt){st.t+=dt;st.breathe+=dt;
  // idle life: slow look around, blinks
  st.nextBlink-=dt;if(st.nextBlink<=0){st.blink=.14;st.nextBlink=2+Math.random()*3.5}st.blink=Math.max(0,st.blink-dt);
  let tgtHead=0,k=12;
  switch(st.mode){
    case'idle':st.lookT-=dt;if(st.lookT<=0){st.look=[-.16,.1,0,.18,-.05][Math.floor(Math.random()*5)];st.lookT=2+Math.random()*3}tgtHead=st.look;
      st.sqx=lerp(st.sqx,1,dt*10);st.sqy=lerp(st.sqy,1,dt*10);st.tilt=lerp(st.tilt,0,dt*8);break;
    case'perk': // ears up, looks at the sky: "today's the day"
      tgtHead=-.32;if(st.t>.55)setMode('crouch');break;
    case'crouch':{const q=clamp(st.t/.35,0,1);st.sqx=1+.12*q;st.sqy=1-.16*q;tgtHead=.12;st.tilt=0;if(st.t>.38){setMode('launch');st.vy=150;boingUp();jingle()}break}
    case'launch':st.vy-=60*dt;st.y+=st.vy*dt;const s=clamp(st.vy/150,0,1);st.sqx=lerp(st.sqx,1-.14*s,dt*20);st.sqy=lerp(st.sqy,1+.22*s,dt*20);tgtHead=-.15;
      if(Math.random()<dt*40)fx.push(spark());if(st.t>.62)setMode('hover');break;
    case'hover':{st.vy=0;st.y=lerp(st.y,72+Math.sin(st.t*5)*4,dt*4);st.sqx=lerp(st.sqx,1,dt*8);st.sqy=lerp(st.sqy,1,dt*8);st.tilt=Math.sin(st.t*3.2)*.09;
      tgtHead=st.t<.9?.05+Math.sin(st.t*9)*.04:.42; // proud, then looks down: uh oh
      if(Math.random()<dt*(st.t<1.1?22:6))fx.push(spark());if(st.t>1.1&&!st.fz){st.fz=1;fizzle()}
      if(st.t>1.55){st.fz=0;setMode('fall');st.vy=0;whee()}break}
    case'fall':st.vy-=520*dt;st.y+=st.vy*dt;st.tilt=lerp(st.tilt,-.2,dt*6);st.sqx=lerp(st.sqx,.92,dt*10);st.sqy=lerp(st.sqy,1.1,dt*10);tgtHead=-.25;
      if(st.y<=0){st.y=0;flump();setMode('land');st.sqx=1.3;st.sqy=.68;st.headV=-4;st.dizzy=1.8;for(let i=0;i<14;i++)fx.push(poof(i))}break;
    case'land':st.sqx=lerp(st.sqx,1,dt*7);st.sqy=lerp(st.sqy,1,dt*7);st.tilt=lerp(st.tilt,0,dt*7);tgtHead=.22;k=7; // springy antler wobble
      if(st.t>1.6){setMode('shake');brr()}break;
    case'shake':{const e=Math.sin(Math.min(1,st.t/.7)*Math.PI);st.shim=Math.sin(st.t*42)*1.4*e;tgtHead=0;k=12;if(Math.random()<dt*30*e)fx.push(flick());if(st.t>.7){st.shim=0;setMode('idle');st.look=0;st.lookT=1.2;st.tries++}break}}
  if(st.mode!=='launch'&&st.mode!=='fall'&&st.mode!=='hover')st.y=Math.max(0,st.y);
  // legs unfold once he leaves the ground and tuck away again on landing
  const legT=(st.mode==='launch'&&st.t>.08)||st.mode==='hover'||st.mode==='fall'?1:0;st.leg=lerp(st.leg,legT,dt*(legT?9:14));
  st.headV+=((tgtHead-st.head)*k*k-st.headV*k*1.6)*dt;st.head+=st.headV*dt;st.head=clamp(st.head,-.45,.5);
  st.dizzy=Math.max(0,st.dizzy-dt);
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.t>f.life)fx.splice(i,1)}}
function spark(){return{kind:'spark',t:0,life:.7+Math.random()*.4,x:FOOT[0]+(Math.random()-.5)*70,y:-st.y+FOOT[1]-Math.random()*20,vx:(Math.random()-.5)*20,vy:20+Math.random()*30,r:Math.random()}}
function poof(i){const side=i%2?1:-1;return{kind:'poof',t:0,life:.7+Math.random()*.4,x:FOOT[0]+(Math.random()-.5)*80,y:FOOT[1]-Math.random()*8,vx:side*(30+Math.random()*60),vy:-(15+Math.random()*45),r:Math.random()}}
function flick(){const a=-Math.PI/2+(Math.random()-.5)*2.4;return{kind:'flick',t:0,life:.5,x:PIV[0],y:PIV[1]-30,vx:Math.cos(a)*90,vy:Math.sin(a)*70,r:Math.random()}}

let last=null;
function draw(g,ctx){if(!ok)return;grade(ctx.cur);const dpr=ctx.dpr;
  const base=ctx.toScreen((X0+FOOT[0])/IW,(Y0+FOOT[1])/IH,2),p=base[2]*ctx.vw/IW;last={x:base[0],y:base[1],p};
  const lt=Math.min(1,ctx.cur.bright);
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  // ground shadow: shrinks and fades as the reindeer rises
  const h=clamp(st.y/80,0,1);g.fillStyle=`rgba(70,90,140,${.28*(1-h*.6)})`;g.beginPath();g.ellipse(base[0]+2*p,base[1]-1*p,46*p*(1-h*.45)*st.sqx,7*p*(1-h*.4),0,0,6.2832);g.fill();
  // the reindeer
  g.translate(base[0]+st.shim*p,base[1]-st.y*p);g.rotate(st.tilt);g.scale(p*st.sqx,p*st.sqy);g.translate(-FOOT[0],-FOOT[1]);
  const breathe=st.mode==='idle'?1+Math.sin(st.breathe*2.1)*.012:1;
  // legs removed at Hudson's request (kept the code in case)
  g.save();g.translate(FOOT[0],FOOT[1]);g.scale(1,breathe);g.translate(-FOOT[0],-FOOT[1]);g.drawImage(cv[0],0,0);g.restore();
  g.save();g.translate(PIV[0],PIV[1]-(breathe-1)*40);g.rotate(st.head);g.translate(-PIV[0],-PIV[1]);g.drawImage(cv[1],0,0);
  // blink: a lid over the painted eye
  if(st.blink>0||st.mode==='land'){g.fillStyle='#b08a66';g.beginPath();g.ellipse(84.8,55.2,2.6,2,0,0,6.2832);g.fill();
    g.strokeStyle='#2a1d14';g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.moveTo(82.4,55.2);g.quadraticCurveTo(84.8,57,87.2,55.2);g.stroke()}
  g.restore();
  // dizzy stars around the antlers
  if(st.dizzy>0){g.save();g.translate(PIV[0],PIV[1]);g.rotate(st.head);for(let i=0;i<3;i++){const a=st.t*5+i*2.094,x=4+Math.cos(a)*18,y=-44+Math.sin(a)*5;g.globalAlpha=Math.min(1,st.dizzy*1.5);g.fillStyle='#f2c14e';g.strokeStyle='#2a1d14';g.lineWidth=.9;star(g,x,y,4.6);g.stroke()}g.restore();g.globalAlpha=1}
  g.restore();
  // effects in screen space
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  fx.forEach(f=>{const k=f.t/f.life,sx=base[0]+(f.x-FOOT[0]+f.vx*f.t)*p,sy=base[1]+(f.y-FOOT[1]+f.vy*f.t+(f.kind==='flick'?140*f.t*f.t:0))*p;
    if(f.kind==='spark'){g.globalAlpha=Math.min(1,(1-k)*1.6);g.fillStyle=f.r<.5?'#f2c14e':'#ffe69a';g.strokeStyle='#5a3a12';g.lineWidth=Math.max(.6,p*.5);star(g,sx,sy,(2+f.r*2)*p*(1-k*.4));g.stroke()}
    else{const c=Math.round(lerp(190,250,lt));g.globalAlpha=(1-k)*.95;g.fillStyle=`rgb(${c},${c+2},${Math.min(255,c+6)})`;g.strokeStyle='rgba(80,100,150,.7)';g.lineWidth=Math.max(.6,p*.5);g.beginPath();g.arc(sx,sy,(f.kind==='poof'?(3+f.r*3)+k*7:1.8)*p,0,6.2832);g.fill();g.stroke()}});
  g.restore()}
/* four painted-style legs: brown, inked, with dark hooves. They hang from under the belly and paddle while he hovers. */
const LEGS=[[24,86,-1,.0],[36,88,-1,1.3],[66,88,1,.6],[78,90,1,2.0]];
function legs(g,k,t,mode){const paddle=mode==='hover'?1:mode==='launch'?.4:.6,sp=mode==='fall'?16:11;
  LEGS.forEach(([x,y,side,ph],i)=>{const L=34*k,sw=Math.sin(t*sp+ph)*.45*paddle+(mode==='fall'?-.25*side:0)+side*.08,knee=.35+Math.sin(t*sp+ph+1)*.3*paddle;
    const kx=x+Math.sin(sw)*L*.5,ky=y+Math.cos(sw)*L*.5,a2=sw-side*knee,hx=kx+Math.sin(a2)*L*.5,hy=ky+Math.cos(a2)*L*.5;
    const back=i===0||i===2;g.save();if(back)g.globalAlpha*=1;limb(g,x,y,kx,ky,hx,hy,back?'#9e7d5e':'#bb9777');g.restore()})}
function limb(g,x1,y1,x2,y2,x3,y3,col){const seg=(ax,ay,bx,by,wa,wb)=>{const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;g.moveTo(ax+nx*wa,ay+ny*wa);g.lineTo(bx+nx*wb,by+ny*wb);g.lineTo(bx-nx*wb,by-ny*wb);g.lineTo(ax-nx*wa,ay-ny*wa);g.closePath()};
  g.lineJoin='round';g.beginPath();seg(x1,y1,x2,y2,5.6,3.2);seg(x2,y2,x3,y3,3.2,2.3);g.arc(x2,y2,3.2,0,6.2832);g.strokeStyle='#2a1d14';g.lineWidth=2.6;g.stroke();g.fillStyle=col;g.fill();g.strokeStyle='rgba(255,240,215,.45)';g.lineWidth=1.1;g.beginPath();g.moveTo(x1-1.5,y1+2);g.lineTo(x2-1,y2);g.lineTo(x3-.8,y3-1);g.stroke();
  const dx=x3-x2,dy=y3-y2,l=Math.hypot(dx,dy)||1;g.fillStyle='#3a2a20';g.beginPath();g.ellipse(x3+dx/l*2,y3+dy/l*2,3.1,2.4,Math.atan2(dy,dx),0,6.2832);g.fill();g.strokeStyle='#2a1d14';g.lineWidth=1;g.stroke()}
function star(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
function tap(x,y){const X=x*IW,Y=y*IH;if(X<X0-6||X>X0+SW+6||Y<Y0-st.y-6||Y>Y0+SH-st.y+6)return false;
  if(st.mode==='idle'){setMode('perk');return'fly'}return'busy'}
function auto(dt){} // reserved: the reindeer only tries when tapped
window.REINDEER={update,draw,tap,state:st,fly(){if(st.mode==='idle')setMode('perk')},step(sec){for(let t=0;t<sec;t+=1/60)update(1/60)}};
})();
