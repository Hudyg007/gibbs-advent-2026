/* Kevin shovelling by the cottage, and the roof snow sliding off onto him (approved by Hudson Dec 1; from cast/iso/anim-roof.html).
   Drawn live on top of the village videos (leave the old ROOFSCENE out of the recording), so tapping him works.
   ROOFLIVE.frame(ctx,toScreen,sc,dt); ROOFLIVE.tap(sx,sy) returns true when it took the tap. Needs family.js (with opts.hands/prop/crouch). */
(function(){
/* Roof snow kit: snow lip, slab, heaps, shovel (painting px), lifted from roofscene-family.js for the standalone roof page. */
const GY=1327,U=88,MX=1880;                 // ground line under him, body unit, where he stands
const EAVE={x0:1834,x1:1927,y0:1122,y1:1133,pts:[[1834,1127],[1860,1122],[1880,1124],[1900,1127],[1927,1133]]}; // bottom edge of the painted roof snow above him (measured from pixel columns)
const INK='#3b2a20',LW=1.45;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const E={lin:t=>t,in:t=>t*t*t,in2:t=>t*t,out:t=>1-Math.pow(1-t,3),io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  el:t=>t===0||t===1?t:Math.pow(2,-8*t)*Math.sin((t*7-.75)*2.09)+1};
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function wc(c,p,col,o={}){c.fillStyle=col;c.fill(p);c.save();c.clip(p);
  if(o.g){const[x0,y0,x1,y1]=o.g;const gr=c.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,248,235,.35)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,o.dark||'rgba(40,30,70,.3)');c.fillStyle=gr;c.fillRect(-1e4,-1e4,2e4,2e4)}
  c.strokeStyle=shade(col,-.4);c.globalAlpha=.35;c.lineWidth=2.4;c.stroke(p);c.globalAlpha=1;c.restore();
  if(o.ink!==false){c.strokeStyle=INK;c.lineWidth=o.lw||LW;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,6.283);return p};
const ell=(x,y,rx,ry,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,6.283);return p};
function curly(cx,cy,rx,ry,r0,n,b){const p=new Path2D();const c=Math.cos(r0),s=Math.sin(r0);
  for(let i=0;i<=n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,am=(a0+a1)/2;const P=a=>{const x=Math.cos(a)*rx,y=Math.sin(a)*ry;return[cx+x*c-y*s,cy+x*s+y*c]};
    const[x0,y0]=P(a0),[x1,y1]=P(a1),[xm,ym]=P(am);const nx=xm-cx,ny=ym-cy,L=Math.hypot(nx,ny)||1;
    if(i===0)p.moveTo(x0,y0);if(i<n)p.quadraticCurveTo(xm+nx/L*b*2.2,ym+ny/L*b*2.2,x1,y1)}p.closePath();return p}
const SNOW='#f7f9fd',SNOWD='rgba(70,100,170,.38)';
/* a heap of snow made of lumps, with one outline around the whole heap (lumps listed back to front) */
function snowHeap(c,L,lw=1.25,bump=.06){const ps=L.map(([x,y,rx,ry,sd])=>curly(x,y,rx,ry,sd||0,Math.max(7,Math.round(rx/2.6)),Math.min(rx,ry)*bump));
  c.save();c.strokeStyle='rgba(74,84,124,.42)';c.lineWidth=lw*1.25;c.lineJoin='round';ps.forEach(p=>c.stroke(p)); /* soft blue-grey edge like the painted snow banks (Hudson: blend in with the background) */
  const top=Math.min(...L.map(l=>l[1]-l[3])),bot=Math.max(...L.map(l=>l[1]+l[3]));const gr=c.createLinearGradient(0,top,0,bot);gr.addColorStop(0,'#f3f5fa');gr.addColorStop(.55,'#e1e7f2');gr.addColorStop(1,'#cbd4e7'); /* the painting's ground snow tones (sampled ~ 220,227,237) */
  ps.forEach((p,i)=>{const[x,y,rx,ry]=L[i];c.fillStyle=gr;c.fill(p);c.save();c.clip(p);const g2=c.createRadialGradient(x-rx*.35,y-ry*.5,0,x,y,Math.max(rx,ry)*1.2);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.72,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(110,130,185,.16)');c.fillStyle=g2;c.fillRect(x-rx*1.3,y-ry*1.3,rx*2.6,ry*2.6);c.restore()});
  c.restore()}
function snowLump(c,x,y,rx,ry,seed=0,lw=1.2){snowHeap(c,[[x,y,rx,ry,seed]],lw)}
/* the shovel: grip end g, blade end b */
function drawShovel(c,g,b,load,uu){const u=uu||U;const a=Math.atan2(b[1]-g[1],b[0]-g[0]);
  c.save();c.lineCap='round';c.strokeStyle=INK;c.lineWidth=.04*u+2;c.beginPath();c.moveTo(...g);c.lineTo(...b);c.stroke();c.strokeStyle='#a8743e';c.lineWidth=.04*u;c.stroke();
  c.strokeStyle='rgba(255,230,190,.5)';c.lineWidth=1;c.beginPath();c.moveTo(g[0]+1,g[1]-1);c.lineTo(b[0]+1,b[1]-1);c.stroke();c.restore();
  // T-grip
  const n=[-Math.sin(a),Math.cos(a)];const tg=new Path2D();tg.moveTo(g[0]+n[0]*.055*u,g[1]+n[1]*.055*u);tg.lineTo(g[0]-n[0]*.055*u,g[1]-n[1]*.055*u);
  c.save();c.lineCap='round';c.strokeStyle=INK;c.lineWidth=.035*u+2;c.stroke(tg);c.strokeStyle='#7a4a24';c.lineWidth=.035*u;c.stroke(tg);c.restore();
  // a red steel blade
  c.save();c.translate(...b);c.rotate(a);const bl=new Path2D();bl.moveTo(-.02*u,-.1*u);bl.lineTo(.2*u,-.115*u);bl.quadraticCurveTo(.23*u,0,.2*u,.115*u);bl.lineTo(-.02*u,.1*u);bl.quadraticCurveTo(-.05*u,0,-.02*u,-.1*u);bl.closePath();
  wc(c,bl,'#c0442f',{g:[0,-.1*u,0,.1*u],dark:'rgba(60,20,20,.4)'});
  if(load>0){c.globalAlpha=load;snowLump(c,.1*u,-.06*u*Math.sign(Math.cos(a)||1),.12*u,.06*u,3)}
  c.restore()}

/* ===== the roof snow: a lip that grows along the eave, sags, then lets go ===== */
function eaveY(x){const P=EAVE.pts;for(let i=1;i<P.length;i++)if(x<=P[i][0])return lerp(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));return P[P.length-1][1]}
function slab(c,w,h){const n=16,p=new Path2D();const pts=[];
  for(let i=0;i<=n;i++){const k=i/n;pts.push([-w/2+w*k,-h*.3+Math.sin(i*1.9)*.7-Math.sin(k*Math.PI)*2.5])}
  for(let i=n;i>=0;i--){const k=i/n;pts.push([-w/2+w*k+Math.sin(k*Math.PI)*2,-h*.32+h*(.22+.78*Math.pow(Math.sin(k*Math.PI),.6))*(1+.12*Math.sin(k*23+1.3))])}
  p.moveTo(...pts[0]);pts.forEach(q=>p.lineTo(...q));p.closePath();const gr=c.createLinearGradient(0,-h*.35,0,h*.7);gr.addColorStop(0,'#ffffff');gr.addColorStop(.6,'#eef3fb');gr.addColorStop(1,'#bccbe6');
  c.fillStyle=gr;c.fill(p);c.strokeStyle=INK;c.lineWidth=1.3;c.lineJoin='round';c.stroke(p);
  c.strokeStyle='rgba(120,145,200,.5)';c.lineWidth=1;c.beginPath();c.moveTo(-w*.35,-h*.05);c.quadraticCurveTo(0,h*.05,w*.3,-h*.06);c.stroke()}
function cornice(c,depth,droop,wob=0){if(depth<.3&&droop<.3)return;const n=18,bot=[];
  for(let i=0;i<=n;i++){const k=i/n;const x=lerp(EAVE.x0+3,EAVE.x1-3,k);const bulge=Math.pow(Math.sin(k*Math.PI),.5);const lump=Math.sin(k*23+1.3)*.14+Math.sin(k*9)*.1;
    bot.push([x+Math.sin(k*Math.PI)*droop*.12,eaveY(x)+depth*bulge*(1+lump)+droop*Math.pow(Math.sin(k*Math.PI),2)+Math.sin(k*Math.PI*3+wob)*wob*.6])}
  const p=new Path2D();p.moveTo(EAVE.x0+3,eaveY(EAVE.x0)-6);for(let i=0;i<=n;i++){const x=lerp(EAVE.x0+3,EAVE.x1-3,i/n);p.lineTo(x,eaveY(x)-6)}for(let i=n;i>=0;i--)p.lineTo(...bot[i]);p.closePath();
  const top=EAVE.y0-6,b=Math.max(...bot.map(q=>q[1]));const rc=ROOF.col||[226,232,244];const L=(f)=>rc.map(v=>Math.round(f>0?v+(255-v)*f:v*(1+f))).join(',');const gr=c.createLinearGradient(0,top,0,b);gr.addColorStop(0,`rgba(${L(0)},0)`);gr.addColorStop(.3,`rgb(${L(.05)})`);gr.addColorStop(.75,`rgb(${L(.18)})`);gr.addColorStop(1,`rgb(${L(-.16)})`);c.fillStyle=gr;c.fill(p);
  const e=new Path2D();e.moveTo(...bot[0]);bot.forEach(q=>e.lineTo(...q));c.save();c.strokeStyle=INK;c.lineWidth=1.3;c.lineJoin='round';c.lineCap='round';c.stroke(e);c.restore()}

function cyc(keys,p){for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const a=keys[i-1],b=keys[i],k=E.io((p-a[0])/(b[0]-a[0]));return[a,b,k]}return[keys[0],keys[1],0]}
const ROOF={col:null};
function bubble(c,x,y,s,txt,col){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,9,10.5,0,0,6.283);c.fill();c.stroke();
  c.fillStyle=col;c.font='700 14px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,1);c.restore()}

const HOME=[1880,1327];                                 // Kevin's spot (zones.js home .6831,.8639)
const ROUTES=[[[1880,1327],[1856,1346],[1773,1327],[1715,1306]],   // strolls along his painted route, then back
              [[1880,1327],[1984,1315],[2004,1327],[2032,1371]]];
const ROOFCOL={day:[189,204,227],dusk:[188,160,176],night:[181,196,217]};
const PILE=[1978,1336],DRIFT=[1945,1330];              // the pile he throws onto, the drift he digs out

let g=null;const KEV0=()=>FAMILY.byId.kevin;
const heightAt=Y=>(15+(Y/1536-.65)*80)*1.05/.93*2.752;  // same walker scale as the village
let KEV=null;
const rotP=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];

/* ---- the dig cycle, in H units from his feet, y up, world frame (he faces right) ----
   [p, grip, blade, lean, crouch] */
const DIG=[[0,[-.02,.44],[.48,.04],.14,.2],[.25,[.08,.42],[.6,.04],.22,.26],[.45,[0,.47],[.48,.24],.08,.12],
           [.6,[-.05,.52],[.36,.6],-.08,0],[.78,[-.02,.46],[.45,.13],.08,.1],[1,[-.02,.44],[.48,.04],.14,.2]];
function digAt(p){const[a,b,kk]=cyc(DIG,p);const L=(i,j)=>lerp(a[i][j],b[i][j],kk);return{G:[L(1,0),L(1,1)],B:[L(2,0),L(2,1)],lean:lerp(a[3],b[3],kk),crouch:lerp(a[4],b[4],kk),load:p>.25&&p<.57?1:0,release:p>=.57&&p<.62}}
const mixDig=(A,B,m)=>({G:[lerp(A.G[0],B.G[0],m),lerp(A.G[1],B.G[1],m)],B:[lerp(A.B[0],B.B[0],m),lerp(A.B[1],B.B[1],m)],lean:lerp(A.lean,B.lean,m),crouch:lerp(A.crouch,B.crouch,m),load:0});
const PLANT={G:[.25,.47],B:[.33,.04],lean:-.05,crouch:0,load:0};      // leaning on the planted shovel

/* ---- the gag beats (seconds), as approved in the village version ----
  0  shovels, humming     2.3  powder on his head: looks up "?"    3.3  "nah", leans on the shovel, pleased
  3.9  the lip of snow creeps and sags    4.95 it lets go    5.25 FWUMP: buried     6.55 bursts out, heap on his head
  6.85 shakes like a wet dog    7.75 proud... heap slides down his collar "!" Brrr!    8.85 back to work */
const LEN=10.6;
const S={mode:'dig',t:0,cyc:0,auto:30,walk:null,stroll:0,drift:1,pile:.25,clumps:[],wasRel:false};
let T=0,last=performance.now(),acc=0,slow=false,parts=[],chunks=[],msgs=[],prevB=null;
function say(text,X,Y){msgs.push({t:0,text,X,Y})}
function startGag(){if(S.mode!=='dig')return false;S.mode='gag';S.t=2.3;parts=[];chunks=[];chunks.done=0;return true}
function startWalk(){if(S.mode!=='dig')return false;S.mode='walk';S.walk={route:ROUTES[S.stroll++%2],d:0,back:false,pause:0,pick:0};return true}
function spray(x,y,vx,vy,r){parts.push({x,y,vx,vy,r,t:0})}

function pathLen(R){let L=0;for(let i=1;i<R.length;i++)L+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);return L}
function pathAt(R,d){for(let i=1;i<R.length;i++){const l=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(d<=l){const q=d/l;return[lerp(R[i-1][0],R[i][0],q),lerp(R[i-1][1],R[i][1],q),Math.sign(R[i][0]-R[i-1][0])||1]}d-=l}const e=R[R.length-1];return[e[0],e[1],1]}

/* draw Kevin holding (or not) the shovel. sh = {G,B,lean,crouch,load} in H units, world frame */
function kevin(x,y,o,sh){const H=heightAt(y);let r;
  if(sh){const lean=sh.lean+(o.leanAdd||0);const loc=p=>{const[a,b]=rotP(p[0]*H,-p[1]*H,-lean);return[a,b]};   // world offset -> body frame px
    const Gl=loc(sh.G),Bl=loc(sh.B),Fl=[lerp(Gl[0],Bl[0],.36),lerp(Gl[1],Bl[1],.36)];
    o.lean=lean;o.crouch=sh.crouch;
    o.hands=o.hands||(o.leftHip?[[-.12,.37,1],[Gl[0]/H,-Gl[1]/H+.01,-1]]:[[Gl[0]/H,-Gl[1]/H,1],[Fl[0]/H,-Fl[1]/H,-1]]);
    o.prop=(c,wL,wR)=>{drawShovel(c,[x+Gl[0],y+Gl[1]],[x+Bl[0],y+Bl[1]],sh.load,H*.6)};
    r=FAMILY.drawPerson(KEV,x,y,H,T,o);
    const W=p=>{const[a,b]=rotP(p[0],p[1],lean);return[x+a,y+b]};r.B=W(Bl);r.G=W(Gl)}
  else r=FAMILY.drawPerson(KEV,x,y,H,T,o);
  r.H=H;return r}


let XF={o:[0,0],k:1};
function step(dt){T+=dt;
  ROOF.col=ROOFCOL.day;if(KEV.st.wave>0)KEV.st.wave=Math.max(0,KEV.st.wave-dt);
  // timers
  if(S.mode==='dig'){S.cyc=(S.cyc+dt/1.15)%1;S.auto-=dt;if(S.auto<0){S.auto=35+Math.random()*15;startWalk()}if(S.drift<=0)startGag()}
  if(S.mode==='gag'){const t0=S.t;S.t+=dt;for(const [bt,id] of [[4.5,'V9']])if(t0<bt&&S.t>=bt&&window.VCUE)VCUE(id,'roof');if(S.t>=6.55&&S.drift<1)S.drift=1;if(S.t>=LEN){S.mode='dig';S.cyc=(S.t-9.5)/1.15%1}}   // the roof heap he bursts out of becomes the next drift
  const t=S.t,[MX,GY]=HOME,H0=heightAt(GY),U=H0/1.15;
  // the pile he has been shovelling onto
  // the snow lip on the eave
  let depth=0,droop=0,wob=0;
  if(S.mode==='gag'){
    if(t>=2.3&&t<3.3){depth=5*E.out(K(t,2.3,2.6));wob=Math.sin(t*30)*K(t,2.3,2.4)*(1-K(t,2.4,2.9))*2}
    if(t>=3.3&&t<3.9)depth=5;
    if(t>=3.9&&t<4.95){const q=K(t,3.9,4.95);depth=5+E.in2(q)*10;droop=E.in(q)*16;for(const c0 of[4.2,4.55,4.8])if(t>c0&&t<c0+.12)wob=Math.sin((t-c0)*80)*2.2*(1-(t-c0)/.12)}
    cornice(g,depth,droop,wob)}
  // soft shadow
  let kx=MX,ky=GY;
  if(S.mode==='walk'){const w=S.walk,L=pathLen(w.route);
    if(w.pick>0){w.pick-=dt;if(w.pick<=0){S.mode='dig';S.walk=null}}
    else if(w.pause>0){w.pause-=dt;if(w.pause<=0)w.back=true}
    else{w.d+=dt*16*(w.back?-1:1);if(!w.back&&w.d>=L){w.d=L;w.pause=1.6}if(w.back&&w.d<=0){w.d=0;w.pick=.5}}}
  if(S.mode==='walk'&&S.walk){const p=pathAt(S.walk.route,S.walk.d);kx=p[0];ky=p[1]}
  const Hk=heightAt(ky);
  g.fillStyle='rgba(80,100,150,.2)';const shw=(S.mode==='gag'&&t>=5.25&&t<6.55)?.45*U:.22*Hk;g.beginPath();g.ellipse(kx+.02*Hk,ky+1.5,shw,shw*.17,0,0,6.283);g.fill();
  const fx={};let r=null;
  if(S.mode==='dig'){const d=digAt(S.cyc);r=kevin(MX,GY,{expr:null},d);fx.release=d.release;fx.notes=true}
  else if(S.mode==='walk'){const w=S.walk;
    drawShovel(g,[MX+.3*H0,GY-.6*H0],[MX+.36*H0,GY-.02*H0],0,H0*.6);              // left standing in the snow
    if(w.pick>0)r=kevin(MX,GY,{expr:'happy',leftHip:w.pick>.3},mixDig(PLANT,digAt(0),1-w.pick/.5));
    else{const p=pathAt(w.route,w.d);let face=p[2]*(w.back?-1:1);
      r=kevin(kx,ky,{walk:w.pause<=0,face,expr:w.pause>0?'happy':null});
      if(w.pause>0&&w.pause<1.5&&!w.waved){w.waved=1;KEV.st.wave=2.2;say('Lovely day!',kx,ky-Hk*1.35)}}
    if(w.pick<=0&&w.d===0&&!w.back)w.waved=0}
  else{ // the gag
    let sh=null,o={},hidden=false;
    if(t<2.3){const d=digAt((t/1.15)%1);sh=d;fx.release=d.release;fx.notes=true}
    if(t>=2.3&&t<3.3){const q=E.out(K(t,2.3,2.6));sh=mixDig(digAt(0),{...digAt(0),lean:.02,crouch:0},q);o.knock=-.5*E.io(K(t,2.45,2.8));o.expr=(t>2.38&&t<2.75)?'shut':'o';fx.powder=true}
    if(t>=3.3&&t<5.25){const q=E.io(K(t,3.3,3.85));sh=mixDig({...digAt(0),lean:.02,crouch:0},PLANT,q);sh.lean+=Math.sin(t*2.4)*.012;
      o.knock=-.5*(1-E.io(K(t,3.3,3.65)));o.leftHip=q>.55;o.expr=t<3.6?null:'happy';if(t>3.9)fx.notes=true;
      if(t>=5.02){o.expr='o';o.knock=-.5*E.out(K(t,5.02,5.12));fx.notes=false}}
    if(t>=5.25&&t<6.55)hidden=true;
    if(t>=6.55&&t<6.85){const q=E.out(K(t,6.55,6.75));o.expr='o';o.lean=-.05*q;o.hands=[[lerp(-.12,-.3,q),lerp(.4,.98,q),-1],[lerp(.12,.3,q),lerp(.4,.98,q),1]];fx.cap=1}
    if(t>=6.85&&t<7.75){const y=t-6.85,amp=Math.sin(K(t,6.85,7.75)*Math.PI);o.lean=Math.sin(y*38)*.14*amp;o.knock=Math.sin(y*38)*.5*amp;o.expr='shut';
      const up=1-E.io(K(y,0,.25));o.hands=[[lerp(-.24,-.3,up),lerp(.38,.98,up),-1],[lerp(.24,.3,up),lerp(.38,.98,up),1]];fx.shake=amp;fx.cap=1-K(y,.0,.01)*0+0;fx.cap=1}
    if(t>=7.75&&t<8.85){o.expr=t<7.95?null:'happy';fx.cap=1;o.lean=-.02;
      if(t>=7.95)fx.capSlide=K(t,7.95,8.28);
      if(t>=8.28){const y=t-8.28;fx.cap=0;o.expr=y>.22&&y<.57?'shut':'o';o.jump=Math.sin(K(y,0,.22)*Math.PI)*.12;
        o.lean=-.04+Math.sin(y*60)*.03*K(y,.2,.25)*(1-K(y,.45,.57));o.hands=[[-.15,.33,-1],[.15,.33,1]];fx.brr=y<.57}}
    if(t>=8.85){const q=E.io(K(t,8.85,9.6));const p=t>=9.5?((t-9.5)/1.15)%1:0;sh=mixDig(PLANT,digAt(p),q);o.expr=t<9.5?'happy':null;if(t>=9.5)fx.notes=true}
    const lyingShovel=[MX+.44*H0,GY-.6*H0],lsB=[MX+.5*H0,GY-.02*H0];
    if(hidden){
      drawShovel(g,lyingShovel,lsB,0,H0*.6);
      const y=t-5.25,land=E.el(K(y,0,.55)),sx=lerp(1.3,1,land),sy=lerp(.62,1,land);
      g.save();g.translate(MX,GY);g.scale(sx,sy);g.translate(-MX,-GY);const tr=y>1.25?Math.sin(y*70)*.012*U*K(y,1.25,1.3):0;g.translate(tr,0);
      snowHeap(g,[[-.4,.06,.17,.08],[.44,.05,.15,.07],[-.22,.17,.26,.19],[.25,.16,.26,.18],[.02,.3,.35,.25],[.12,.66,.21,.21],[-.06,.58,.25,.25],[.02,.9,.18,.16],[-.13,.8,.1,.09],[.07,1.05,.11,.09]].map(([x,yy,rx,ry],i)=>[MX+x*U,GY-yy*U,rx*U,ry*U,i]),1.25,.1);
      // a tuft of his hair, then two eyes and the mustache peeking out
      if(y>.3){g.fillStyle=KEV.hair.col;g.strokeStyle=INK;g.lineWidth=.9;g.beginPath();g.ellipse(MX+.03*U,GY-1.13*U,.05*U,.025*U,0,Math.PI,0);g.fill();g.stroke()}
      if(y>.65){const q=E.back(K(y,.65,.8)),look=y>.95&&y<1.15?-1:y>=1.15?1:0,blink=(y>1.0&&y<1.06)||(y>1.2&&y<1.26);
        for(const ex of[-.022,.038]){const x=MX+.04*U+ex*U,yy=GY-.86*U;
          if(!blink){g.fillStyle='#24160e';g.beginPath();g.ellipse(x+look*.006*U,yy,.012*U*q,.016*U*q,0,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+look*.006*U-.004*U,yy-.005*U,.004*U*q,0,6.283);g.fill()}
          else{g.strokeStyle=INK;g.lineWidth=1;g.beginPath();g.moveTo(x-.012*U,yy);g.lineTo(x+.012*U,yy);g.stroke()}}
        g.fillStyle=KEV.mustache;g.strokeStyle=INK;g.lineWidth=.8;const mx=MX+.048*U,my=GY-.8*U;g.beginPath();g.moveTo(mx,my-.006*U);g.quadraticCurveTo(mx-.03*U,my-.014*U,mx-.045*U*q,my+.008*U);g.quadraticCurveTo(mx-.02*U,my+.004*U,mx,my+.004*U);g.quadraticCurveTo(mx+.02*U,my+.004*U,mx+.045*U*q,my+.008*U);g.quadraticCurveTo(mx+.03*U,my-.014*U,mx,my-.006*U);g.fill();g.stroke()}
      g.restore();
      if(y<.05&&!parts.boom){parts.boom=1;for(let i=0;i<34;i++){const a=Math.PI+i/33*Math.PI;spray(MX+(Math.random()-.5)*.5*U,GY-.3*U-Math.random()*.7*U,Math.cos(a)*(70+Math.random()*130),Math.sin(a)*(60+Math.random()*120),1.2+Math.random()*2.6)}}}
    else{
      if(!sh&&t>=5.25&&t<8.85)drawShovel(g,lyingShovel,lsB,0,H0*.6);
      const gy=GY-(o.jump||0)*H0;r=kevin(MX,gy,o,sh);
      if(fx.cap&&r){const sl=fx.capSlide||0,hd=r.head,cx=hd[0]-sl*.22*U,cy=hd[1]-.17*r.H+sl*sl*.35*U;g.save();g.translate(cx,cy);g.rotate(-sl*1.2);g.globalAlpha=1-K(sl,.75,1);
        snowHeap(g,[[0,0,.15*U,.07*U,4],[.01*U,-.07*U,.1*U,.065*U,5],[-.005*U,-.13*U,.055*U,.045*U,6]]);g.restore()}
      if(t>=2.5&&t<3.3){const q=E.back(K(t,2.5,2.65));bubble(g,r.head[0]+.3*U,r.head[1]-.32*U,q*(1-K(t,3.15,3.3)),'?','#2f5e8a')}
      if(t>=8.28&&t<8.9){const q=E.back(K(t,8.28,8.4));bubble(g,r.head[0]+.3*U,r.head[1]-.34*U,q*(1-K(t,8.75,8.9)),'!','#c0392b');if(!parts.brr){parts.brr=1;say('Brrr!',r.head[0]-.35*U,r.head[1]-.2*U)}}
      if(fx.brr||fx.shake){const a=fx.shake||1;g.save();g.strokeStyle=INK;g.lineWidth=1.1;g.globalAlpha=.8*a;for(const sg of[-1,1])for(let i=0;i<3;i++){const x0=MX+sg*(.3+i*.03)*U,y0=gy-(.95-i*.12)*U;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(x0+sg*.03*U,y0+.02*U+Math.sin(T*50+i)*1.5,x0,y0+.05*U);g.stroke()}g.restore()}
      if(fx.shake){for(let i=0;i<Math.round(dt*120*fx.shake);i++){const a=Math.random()*6.283;spray(MX+Math.cos(a)*.15*U,GY-(.45+Math.random()*.45)*U,Math.cos(a)*(80+Math.random()*90),-(30+Math.random()*90),.8+Math.random()*1.8)}}
      if(fx.powder&&t<2.42&&Math.random()<.7)spray(MX+(Math.random()-.5)*14,EAVE.y1+4+Math.random()*30,(Math.random()-.5)*10,60,.8+Math.random()*1.2)}
    if(t<5.2)parts.boom=0;if(t<8.2)parts.brr=0;
    if(t>=4.95&&t<5.25){const q=clamp((t-4.95)/.3,0,1),dy=q*q*(GY-1.12*U-EAVE.y0-16),st=1+q*.22;
      g.save();g.translate(MX,EAVE.y0+12+dy);g.rotate(q*.08);g.scale(1/Math.sqrt(st),st);slab(g,EAVE.x1-EAVE.x0-6,34);g.restore();
      if(t-4.95<.06&&Math.random()<.6)spray(lerp(EAVE.x0,EAVE.x1,Math.random()),eaveY(MX)+Math.random()*10,(Math.random()-.5)*30,30+Math.random()*50,.8+Math.random())}
    if(t>=6.55&&!chunks.done){chunks.done=1;for(let i=0;i<8;i++){const a=-Math.PI*(.06+.88*i/7);chunks.push({x:MX+Math.cos(a)*.22*U,y:GY-.55*U+Math.sin(a)*.35*U,vx:Math.cos(a)*(150+Math.random()*90),vy:Math.sin(a)*(170+Math.random()*90),r:(.05+Math.random()*.06)*U,rot:Math.random()*6,t:0})}
      for(let i=0;i<30;i++){const a=Math.random()*6.283;spray(MX,GY-.6*U,Math.cos(a)*(60+Math.random()*120),Math.sin(a)*(60+Math.random()*120)-40,1+Math.random()*2.4)}}
    if(t<6.5){chunks.done=0;chunks.length=0}
    if(t>=8.28&&t<8.33&&!parts.collar){parts.collar=1;for(let i=0;i<10;i++)spray(MX-.08*U,GY-.75*U,-(20+Math.random()*50),-(20+Math.random()*60),1+Math.random()*1.6)}
    if(t<8.2)parts.collar=0}
  // the drift he digs into (drawn over the blade so it digs in), and the pile he throws onto
  {const flat=(y0,f)=>{g.save();g.beginPath();g.rect(y0[0]-60,y0[1]-80,120,80);g.clip();f();
       const bg=g.createLinearGradient(0,y0[1]-6,0,y0[1]);bg.addColorStop(0,'rgba(214,222,236,0)');bg.addColorStop(1,'rgba(214,222,236,.9)');g.globalCompositeOperation='source-atop';g.fillStyle=bg;g.fillRect(y0[0]-y0[2]-4,y0[1]-6,y0[2]*2+8,6.5);g.restore();   // heaps sit flat on the ground, their base melting into the painted snow
     g.fillStyle='rgba(90,115,170,.08)';g.beginPath();g.ellipse(y0[0],y0[1]+.5,y0[2]*1.05,1.6,0,0,6.283);g.fill()};
   const d=S.drift,[dx,dy]=DRIFT;if(d>0.02)flat([dx,dy+2,14+10*d],()=>snowHeap(g,[[dx-7,dy+2,8+6*d,2+4*d,1],[dx+8,dy+2,7+5*d,2+3.5*d,2],[dx,dy+2,10+8*d,3+9*d,3]],.8,.08));
   const q=S.pile,[px,py]=PILE;flat([px,py+2,12+10*q],()=>snowHeap(g,[[px-6,py+2,7+7*q,2+4*q,4],[px+7,py+2,6+6*q,2+3.5*q,5],[px,py+2,8+9*q,3+10*q,6]],.8,.08))}
  if(r&&r.B&&fx.release&&!S.wasRel){const[bx,by]=r.B,T0=.55,tx=PILE[0]-4+Math.random()*8,ty=PILE[1]-4-6*S.pile;
    S.clumps.push({x:bx,y:by,vx:(tx-bx)/T0,vy:(ty-by-.5*500*T0*T0)/T0,t:0,T0,r:4+Math.random()*1.5});S.drift=Math.max(0,S.drift-.08)}
  S.wasRel=!!fx.release;
  for(let i=S.clumps.length-1;i>=0;i--){const c=S.clumps[i];c.t+=dt;c.vy+=500*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
    if(c.t>=c.T0){S.clumps.splice(i,1);S.pile=Math.min(1,S.pile+.05);for(let j=0;j<5;j++)spray(c.x,c.y,(Math.random()-.5)*60,-20-Math.random()*40,.8+Math.random()*1.2);continue}
    snowLump(g,c.x,c.y,c.r*1.2,c.r,c.t*6,.8)}
  // humming
  if(r&&r.B){if(fx.release&&prevB){const vx=(r.B[0]-prevB[0])/Math.max(dt,1e-3),vy=(r.B[1]-prevB[1])/Math.max(dt,1e-3);for(let i=0;i<2;i++)spray(r.B[0]+(Math.random()-.5)*8,r.B[1]+(Math.random()-.5)*6,vx*.5+(Math.random()-.5)*40,vy*.5+(Math.random()-.5)*40,1+Math.random()*2.2)}prevB=r.B}else prevB=null;
  if(fx.notes&&r){for(let i=0;i<2;i++){const q=((T*.7)+i*.5)%1,nx=r.head[0]+.15*U+q*.25*U,ny=r.head[1]-.3*U-q*.3*U+Math.sin(q*9)*3;g.save();g.globalAlpha=Math.sin(q*Math.PI)*.9;g.fillStyle=INK;g.font='600 11px Fredoka, sans-serif';g.fillText(i?'\u266a':'\u266b',nx,ny);g.restore()}}
  for(let i=chunks.length-1;i>=0;i--){const q=chunks[i];q.t+=dt;q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=dt*4;if(q.y>GY-q.r*.4){q.y=GY-q.r*.4;q.vy*=-.15;q.vx*=.3}
    const a=1-K(q.t,.7,1.1);if(a<=0){chunks.splice(i,1);continue}g.save();g.globalAlpha=a;snowLump(g,q.x,q.y,q.r,q.r*.75,q.rot,1);g.restore()}
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;q.vy+=380*dt;q.vx*=Math.pow(.2,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>GY+2){q.y=GY+2;q.vy*=-.2;q.vx*=.4}
    const a=1-q.t/1.1;if(a<=0){parts.splice(i,1);continue}g.fillStyle=`rgba(150,172,210,${a*.45})`;g.beginPath();g.arc(q.x+.6,q.y+.8,q.r,0,6.283);g.fill();g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.fill()}
  for(let i=msgs.length-1;i>=0;i--){const m=msgs[i];m.t+=dt;const a=Math.min(1,m.t*6,(1.3-m.t)*3);if(a<=0){msgs.splice(i,1);continue}const fs=12;g.font=`600 ${fs}px Fredoka, sans-serif`;g.textAlign='center';g.globalAlpha=a;g.lineWidth=fs*.22;g.strokeStyle='#2a1d14';g.fillStyle='#fff';const y=m.Y-m.t*8;g.strokeText(m.text,m.X,y);g.fillText(m.text,m.X,y);g.globalAlpha=1;g.textAlign='left'}
  S.kx=kx;S.ky=ky}
function frame(ctx,toScreen,scale,dt){if(!window.FAMILY)return;g=ctx;KEV=KEV0();
  const o=toScreen(HOME[0]/2752,HOME[1]/1536),o2=toScreen((HOME[0]+100)/2752,HOME[1]/1536);const k=(o2[0]-o[0])/100;XF={o,k};
  if(o[0]<-300||o[0]>innerWidth+300){return}
  FAMILY.use(g);FAMILY.lite&&FAMILY.lite(false);g.save();g.transform(k,0,0,k,o[0]-HOME[0]*k,o[1]-HOME[1]*k);step(Math.min(.05,dt));g.restore()}
function tap(sx,sy){if(!XF.k)return false;const X=(sx-XF.o[0])/XF.k+HOME[0],Y=(sy-XF.o[1])/XF.k+HOME[1];
  if(X>EAVE.x0-40&&X<EAVE.x1+60&&Y>EAVE.y0-30&&Y<HOME[1]+15){startGag();return true}return false}
window.ROOFLIVE={frame,tap,S,startGag,startWalk};
})();
