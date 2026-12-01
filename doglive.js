/* Cali walking Willow, and the squirrel that sends Willow bolting across the square (approved by Hudson Dec 1; from cast/iso/anim-dog.html).
   Drawn live on top of the village videos (leave the old DOGSCENE out of the recording), so tapping them works.
   DOGLIVE.frame(ctx,toScreen,sc,dt); DOGLIVE.tap(sx,sy) returns true when it took the tap.
   Needs family.js (drawDog options, opts.hands/feet) and doglive_lamp.png + doglive_tree.png beside it (the painted lamp and little tree that stand in front of them). */
(function(){
/* Dog-scene kit: squirrel, acorn, helpers (painting px), lifted from dogscene-family.js for the standalone Cali + Willow page. */
const GY=992,U=66,DU=U*1.25;
const POST={x:1557,base:976,arm:843,top:790};
const INK='#3b2a20',LW=1.45;
/* ===== helpers ===== */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const E={lin:t=>t,in:t=>t*t*t,in2:t=>t*t,out:t=>1-Math.pow(1-t,3),io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  el:t=>t===0||t===1?t:Math.pow(2,-8*t)*Math.sin((t*7-.75)*2.09)+1};
function track(keys){return t=>{if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++){const[a,va]=keys[i-1],[b,vb,e]=keys[i];if(t<=b){return lerp(va,vb,(E[e||'io'])((t-a)/(b-a)))}}return keys[keys.length-1][1]}}
function spring(o,target,dt,k=120,d=9){if(o.v===undefined){o.v=target;o.d=0}const a=(target-o.v)*k-o.d*d;o.d+=a*dt;o.v+=o.d*dt;return o.v}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
/* watercolour: flat wash, light-to-shade gradient, a pooled darker rim, then the ink line */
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
function ik(ax,ay,bx,by,l1,l2,sg){const dx=bx-ax,dy=by-ay;const d=clamp(Math.hypot(dx,dy),Math.abs(l1-l2)+.01,l1+l2-.01);
  const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx)+a*sg;return[ax+Math.cos(b)*l1,ay+Math.sin(b)*l1]}
function reach(s,t,len){const dx=t[0]-s[0],dy=t[1]-s[1],d=Math.hypot(dx,dy);if(d<=len)return t;return[s[0]+dx/d*len,s[1]+dy/d*len]}
function limb(c,pts,w0,w1,col,o){const L=[],R=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const w=lerp(w0,w1,i/(pts.length-1))/2;L.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);R.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w])}
  const p=new Path2D();p.moveTo(...L[0]);for(let i=1;i<L.length;i++)p.lineTo(...L[i]);const e=pts[pts.length-1];
  p.arc(e[0],e[1],w1/2,Math.atan2(L[L.length-1][1]-e[1],L[L.length-1][0]-e[0]),Math.atan2(R[R.length-1][1]-e[1],R[R.length-1][0]-e[0]),true);
  for(let i=R.length-1;i>=0;i--)p.lineTo(...R[i]);p.arc(pts[0][0],pts[0][1],w0/2,Math.atan2(R[0][1]-pts[0][1],R[0][0]-pts[0][0]),Math.atan2(L[0][1]-pts[0][1],L[0][0]-pts[0][0]),true);p.closePath();wc(c,p,col,o||{g:[pts[0][0]-6,pts[0][1]-6,pts[0][0]+6,pts[0][1]+16]})}

/* ===== the squirrel ===== */
function drawSquirrel(c,P){if(!P.vis)return;const u=U*.72;c.save();c.translate(P.x,P.y);c.rotate(P.rot||0);c.scale(P.face*(P.s||1),P.s||1);
  const hop=P.hop||0;c.translate(0,-hop*u);const puff=P.puff||1;
  const tail=new Path2D();tail.moveTo(-.05*u,-.05*u);tail.bezierCurveTo(-.3*u,-.05*u,-.32*u,-.42*u,-.12*u,-.4*u);tail.bezierCurveTo(-.02*u,-.38*u,-.06*u,-.26*u,-.12*u,-.28*u);tail.bezierCurveTo(-.18*u,-.2*u,-.1*u,-.1*u,0,-.08*u);tail.closePath();
  c.save();c.translate(-.02*u,-.06*u);c.rotate(P.tailA||0);c.scale(puff,puff);c.translate(.02*u,.06*u);wc(c,tail,'#b0662e',{g:[0,-.4*u,0,0],lw:1.2});c.restore();
  const run=P.run;wc(c,ell(0,-.1*u,.09*u,run?.06*u:.085*u,run?0:-.5),'#b0662e',{g:[0,-.18*u,0,0],lw:1.2});wc(c,ell(.025*u,-.075*u,.04*u,.045*u,-.3),'#f1d9b5',{ink:false});
  const hy=run?-.14*u:-.2*u,hx=run?.09*u:.07*u;const chew=P.chew||0;
  wc(c,circ(hx,hy+chew*.01*u,.05*u),'#b8703a',{g:[hx+.03*u,hy-.03*u,hx,hy+.05*u],lw:1.2});
  wc(c,ell(hx-.02*u,hy-.05*u,.013*u,.022*u,-.2),'#b8703a',{lw:1});
  c.fillStyle='#1a120c';c.beginPath();c.arc(hx+.022*u,hy-.008*u,.009*u,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(hx+.019*u,hy-.012*u,.003*u,0,6.283);c.fill();
  if(P.nut){wc(c,ell(hx+.05*u,hy+.04*u,.022*u,.026*u),'#8a5a2b',{lw:1});wc(c,ell(hx+.05*u,hy+.02*u,.025*u,.012*u),'#5d3a1a',{lw:1})}
  if(!run){c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(hx-.0*u,hy+.05*u);c.lineTo(hx+.04*u,hy+.05*u);c.stroke()}
  c.restore()}
function drawAcorn(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);wc(c,ell(0,.004*U,.012*U,.015*U),'#8a5a2b',{lw:1});wc(c,ell(0,-.006*U,.014*U,.007*U),'#5d3a1a',{lw:1});c.restore()}
function bubble(c,x,y,s,txt,col){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,8.5,10,0,0,6.283);c.fill();c.stroke();
  c.fillStyle=col;c.font='700 14px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,1);c.restore()}

const HOME=[1190,992];                                   // Cali's spot (zones.js home .4324,.6458)
const HC=78,DW=28,LEASH=66;                              // Cali's height, Willow's shoulder height, lead length (painting px)
const ROUTES=[[[1190,992],[1168,982],[1110,950]],[[1190,992],[1330,996],[1410,1000]]];
const OCC=[['lamp',1368,946,54,164],['tree',1250,968,80,132]];   // painted lamp + little tree that stand in front of them

const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
const occ={};for(const o of OCC){const m=new Image();m.src=BASE+'doglive_'+o[0]+'.png';occ[o[0]]=m}
let g=null;
let CALI=null;const rotP=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const loc=(lean,p)=>{const[a,b]=rotP(p[0],-p[1],-lean);return[a,-b]};      // world H-units offset -> body frame (for opts.hands)

/* Willow's collar and head in world px, from her options (matches family.js drawDog) */
function dogPt(x,gy,o,lx,ly){const u=DW;let px=lx*u,py=ly*u;if(o.drop)py+=o.drop*u;if(o.pitch){const q=rotP(px+.38*u,py,o.pitch);px=q[0]-.38*u;py=q[1]}return[x+(o.face<0?-px:px),gy+py]}

/* ---- the gag (seconds) ----
  0 strolling, Cali admiring the tree and humming; Willow sniffing      1.5 a squirrel hops out with an acorn
  2.3 Willow freezes "!"   2.75 crouches, wiggles   3.05 BOLTS: Cali is yanked and towed on her heels "Whoa!"
  3.75 Willow skids to the lamp and rears up barking; Cali sits down hard "Oof!"   4.6 Cali laughs
  5.45 Willow trots back and licks her face   6.6 Cali gets up   7.55 the squirrel drops the acorn: BONK   8.2 Willow "?"   10.3 they walk home */
const LEN=10.3,POSTX=1557;
const dogX=track([[0,1245],[2.3,1338,'lin'],[2.42,1344,'out'],[2.8,1340,'io'],[3.0,1360,'in2'],[3.75,1562,'lin'],[3.9,1560,'out'],[5.45,1560],[5.95,1518,'io'],[10.3,1518]]);
const calX=track([[0,1190],[2.3,1268,'lin'],[2.55,1273,'out'],[3.05,1273],[3.2,1300,'in2'],[3.75,1448,'lin'],[4.2,1470,'out'],[10.3,1470]]);
const S={mode:'idle',t:0,idle:0,auto:6,walk:null,stroll:0,ret:0};
let T=0,last=performance.now(),acc=0,slow=false,parts=[],msgs=[],hearts=[],acorn=null;
function say(text,X,Y){msgs.push({t:0,text,X,Y})}
function spray(x,y,vx,vy,r){parts.push({x,y,vx,vy,r,t:0})}
function startGag(){if(S.mode!=='idle')return false;S.mode='gag';S.t=0;acorn=null;S.said={};return true}
function startWalk(){if(S.mode!=='idle')return false;S.mode='walk';S.walk={route:ROUTES[S.stroll++%2],d:0,back:false,pause:0};return true}
function pathLen(R){let L=0;for(let i=1;i<R.length;i++)L+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);return L}
function pathAt(R,d){d=clamp(d,0,pathLen(R));for(let i=1;i<R.length;i++){const l=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(d<=l){const q=d/l;return[lerp(R[i-1][0],R[i][0],q),lerp(R[i-1][1],R[i][1],q),Math.sign(R[i][0]-R[i-1][0])||1]}d-=l}const e=R[R.length-1];return[e[0],e[1],1]}
function once(key){if(S.said[key])return false;S.said[key]=1;return true}

/* everything about one moment: Cali, Willow, squirrel */
function scene(t){
  const C={x:HOME[0],y:HOME[1],o:{face:1}},D={x:HOME[0]+52,y:HOME[1]+2,o:{face:1}},Q={vis:false,x:1566,y:979,face:-1,run:false,rot:0,hop:0,puff:1,tailA:Math.sin(T*5)*.08,chew:0,nut:false},fx={};
  const POST={x:POSTX,base:976,arm:843};
  if(S.mode==='idle'){C.o={expr:'happy',knock:-.15+Math.sin(T*1.1)*.05,hands:[null,[.2,.42,-1]]};fx.notes=true;
    const sn=(T%6.5)<2.2,q=sn?Math.sin(clamp((T%6.5)/2.2,0,1)*Math.PI):0;D.o={face:1,headRot:.5*q,tongue:sn?0:1,tail:sn?Math.sin(T*9)*.3:undefined};return{C,D,Q,fx}}
  if(S.mode==='walk'){const w=S.walk,dir=w.back?-1:1,p=pathAt(w.route,w.d),pd=pathAt(w.route,w.d+dir*48);const f=p[2]*dir;
    C.x=p[0];C.y=p[1];D.x=pd[0];D.y=pd[1]+2;const moving=w.pause<=0;C.o={walk:moving,face:f,expr:moving?null:'happy',hands:[null,[.2,.42,-1]]};D.o={walk:moving,face:f};
    if(!moving){D.o={face:f,headRot:.4,tongue:0};fx.notes=true}return{C,D,Q,fx}}
  if(S.mode==='ret'){const r=S.ret,RT=7.6,q=clamp(r/RT,0,1);C.x=lerp(1470,HOME[0],q);D.x=lerp(1518,HOME[0]-50,clamp(q*1.05,0,1));
    if(r>RT){D.x=lerp(HOME[0]-50,HOME[0]+52,E.io(clamp((r-RT)/.9,0,1)))}
    const mv=r<RT;C.o={walk:mv,face:mv?-1:1,expr:'happy',hands:[null,[.2,.42,-1]]};D.o={walk:r<RT+.9,face:r<RT?-1:1};return{C,D,Q,fx}}
  // ---- the gag ----
  C.x=calX(t);D.x=dogX(t);
  // Cali
  if(t<2.55){C.o={walk:t<2.4,face:1,expr:'happy',knock:-.2*E.io(K(t,.9,1.4)),hands:[null,[.2,.42,-1]]};fx.notes=t>1.1}
  else if(t<3.05){C.o={face:1,expr:'happy',knock:-.2,hands:[null,[.2,.42,-1]]};fx.notes=true}
  else if(t<3.75){const y=t-3.05,yank=E.out(K(y,0,.12)),back=E.io(K(y,.12,.35));const lean=lerp(lerp(0,.35,yank),-.32,back)+Math.sin(y*40)*.02*back;
    C.o={face:1,expr:'o',lean,feet:back>.5?[[.04,.035],[.16,.035]]:null,hands:[loc(lean,[.26,.55]).concat(-1),loc(lean,[.3,.6]).concat(-1)]};fx.slide=back>.5;
    if(y>.12&&once('whoa'))say('Whoa!',C.x,C.y-HC*1.25)}
  else if(t<4.2){const q=E.in2(K(t,3.75,4.05));C.o={face:1,pose:'fall',drop:q,lean:-.12-.25*q,expr:'shut'};if(t>4.0&&once('oof')){say('Oof!',C.x,C.y-HC*.9);for(let i=0;i<12;i++){const a=Math.PI+i/11*Math.PI;spray(C.x,C.y,Math.cos(a)*60,Math.sin(a)*40,1+Math.random()*1.5)}}}
  else if(t<6.6){C.o={face:1,pose:'sit',expr:t<4.6?'dizzy':'happy',lean:t>=4.6&&t<5.75?Math.abs(Math.sin((t-4.6)*13))*.04-.02:-.03};
    if(t>=4.6&&once('haha'))say('Ha ha!',C.x-10,C.y-HC*.8);if(t>=5.95)C.o.expr='shut'}
  else if(t<7.5){const q=E.io(K(t,6.6,7.5));C.o={face:1,pose:'fall',drop:1-q,lean:-.1*(1-q),expr:'happy'}}
  else{C.o={face:1,expr:t>=8.05&&t<9.3?'o':'happy',hands:[null,[.2,.42,-1]]};if(t>=8.25&&t<9.3)C.o.expr='happy';if(t>=8.3&&once('silly'))say('Silly girl!',C.x-6,C.y-HC*1.25)}
  // Willow
  if(t<2.3){const sn=Math.sin(K(t,.55,1.35)*Math.PI);D.o={walk:true,face:1,headRot:.5*sn,tongue:sn>.3?0:1}}
  else if(t<2.75){D.o={face:1,eye:'wide',tongue:0,tail:-.5,headRot:-.1};fx.bang=true}
  else if(t<3.05){const q=E.io(K(t,2.75,2.9));D.o={face:1,eye:'wide',tongue:0,drop:.08*q,pitch:.06*q+Math.sin((t-2.75)*44)*.03*q,tail:-.4+Math.sin((t-2.75)*44)*.3*q,headRot:.05}}
  else if(t<3.75){D.o={run:true,face:1,eye:'wide',tongue:1,pitch:Math.sin(t*26)*.1,tail:.9};if(Math.random()<.5)spray(D.x-DW*.4,D.y,-40-Math.random()*60,-30-Math.random()*40,.8+Math.random())}
  else if(t<5.1){const q=E.back(K(t,3.75,3.92));D.o={face:1,pitch:-.95*q,eye:'wide',tongue:0,tail:.6+Math.sin(t*26)*.35,headRot:-.25,fp:[[lerp(.4,.62,q),lerp(-.05,-.35,q)],[lerp(.36,.66,q),lerp(-.05,-.22,q)]],noWoof:true};
    [3.95,4.25,4.55,4.82].forEach((b,i)=>{if(t>b&&t<b+.16){FAMILY.DOG.st.bark=.3;D.o.headRot=-.45;if(once('w'+b))say('Woof!',D.x-DW*.4+(i%2?DW*1.3:0),D.y-DW*(2.4+i*.35))}})}
  else if(t<5.45){const q=E.out(K(t,5.1,5.3));D.o={face:1,pitch:-.95*(1-q),tongue:1,tail:.2}}
  else if(t<5.95){D.o={walk:true,face:-1,tongue:1}}
  else if(t<6.6){const q=E.back(K(t,5.95,6.08));D.o={face:-1,pitch:-.45*q,eye:'shut',tongue:1,headRot:.3+Math.sin(t*34)*.1,fp:[[lerp(.4,.6,q),lerp(-.05,-.25,q)],[lerp(.36,.62,q),lerp(-.05,-.2,q)]]};
    if(Math.random()<dt0*5)hearts.push({x:D.x-DW*.6,y:D.y-DW*1.5,t:0})}
  else{D.o={face:-1,drop:.12,pitch:-.35,tongue:1,headRot:.4,fp:[[.42,.1],[.38,.1]]};
    if(t>=8.05&&t<8.2){D.o.eye='shut';D.o.tongue=0}
    if(t>=8.2&&t<9.3){D.o.lookUp=1;D.o.eye='wide';D.o.tongue=0;D.o.tail=.1;fx.q2=true}
    if(t>=9.3){D.o.eye='shut'}}
  // squirrel
  if(t>=1.5){Q.vis=true;const q=K(t,1.5,1.72);Q.x=lerp(1572,1546,E.out(q));Q.hop=Math.sin(K(t,1.5,1.62)*Math.PI)*.12+Math.sin(K(t,1.6,1.72)*Math.PI)*.08;Q.nut=true;Q.chew=t>1.8&&t<2.85?Math.abs(Math.sin(t*22)):0;
    if(t>2.85){Q.chew=0;Q.puff=1+.35*E.back(K(t,2.85,2.95));Q.tailA=0}
    if(t>=3.07){Q.face=1;Q.run=true;Q.x=lerp(1546,POST.x-1,K(t,3.07,3.18));Q.hop=Math.abs(Math.sin(t*40))*.08;Q.nut=false}
    if(t>=3.18){const q3=E.io(K(t,3.18,3.52));Q.rot=-1.57;Q.x=POST.x+5;Q.y=lerp(POST.base-2,POST.arm+6,q3);Q.hop=0;Q.run=true;Q.puff=1.2}
    if(t>=3.52){const q4=E.out(K(t,3.52,3.62));Q.rot=lerp(-1.57,0,q4);Q.run=false;Q.x=lerp(POST.x+5,POST.x+17,q4);Q.y=lerp(POST.arm+6,POST.arm+5,q4);Q.face=-1;Q.puff=1.1;Q.tailA=Math.sin(t*18)*.25;Q.nut=t<7.55;Q.chew=t>3.7&&t<5?Math.abs(Math.sin(t*26)):0}
    if(t>=8.2){Q.tailA=Math.sin(t*20)*.3;Q.chew=t<9?Math.abs(Math.sin(t*26)):0}}
  return{C,D,Q,fx}}


function step(dt){T+=dt;dt0=dt;
  if(FAMILY.DOG.st.bark>0)FAMILY.DOG.st.bark=Math.max(0,FAMILY.DOG.st.bark-dt);
  // timers
  if(S.mode==='idle'){S.idle+=dt;S.auto-=dt;if(S.auto<0){S.auto=22+Math.random()*10;(S.n=(S.n||0)+1)%3===2?startWalk():startGag()}}
  if(S.mode==='gag'){const t0=S.t;S.t+=dt;for(const [bt,id] of [[3.35,'V8'],[3.72,'R5'],[7.5,'S1']])if(t0<bt&&S.t>=bt&&window.VCUE)VCUE(id,'dog');if(S.t>=LEN){S.mode='ret';S.ret=0}}
  if(S.mode==='ret'){S.ret+=dt;if(S.ret>8.5){S.mode='idle'}}
  if(S.mode==='walk'){const w=S.walk,L=pathLen(w.route);if(w.pause>0){w.pause-=dt;if(w.pause<=0)w.back=true}else{w.d+=dt*24*(w.back?-1:1);if(!w.back&&w.d>=L){w.d=L;w.pause=2.2}if(w.back&&w.d<=0){S.mode='idle'}}}
  const t=S.t,P=scene(S.mode==='gag'?t:0),{C,D,Q,fx}=P;
  // grooves her heels leave while she is towed
  if(fx.slide&&Math.random()<.9){spray(C.x+HC*.12,C.y,30+Math.random()*50,-20-Math.random()*40,.8+Math.random()*1.2)}
  // draw back to front: whoever is higher up the square first
  const drawCali=()=>{const r=FAMILY.drawPerson(CALI,C.x,C.y,HC,T,C.o);C.r=r};
  const drawDogNow=()=>{FAMILY.drawDog(D.x,D.y,DW,T,D.o)};
  const sq=()=>drawSquirrel(g,Q);
  if(D.y<C.y){drawDogNow();drawCali()}else{drawCali();drawDogNow()}
  sq();
  // the lead: from her hand to Willow's collar, sagging when slack
  {const h=C.r&&C.r.hand?C.r.hand:[C.x+HC*.2,C.y-HC*.42],cl=dogPt(D.x,D.y,D.o,.54,-.82);const dist=Math.hypot(cl[0]-h[0],cl[1]-h[1]),sag=Math.max(0,LEASH-dist)*.55;
    g.strokeStyle='#b8322e';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(h[0],h[1]);g.quadraticCurveTo((h[0]+cl[0])/2,(h[1]+cl[1])/2+sag,cl[0],cl[1]);g.stroke()}
  // the painted lamp and little tree in front of them go back on top
  for(const o of OCC){const m=occ[o[0]];if(m.complete&&m.naturalWidth)g.drawImage(m,o[1],o[2],o[3],o[4])}
  // bubbles, notes, acorn, hearts
  const head=dogPt(D.x,D.y,D.o,.6,-1.2);
  if(fx.bang){bubble(g,head[0],head[1]-18,.75*E.back(K(t,2.3,2.42)),'!','#c0392b')}
  if(fx.q2){bubble(g,head[0],head[1]-20,.75*E.back(K(t,8.2,8.32)),'?','#2f5e8a')}
  if(fx.notes&&C.r){for(let i=0;i<2;i++){const q=((T*.7)+i*.5)%1,nx=C.r.head[0]+12+q*16,ny=C.r.head[1]-14-q*18+Math.sin(q*9)*2;g.save();g.globalAlpha=Math.sin(q*Math.PI)*.9;g.fillStyle=INK;g.font='600 10px Fredoka, sans-serif';g.fillText(i?'\u266a':'\u266b',nx,ny);g.restore()}}
  if(S.mode==='gag'&&t>=7.55&&t<8.1){const q=K(t,7.55,8.05),sx=POSTX+17+4,sy=843+2;const x=lerp(sx,head[0],q),y=lerp(sy,head[1]-8,q*q);drawAcorn(g,x,y,q*9)}
  if(S.mode==='gag'&&t>=8.05&&once('bonk')){say('Bonk!',head[0]+6,head[1]-14);for(let i=0;i<6;i++)spray(head[0],head[1]-8,(Math.random()-.5)*60,-30-Math.random()*40,.8)}
  if(S.mode==='gag'&&t>=8.05&&t<9.6){const q=K(t,8.05,8.4);drawAcorn(g,lerp(head[0],head[0]-14,q),lerp(head[1]-8,D.y-1,E.in2(q)),q*6)}
  for(let i=hearts.length-1;i>=0;i--){const h=hearts[i];h.t+=dt;if(h.t>1.1){hearts.splice(i,1);continue}const x=h.x+Math.sin(h.t*6)*3,y=h.y-h.t*22,s=4*(1-h.t*.5);g.save();g.globalAlpha=1-h.t/1.1;g.fillStyle='#e0566b';g.strokeStyle=INK;g.lineWidth=.6;g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.4,y-s*.1,x-s*.6,y-s*1.2,x,y-s*.4);g.bezierCurveTo(x+s*.6,y-s*1.2,x+s*1.4,y-s*.1,x,y+s*.9);g.fill();g.stroke();g.restore()}
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;q.vy+=300*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>C.y+3){q.y=C.y+3;q.vy*=-.2;q.vx*=.4}
    const a=1-q.t/.9;if(a<=0){parts.splice(i,1);continue}g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.fill()}
  for(let i=msgs.length-1;i>=0;i--){const m=msgs[i];m.t+=dt;const a=Math.min(1,m.t*6,(1.3-m.t)*3);if(a<=0){msgs.splice(i,1);continue}const fs=10;g.font=`600 ${fs}px Fredoka, sans-serif`;g.textAlign='center';g.globalAlpha=a;g.lineWidth=fs*.22;g.strokeStyle='#2a1d14';g.fillStyle='#fff';const y=m.Y-m.t*8;g.strokeText(m.text,m.X,y);g.fillText(m.text,m.X,y);g.globalAlpha=1;g.textAlign='left'}
  S.C=C;S.D=D}
let XF={o:[0,0],k:0};
function frame(ctx,toScreen,scale,dt){if(!window.FAMILY)return;g=ctx;CALI=FAMILY.byId.cali;
  const o=toScreen(HOME[0]/2752,HOME[1]/1536),o2=toScreen((HOME[0]+100)/2752,HOME[1]/1536);const k=(o2[0]-o[0])/100;XF={o,k};
  if(o[0]<-700||o[0]>innerWidth+300)return;
  FAMILY.use(g);FAMILY.lite&&FAMILY.lite(false);g.save();g.transform(k,0,0,k,o[0]-HOME[0]*k,o[1]-HOME[1]*k);step(Math.min(.05,dt));g.restore()}
function tap(sx,sy){if(!XF.k)return false;const X=(sx-XF.o[0])/XF.k+HOME[0],Y=(sy-XF.o[1])/XF.k+HOME[1];
  const near=(p,rad)=>p&&Math.hypot(X-p.x,Y-(p.y-rad*.6))<rad;
  if(near(S.C,HC*.7)||near(S.D,DW*1.5)||(Math.abs(X-POSTX-8)<30&&Y>820&&Y<1000)){startGag();return true}return false}
window.DOGLIVE={frame,tap,S,startGag,startWalk};
})();
