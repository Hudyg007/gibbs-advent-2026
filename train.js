/* North Pole Express: the painted train, cut out of the painting, driving the painted loop.
   Needs train-data.js (track path, measured from the painting) and train-parts.png (engine, coal car, roof snow, chimney).
   Hooks into the village page: TRAIN.update(dt), TRAIN.draw(g, ctx), TRAIN.tap(x, y) with x, y in North Pole painting units (0..1). */
(function(){
const D=window.TRAIN_DATA,IW=2752,IH=1536,K=D.K,N=D.path.length,L=(N-1)*D.step;
const PX=new Float32Array(N),PY=new Float32Array(N);D.path.forEach((p,i)=>{PX[i]=p[0]*IW;PY[i]=p[1]*IH});
const scaleAt=y=>.72+.28*Math.max(0,Math.min(1,(y-850)/(1440-850)));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
function P(s){s=clamp(s,0,L-.001);const f=s/D.step,i=Math.floor(f),t=f-i;return[lerp(PX[i],PX[i+1],t),lerp(PY[i],PY[i+1],t)]}

/* sprite parts, re-graded for the time of day */
const parts=new Image();parts.src='train-parts.png';let partsOk=false;parts.onload=()=>{partsOk=true;gradeKey=''};
const SL=1190,SR=3960,FADE=150,TREES=[{"sx": 0, "sw": 249, "sh": 308, "x": 168, "y": 988}, {"sx": 249, "sw": 279, "sh": 308, "x": 2450, "y": 954}];
const treeImg=new Image();treeImg.src='train-trees.png';let treeOk=false;treeImg.onload=()=>{treeOk=true;gradeKey=''};const treeCv=document.createElement('canvas');
const PW=550,PH=247;const graded=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=PW;c.height=PH;return c});let gradeKey='';
function regrade(cur){const key=cur.bright.toFixed(2)+cur.sat.toFixed(2)+(cur.tint[3]||0).toFixed(2);if(key===gradeKey||!partsOk)return;gradeKey=key;
  const night=1-clamp((cur.bright-1)/.38,0,1); // the painting is a night scene; by day the shader lifts it
  if(treeOk){treeCv.width=treeImg.width;treeCv.height=treeImg.height;const x=treeCv.getContext('2d');x.filter=`saturate(${cur.sat}) brightness(${cur.bright*(1+cur.lift*1.5)})`;x.drawImage(treeImg,0,0);x.filter='none'}
  graded.forEach((c,i)=>{const x=c.getContext('2d');x.clearRect(0,0,PW,PH);x.filter=`saturate(${cur.sat}) brightness(${cur.bright*(1+cur.lift*1.5)})`;x.drawImage(parts,0,i*PH,PW,PH,0,0,PW,PH);x.filter='none';
    if(cur.tint[3]>0){x.globalCompositeOperation='source-atop';const t=cur.tint;x.fillStyle=`rgba(${t[0]>1?255:Math.round(t[0]*255)},${t[1]>1?255:Math.round(t[1]*235)},${t[2]>1?255:Math.round(t[2]*235)},${t[3]*.12})`;x.fillRect(0,0,PW,PH);x.globalCompositeOperation='source-over'}})}

/* parts, in sprite pixels (the 550x247 cut-out around the painted train) */
const LW=[[250,185,30],[323,192,30]],LS=[[387,216,16],[448,223,16]],TW=[[47,165,15],[77,165,15],[122,178,15],[150,178,15]];
const STACK_BASE=[438,99],STACK_TOP=[439,27],WHISTLE=[348,36],LAMP=[473,86],CAB_GLOW=[[234,63],[270,64]],CYL=[438,196];
const ROOF_C=[268,40],COAL_C=[120,50];

/* state */
const st={s:D.station,v:0,mode:'parked',t:0,park:5,ts:D.station-D.gap,tv:0,turn:0,turnT:0,lap:false,pitch:0,pv:0,bob:0,bv:0,
  stackY:1,stackV:0,snow:'roof',snowT:0,slide:0,clankCool:0,chuffAcc:0,joint:0,shake:0,lampFlick:0};
const puffs=[],sparks=[],jets=[];
let lastLoco=null,lastTender=null,lastCtx=null;

/* sound (uses the page's tone()/noise()/audio() helpers) */
const has=()=>typeof audio==='function'&&window.__trainSound!==false;
function chuff(v){if(!has())return;noise(.14,520+v*500,.16+v*.18,1)}
function whistleSnd(long){const a=has()&&audio();if(!a)return;const t=a.currentTime;[[0,.32],[.42,long?1.05:.6]].forEach(([s,d])=>{
  [523,659,784].forEach((f,i)=>{const o=a.createOscillator(),fl=a.createBiquadFilter(),gn=a.createGain(),lfo=a.createOscillator(),lg=a.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(f*.93,t+s);o.frequency.exponentialRampToValueAtTime(f,t+s+.07);lfo.frequency.value=5.5;lg.gain.value=f*.006;lfo.connect(lg).connect(o.frequency);
    fl.type='lowpass';fl.frequency.value=1700;fl.Q.value=2;gn.gain.setValueAtTime(0,t+s);gn.gain.linearRampToValueAtTime(.035,t+s+.05);gn.gain.setValueAtTime(.035,t+s+d-.08);gn.gain.linearRampToValueAtTime(0,t+s+d);
    o.connect(fl).connect(gn).connect(a.destination);o.start(t+s);lfo.start(t+s);o.stop(t+s+d+.05);lfo.stop(t+s+d+.05)})});
  noise(1.2,5000,.05,.5)}
function squeal(){const a=has()&&audio();if(!a)return;const t=a.currentTime;[2350,2490].forEach(f=>{const o=a.createOscillator(),gn=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*.9,t+.9);
  gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.022,t+.05);gn.gain.setValueAtTime(.022,t+.7);gn.gain.linearRampToValueAtTime(0,t+.95);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+1)})}
function clank(v){if(!has())return;tone(150,0,.14,.05+v*.05,'square');tone(97,0,.2,.05,'triangle');noise(.07,2600,.2)}
function hiss(){if(!has())return;noise(1.1,6500,.07,.4)}
function plop(){if(!has())return;noise(.3,450,.45);tone(330,0,.12,.04,'triangle')}
function tadaa(){if(!has())return;[784,1047,1319].forEach((f,i)=>tone(f,.05+i*.07,.5,.04,'triangle'))}

/* car placement: centre at ground position s, wheelbase between the axle contacts, sprite reference point on the rail */
function carMatrix(s,ref,wb,off,pitch,bob,ctx){
  const wbG=wb*D.g0,b=P(s-wbG/2),f=P(s+wbG/2),mx=(b[0]+f[0])/2,my=(b[1]+f[1])/2,sg=scaleAt(my)/scaleAt(D.y0);
  const Ax=(f[0]-b[0])/wb,Ay=(f[1]-b[1])/wb,c1x=Ax,c1y=Ay-D.m0*sg,c2x=0,c2y=sg;
  const ry=my+off*sg,S=ctx.toScreen(mx/IW,ry/IH,2),p=S[2]*ctx.vw/IW;
  let m={a:c1x*p,b:c1y*p,c:c2x*p,d:c2y*p,e:0,f:0};m.e=S[0]-(ref[0]*m.a+ref[1]*m.c);m.f=S[1]-(ref[0]*m.b+ref[1]*m.d);
  // pitch about the reference point, and a vertical bob (sprite pixels)
  const cs=Math.cos(pitch),sn=Math.sin(pitch),R=ref;const loc={a:cs,b:sn,c:-sn,d:cs,e:R[0]-cs*R[0]+sn*R[1],f:R[1]-sn*R[0]-cs*R[1]+bob};
  return{m:mul(m,loc),img:[mx,ry],sg,dir:[Ax,Ay],p}}
function mul(A,B){return{a:A.a*B.a+A.c*B.b,b:A.b*B.a+A.d*B.b,c:A.a*B.c+A.c*B.d,d:A.b*B.c+A.d*B.d,e:A.a*B.e+A.c*B.f+A.e,f:A.b*B.e+A.d*B.f+A.f}}
function apply(m,x,y){return[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]}
function toImg(cm,x,y,ctx){ // sprite point -> painting pixels (for particles that stay in the world)
  const [sx,sy]=apply(cm.m,x,y);const o=ctx.toScreen(cm.img[0]/IW,cm.img[1]/IH,2);return[cm.img[0]+(sx-o[0])/cm.p,cm.img[1]+(sy-o[1])/cm.p]}

/* drawing helpers in sprite space */
const INK='#2a1d14';
function driver(g,cx,cy,r,ang,lw){g.fillStyle='#b5322a';g.beginPath();g.arc(cx,cy,r,0,6.2832);g.fill();
  g.strokeStyle='#7e1d18';g.lineWidth=r*.12;g.beginPath();g.arc(cx,cy,r*.8,0,6.2832);g.stroke();
  g.lineWidth=r*.11;g.strokeStyle='#8c231d';g.beginPath();for(let i=0;i<12;i++){const a=ang+i*.5236;g.moveTo(cx+Math.cos(a)*r*.22,cy+Math.sin(a)*r*.22);g.lineTo(cx+Math.cos(a)*r*.76,cy+Math.sin(a)*r*.76)}g.stroke();
  g.strokeStyle='rgba(255,170,140,.35)';g.lineWidth=r*.04;g.beginPath();g.arc(cx,cy,r*.9,3.6,5.4);g.stroke();
  g.fillStyle='#d9a94b';g.beginPath();g.arc(cx,cy,r*.22,0,6.2832);g.fill();g.strokeStyle=INK;g.lineWidth=lw*.8;g.stroke();
  g.lineWidth=lw;g.beginPath();g.arc(cx,cy,r,0,6.2832);g.stroke()}
function pony(g,cx,cy,r,ang,lw){g.fillStyle='#b5322a';g.beginPath();g.arc(cx,cy,r,0,6.2832);g.fill();
  g.strokeStyle='#7e1d18';g.lineWidth=r*.16;g.beginPath();for(let i=0;i<6;i++){const a=ang+i*1.0472;g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r*.72,cy+Math.sin(a)*r*.72)}g.stroke();
  g.fillStyle='#d9a94b';g.beginPath();g.arc(cx,cy,r*.28,0,6.2832);g.fill();g.strokeStyle=INK;g.lineWidth=lw*.8;g.stroke();g.lineWidth=lw;g.beginPath();g.arc(cx,cy,r,0,6.2832);g.stroke()}
function bogie(g,cx,cy,r,ang,lw){g.fillStyle='#2b2c33';g.beginPath();g.arc(cx,cy,r,0,6.2832);g.fill();
  g.strokeStyle='#9aa1b0';g.lineWidth=r*.13;g.beginPath();g.arc(cx,cy,r*.66,0,6.2832);g.stroke();
  g.fillStyle='#c9ced8';for(let i=0;i<4;i++){const a=ang+i*1.5708;g.beginPath();g.arc(cx+Math.cos(a)*r*.38,cy+Math.sin(a)*r*.38,r*.09,0,6.2832);g.fill()}
  g.fillStyle='#707684';g.beginPath();g.arc(cx,cy,r*.2,0,6.2832);g.fill();g.strokeStyle=INK;g.lineWidth=lw;g.beginPath();g.arc(cx,cy,r,0,6.2832);g.stroke()}
function rod(g,x1,y1,x2,y2,w){g.lineCap='round';g.strokeStyle=INK;g.lineWidth=w+2.2;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#a3a9b5';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=w*.3;g.beginPath();g.moveTo(x1,y1-w*.2);g.lineTo(x2,y2-w*.2);g.stroke()}
function roof(g){g.fillStyle='#7d2620';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(199,54);g.quadraticCurveTo(202,38,236,33);g.lineTo(300,34);g.quadraticCurveTo(334,37,340,47);g.lineTo(338,52);g.lineTo(200,57);g.closePath();g.fill();g.stroke()}
function snowHeap(g,x,y,k,cur){ // a lumpy dollop of roof snow, in sprite pixels
  const w=52*k,h=20*k,lt=Math.min(1,cur.bright);g.save();g.translate(x,y);const P2=new Path2D();P2.moveTo(-w,h*.35);
  P2.bezierCurveTo(-w*1.05,-h*.4,-w*.55,-h*.95,-w*.2,-h*.8);P2.bezierCurveTo(0,-h*1.25,w*.4,-h*1.05,w*.55,-h*.6);P2.bezierCurveTo(w*1.05,-h*.5,w*1.08,h*.2,w*.85,h*.45);P2.bezierCurveTo(w*.3,h*.75,-w*.5,h*.75,-w,h*.35);P2.closePath();
  g.fillStyle=`rgb(${Math.round(lerp(170,236,lt))},${Math.round(lerp(182,242,lt))},${Math.round(lerp(212,252,lt))})`;g.fill(P2);
  g.save();g.clip(P2);g.fillStyle=`rgba(120,140,190,.35)`;g.beginPath();g.ellipse(w*.1,h*.7,w*1.1,h*.55,0,0,6.2832);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(-w*.3,-h*.55,w*.35,h*.22,-.2,0,6.2832);g.fill();g.restore();
  g.strokeStyle=INK;g.lineWidth=2.2;g.lineJoin='round';g.stroke(P2);g.restore()}
function shadow(g,x1,y1,x2,y2){g.save();g.fillStyle='rgba(40,52,90,.22)';g.filter='blur(3px)';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2-6);g.lineTo(x2,y2+4);g.lineTo(x1,y1+8);g.closePath();g.fill();g.restore()}
function setM(g,m,dpr){g.setTransform(m.a*dpr,m.b*dpr,m.c*dpr,m.d*dpr,m.e*dpr,m.f*dpr)}

/* ---------- simulation ---------- */
const VMAX=290,CRUISE_IN=175;
function depart(){if(st.mode!=='parked')return false;st.mode='whistle';st.t=0;return true}
function update(dt){if(window.__trainManual&&!update.manual)return;
  st.t+=dt;st.clankCool=Math.max(0,st.clankCool-dt);let acc=0;const v0=st.v;
  switch(st.mode){
    case'parked':st.v=0;st.park-=dt;if(st.park<=0)depart();break;
    case'whistle': // anticipation: chimney squashes, then pops and toots
      if(st.t<.28)st.stackY=lerp(st.stackY,.78,dt*14);
      else if(!st.tooted){st.tooted=1;st.stackV=7;st.bv=-26;whistleSnd(true);for(let i=0;i<5;i++)puffs.push(mkPuff(null,1.6,i))}
      if(st.t>.3&&st.t<1.4&&Math.random()<dt*40)jets.push({kind:'whistle',t:0,life:.7,seed:Math.random()});
      if(st.t>1.6){st.mode='slip';st.t=0;st.tooted=0}break;
    case'slip': // wheels spin on the frosty rail before they bite
      st.turn+=dt*(18+st.t*10);st.v=6;st.shake=1;if(Math.random()<dt*30)sparks.push(mkSpark(0));
      st.chuffAcc+=dt*9;if(st.chuffAcc>1){st.chuffAcc=0;chuff(.4);puffs.push(mkPuff(null,.8))}
      if(st.t>.95){st.mode='run';st.t=0;st.shake=0;acc=260;st.v=55;st.bv=-10;if(st.snow==='roof'){st.snow='slideBack';st.snowT=0}}break;
    case'run':{let target=VMAX,a=70;
      if(st.lap){const dist=D.station-st.s;if(dist<900)target=CRUISE_IN;if(dist<=st.v*st.v/(2*300)+4){st.mode='brake';st.t=0;squeal();break}}
      st.v+=clamp(target-st.v,-90*dt,a*dt);if(st.s>=L-2){st.mode='hidden';st.t=0}break}
    case'hidden':st.v=Math.max(st.v,120);if(st.t>.6){st.s=D.gap+40;st.ts=40;st.tv=st.v=VMAX*.9;st.lap=true;st.mode='run';st.t=0}break;
    case'brake':{const dist=Math.max(.5,D.station-st.s),dec=st.v*st.v/(2*dist);st.v=Math.max(0,st.v-dec*dt);if(Math.random()<dt*50)sparks.push(mkSpark(1));
      if(st.v<2||dist<.6){st.s=D.station;st.v=0;st.mode='stopped';st.t=0;st.pv+=1.6;clank(.8);st.bv=8}break}
    case'stopped':if(st.t>.5&&!st.hissed){st.hissed=1;hiss();for(let i=0;i<14;i++)jets.push({kind:'cyl',t:-i*.04,life:.9,seed:Math.random()})}
      if(st.t>2.5){st.mode='parked';st.park=26+Math.random()*10;st.lap=false;st.hissed=0}break}
  if(st.mode!=='hidden'||st.s<L-2)st.s=Math.min(L-1,st.s+st.v*dt);else st.s=L-1;
  acc=(st.v-v0)/Math.max(dt,1e-3);
  // coal car: coupled with a little slack, so it lags on the pull and bumps on the stop
  const want=st.s-D.gap,d=want-st.ts,slack=5;let F=0;if(d>slack)F=(d-slack)*55;else if(d<-slack)F=(d+slack)*55;
  const before=Math.abs(d)>slack;st.tv+=(F-st.tv*.6)*dt;if(st.mode==='parked'||st.mode==='stopped'){st.tv*=Math.pow(.02,dt)}
  st.ts+=st.tv*dt;if(st.mode==='hidden'&&st.ts>L-2){st.ts=L-2;st.tv=0}
  const d2=st.s-D.gap-st.ts;if(Math.abs(d2)>slack&&!before&&Math.abs(st.v-st.tv)>25&&st.clankCool<=0&&st.mode!=='hidden'){clank(clamp(Math.abs(st.v-st.tv)/150,0,1));st.clankCool=.4}
  // wheel turn from distance rolled (drivers 28 px radius)
  if(st.mode!=='slip'&&st.mode!=='brake')st.turn+=st.v*dt/(28*D.g0);
  // chuffs: four per turn of the drivers, louder when pulling hard
  if(st.mode==='run'){st.chuffAcc+=st.v*dt/(28*D.g0)/1.5708;if(st.chuffAcc>=1){st.chuffAcc-=1;const pull=clamp(acc/80,0,1);chuff(.25+pull*.5);if(onStage())puffs.push(mkPuff(null,.6+pull*.6))}}
  // rail joints: tiny bumps at speed
  st.joint+=st.v*dt;if(st.joint>95){st.joint=0;if(st.v>60)st.bv-=st.v*.02}
  // body pitch (nose dips when braking, lifts when pulling) and bounce, both springy
  st.pv+=(-st.pitch*170-st.pv*9-clamp(acc,-400,300)*.0009)*dt;st.pitch+=st.pv*dt;st.pitch=clamp(st.pitch,-.08,.08);
  st.bv+=(-st.bob*240-st.bv*11)*dt;st.bob+=st.bv*dt;
  st.stackV+=(-(st.stackY-1)*220-st.stackV*9)*dt;if(st.mode!=='whistle'||st.t>.28)st.stackY+=st.stackV*dt;
  // the roof snow: slides off backwards onto the coal when the train lurches away, and is flung back on when it stops
  st.snowT+=dt;
  if(st.snow==='slideBack'){st.slide=-Math.pow(st.snowT/.55,2)*62;if(st.snowT>.55){st.snow='flyBack';st.snowT=0}}
  else if(st.snow==='flyBack'&&st.snowT>.42){st.snow='coal';st.snowT=0;plop();st.coalSquash=1}
  else if(st.snow==='coal'&&st.mode==='stopped'&&st.t>.05&&!st.flung){st.flung=1;st.snow='flyFwd';st.snowT=0}
  else if(st.snow==='flyFwd'&&st.snowT>.62){st.snow='roof';st.snowT=0;st.slide=0;st.roofSquash=1;plop();setTimeout(tadaa,120);st.flung=0}
  st.coalSquash=Math.max(0,(st.coalSquash||0)-dt*2.5);st.roofSquash=Math.max(0,(st.roofSquash||0)-dt*2.2);
  // particles
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;if(p.t>p.life)puffs.splice(i,1)}
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.t+=dt;if(p.t>p.life)sparks.splice(i,1)}
  for(let i=jets.length-1;i>=0;i--){const p=jets[i];p.t+=dt;if(p.t>p.life)jets.splice(i,1)}
}
function onStage(){return st.s>SL+FADE*.5&&st.s<SR-FADE*.5}
const vis=s=>Math.min(clamp((s-SL)/FADE,0,1),clamp((SR-s)/FADE,0,1));
function mkPuff(at,big=1,i=0){return{at:at||'stack',t:-i*.07,life:2.4+big*.8,big,seed:Math.random(),x:null,y:null}}
function mkSpark(kind){return{t:0,life:.35+Math.random()*.3,kind,seed:Math.random(),x:null,y:null}}

/* ---------- drawing ---------- */
function draw(g,ctx){
  if(!partsOk)return;regrade(ctx.cur);const dpr=ctx.dpr,T=ctx.T;
  const shake=st.shake?Math.sin(T*90)*.7:0;
  const lc=carMatrix(st.s,D.locoRef,D.locoWb,D.locoOff,st.pitch,st.bob+shake,ctx);
  const tc=carMatrix(st.ts,D.tenderRef,D.tenderWb,D.tenderOff,st.pitch*.5,st.bob*.6,ctx);
  lastLoco=lc;lastTender=tc;lastCtx=ctx;
  // place new particles in the world
  puffs.forEach(p=>{if(p.x===null&&p.t>=0){const q=p.at==='stack'?STACK_TOP:WHISTLE;const w=toImg(lc,q[0],q[1]-(st.stackY-1)*70,ctx);p.x=w[0];p.y=w[1];p.vx=-lc.dir[0]*st.v*.25+(p.seed-.5)*14;p.sg=lc.sg}});
  sparks.forEach(p=>{if(p.x===null){const wh=p.seed<.5?LW[0]:LW[1];const w=toImg(lc,wh[0],wh[1]+wh[2],ctx);p.x=w[0];p.y=w[1];p.vx=(p.seed-.5)*80-lc.dir[0]*30;p.vy=-40-p.seed*60}});
  jets.forEach(p=>{if(p.x===null&&p.t>=0){const q=p.kind==='whistle'?WHISTLE:CYL;const w=toImg(lc,q[0],q[1],ctx);p.x=w[0];p.y=w[1];p.sg=lc.sg}});
  const night=ctx.cur.glow,light=Math.min(1,ctx.cur.bright);
  // headlamp pool on the snow ahead (night)
  if(night>.3&&onStage()){const a=toImg(lc,LAMP[0]+30,232,ctx),b=toImg(lc,LAMP[0]+260,236,ctx);const A=ctx.toScreen(a[0]/IW,a[1]/IH,2),B=ctx.toScreen(b[0]/IW,b[1]/IH,2);
    g.save();g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='lighter';const r=Math.hypot(B[0]-A[0],B[1]-A[1]);const gr=g.createRadialGradient(A[0],A[1],0,A[0],A[1],r);
    gr.addColorStop(0,`rgba(255,214,140,${.32*night})`);gr.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=gr;g.beginPath();g.ellipse((A[0]+B[0])/2,(A[1]+B[1])/2,r*.6,r*.18,Math.atan2(B[1]-A[1],B[0]-A[0]),0,6.2832);g.fill();g.restore()}
  // clip away the parts hidden behind the red house (left) and the pines (right)
  g.save();const va=vis(st.s),vt=vis(st.ts);
  const lw=1.6;
  // coal car
  g.globalAlpha=vt;setM(g,tc.m,dpr);shadow(g,30,168,180,197);g.drawImage(graded[1],0,0);const ta=st.turn*28/15;TW.forEach(([x,y,r])=>bogie(g,x,y,r,ta,lw));
  if(st.snow==='coal'){const sq=Math.sin(st.coalSquash*Math.PI)*.35;g.save();g.translate(COAL_C[0]+4,COAL_C[1]+8);g.scale(1+sq*.45,1-sq);snowHeap(g,0,0,1,ctx.cur);g.restore()}
  // coupling bar between the two
  g.globalAlpha=Math.min(va,vt);{const a=apply(tc.m,209,148),b=apply(lc.m,206,150);g.setTransform(dpr,0,0,dpr,0,0);g.strokeStyle=INK;g.lineWidth=Math.max(2,lc.p*6);g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.strokeStyle='#5b5f6b';g.lineWidth=Math.max(1,lc.p*3.2);g.stroke()}
  // engine
  g.globalAlpha=va;setM(g,lc.m,dpr);shadow(g,215,212,500,240);roof(g);g.drawImage(graded[0],0,0);
  const ang=st.turn;LW.forEach(([x,y,r])=>driver(g,x,y,r,ang,lw));LS.forEach(([x,y,r])=>pony(g,x,y,r,ang*2,lw));
  {const rp=15,p1=[LW[0][0]+Math.cos(ang)*rp,LW[0][1]+Math.sin(ang)*rp],p2=[LW[1][0]+Math.cos(ang)*rp,LW[1][1]+Math.sin(ang)*rp];
   const xh=[395+Math.cos(ang)*rp*.9,191];rod(g,p1[0],p1[1],p2[0],p2[1],4.2);rod(g,xh[0],xh[1],p2[0],p2[1],3.6);
   g.fillStyle='#d9a94b';g.strokeStyle=INK;g.lineWidth=1.1;[p1,p2].forEach(p=>{g.beginPath();g.arc(p[0],p[1],2.6,0,6.2832);g.fill();g.stroke()})}
  // chimney with squash and stretch
  {const sy=st.stackY,sx=1/Math.sqrt(Math.max(.4,sy));g.save();g.translate(STACK_BASE[0],STACK_BASE[1]);g.scale(sx,sy);g.drawImage(graded[3],-STACK_BASE[0],-STACK_BASE[1]);g.restore()}
  // roof snow
  if(st.snow==='roof'||st.snow==='slideBack'){const sq=Math.sin(st.roofSquash*Math.PI)*.35,tip=st.snow==='slideBack'?Math.max(0,-st.slide-30)/32*.5:0;
    g.save();g.translate(ROOF_C[0]+st.slide,ROOF_C[1]+14);g.rotate(-tip);g.scale(1+sq*.35,1-sq);g.drawImage(graded[2],-ROOF_C[0],-ROOF_C[1]-14);g.restore()}
  // cab and lamp glow at night
  if(night>.05){g.globalCompositeOperation='lighter';CAB_GLOW.forEach(([x,y])=>{const gr=g.createRadialGradient(x,y,0,x,y,26);gr.addColorStop(0,`rgba(255,200,110,${.5*night})`);gr.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gr;g.fillRect(x-26,y-26,52,52)});
    const f=.85+.15*Math.sin(T*13)*Math.sin(T*7.3);const gr=g.createRadialGradient(LAMP[0],LAMP[1],0,LAMP[0],LAMP[1],34);gr.addColorStop(0,`rgba(255,236,170,${.9*night*f})`);gr.addColorStop(.25,`rgba(255,210,120,${.45*night*f})`);gr.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gr;g.fillRect(LAMP[0]-34,LAMP[1]-34,68,68);
    g.globalCompositeOperation='source-over'}
  g.restore();
  // the pines at each end of the loop stand in front of the track
  if(treeOk&&(Math.min(st.s,st.ts)<SL+600||Math.max(st.s,st.ts)>SR-600)){g.save();g.setTransform(dpr,0,0,dpr,0,0);TREES.forEach(t=>{const n=8;for(let i=0;i<n;i++){const y0=t.y+t.sh*i/n,y1=t.y+t.sh*(i+1)/n;
    const a=ctx.toScreen(t.x/IW,(y0+y1)/2/IH,2),pp=a[2]*ctx.vw/IW;const ax=a[0]-(t.x+0)*0,top=a[1]-(y1-y0)/2*pp;
    g.drawImage(treeCv,t.sx,t.sh*i/n,t.sw,t.sh/n+.6,a[0],top,t.sw*pp,(y1-y0)*pp+.6)}});g.restore()}
  // snow in flight between the cab roof and the coal (drawn over everything, it is in the air)
  if(st.snow==='flyBack'||st.snow==='flyFwd'){const back=st.snow==='flyBack',k=clamp(st.snowT/(back?.42:.62),0,1);
    const from=back?{m:lc.m,x:ROOF_C[0]-62,y:ROOF_C[1]}:{m:tc.m,x:COAL_C[0],y:COAL_C[1]},to=back?{m:tc.m,x:COAL_C[0],y:COAL_C[1]}:{m:lc.m,x:ROOF_C[0],y:ROOF_C[1]-4};
    const a=apply(from.m,from.x,from.y),b=apply(to.m,to.x,to.y);const e=back?k*k:k;const x=lerp(a[0],b[0],e),y=lerp(a[1],b[1],e)-Math.sin(k*Math.PI)*lc.p*(back?30:110);
    const m=lc.m,sc=Math.hypot(m.a,m.b);const vy=Math.cos(k*Math.PI);const str=1+Math.abs(vy)*.25;g.save();g.setTransform(dpr,0,0,dpr,0,0);g.translate(x,y);
    g.rotate(back?-.35-k*.9:(-.9+k*.9)+Math.sin(k*Math.PI)*.5);g.scale(sc/str,sc*str);snowHeap(g,0,0,back?1:lerp(1,1.15,k),ctx.cur);g.restore()}
  // steam and sparks live in the painting, so they hang in the air as the train rolls on
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  const pc=Math.round(lerp(150,246,light)),pcol=`${pc},${pc+2},${Math.min(255,pc+8)}`;
  puffs.forEach(p=>{if(p.x===null||p.t<0)return;const k=p.t/p.life;const w=ctx.toScreen((p.x+p.vx*p.t*(1-k*.5))/IW,(p.y-(18+p.big*10)*p.sg*p.t-k*k*20)/IH,2);
    const pp=w[2]*ctx.vw/IW*p.sg;const R=pp*(8+26*Math.sqrt(k))*(.7+.5*p.big);const a=Math.min(1,p.t*6)*(1-k)*(1-k)*.9;if(a<.01)return;
    const img=cloud(R,p.seed,pp,light);g.globalAlpha=a;g.drawImage(img.c,0,0,img.s,img.s,w[0]-img.s/2,w[1]-img.s/2,img.s,img.s);g.globalAlpha=1});
  jets.forEach(p=>{if(p.x===null||p.t<0)return;const k=p.t/p.life;const up=p.kind==='whistle';const dx=up?(p.seed-.5)*10:(p.seed<.5?-1:1)*(30+p.seed*40)*k*2,dy=up?-60*k:-6*k;
    const w=ctx.toScreen((p.x+dx*p.sg)/IW,(p.y+dy*p.sg)/IH,2);const pp=w[2]*ctx.vw/IW*p.sg;g.fillStyle=`rgba(${pcol},${(1-k)*.7})`;g.beginPath();g.arc(w[0],w[1],pp*(3+k*12),0,6.2832);g.fill()});
  g.globalCompositeOperation='lighter';sparks.forEach(p=>{if(p.x===null)return;const k=p.t/p.life;const w=ctx.toScreen((p.x+p.vx*p.t)/IW,(p.y+p.vy*p.t+160*p.t*p.t)/IH,2);
    g.fillStyle=`rgba(255,${190+p.seed*50|0},90,${1-k})`;g.beginPath();g.arc(w[0],w[1],Math.max(1,w[2]*ctx.vw/IW*2.4),0,6.2832);g.fill()});
  g.restore();
}
/* one steam cloud, drawn opaque on a scratch canvas so its lobes merge, then laid down with its fade */
const cv=document.createElement('canvas');cv.width=cv.height=320;const cx2=cv.getContext('2d');
function cloud(R,seed,pp,light){const s=Math.min(320,Math.ceil(R*3.2+10));const c=cx2,h=s/2;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,s+2,s+2);
  const lobes=[];for(let j=0;j<5;j++){const a=seed*20+j*1.26;lobes.push([h+Math.cos(a)*R*.5,h+Math.sin(a)*R*.32-(j%2)*R*.1,R*(.5+.18*((j*7+seed*10)%3)/3)])}
  const lw=Math.max(.8,pp*1.3),sh=Math.round(lerp(120,205,light)),hi=Math.round(lerp(150,248,light));
  c.fillStyle=`rgb(${Math.round(lerp(40,72,light))},${Math.round(lerp(44,78,light))},${Math.round(lerp(64,104,light))})`;lobes.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,Math.min(h-1,r+lw),0,6.2832);c.fill()});
  c.fillStyle=`rgb(${sh},${sh+4},${Math.min(255,sh+16)})`;lobes.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()});
  c.fillStyle=`rgb(${hi},${hi+2},${Math.min(255,hi+6)})`;lobes.forEach(([x,y,r])=>{c.beginPath();c.arc(x-r*.16,y-r*.2,r*.78,0,6.2832);c.fill()});
  return{c:cv,s}}
function tap(x,y){if(!lastLoco)return false;const X=x*IW,Y=y*IH;const near=c=>c&&Math.abs(X-c.img[0])<150*c.sg&&Y<c.img[1]+30*c.sg&&Y>c.img[1]-215*c.sg;
  if(!near(lastLoco)&&!near(lastTender))return false;
  if(st.mode==='parked'){depart();return'depart'}
  if(st.mode==='run'&&st.s>SL&&st.s<SR){whistleSnd(false);st.stackV=6;for(let i=0;i<3;i++)puffs.push(mkPuff(null,1.3,i));return'toot'}
  return'busy'}
/* where a rider sits on the moving train, in North Pole painting coordinates (for the elf and dragon hiding spots).
   anchor('roof') = top of the engine cab, anchor('coal') = top of the coal heap. Returns null until the train has drawn once.
   {x,y}: painting pixels (2752x1536); {u,v}: 0..1; angle: the car's tilt on screen (radians); scale: size vs the painted train; visible: 0..1 (fades at the trees) */
function anchor(which){const coal=which==='coal',cm=coal?lastTender:lastLoco;if(!cm||!lastCtx)return null;
  const q=coal?[COAL_C[0],COAL_C[1]+6]:[ROOF_C[0],ROOF_C[1]-4];const [x,y]=toImg(cm,q[0],q[1],lastCtx);
  return{x,y,u:x/IW,v:y/IH,angle:Math.atan2(cm.m.b,cm.m.a),scale:cm.sg,visible:vis(coal?st.ts:st.s),moving:st.v>1}}
window.TRAIN={update,draw,tap,anchor,state:st,depart,step(sec){update.manual=1;for(let t=0;t<sec;t+=1/60)update(1/60);update.manual=0}};
})();
