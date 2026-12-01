/* The labradoodle and the squirrel: town square gag for the village (painting px of the village/day painting, 2752x1536).
   Built and approved as a standalone preview (anim2.html); this is the same animation wrapped for the village. */
(function(){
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
  if(o.g){const[x0,y0,x1,y1]=o.g;const gr=c.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,248,235,.35)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,o.dark||'rgba(40,30,70,.3)');c.fillStyle=gr;c.fill(p)} /* fill the path, not a giant rect under the clip: same pixels, ~4x cheaper */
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

/* ===== the knitted hat (drawn wherever it is: her head, mid-air, the dog) ===== */
const OWN={coat:'#b23b2c',trim:'#f3eadb',trou:'#3b4660',boot:'#6b4428',mitt:'#3f7a4f',skin:'#f3cfb3',hair:'#7a4a2a',hat:'#efe4cf',pom:'#c0392b',scarf:'#3f7a4f'};
function drawHat(c,x,y,a,pom){const u=U;c.save();c.translate(x,y);c.rotate(a);
  const dome=new Path2D();dome.moveTo(-.1*u,0);dome.bezierCurveTo(-.11*u,-.15*u,.11*u,-.15*u,.1*u,0);dome.closePath();wc(c,dome,OWN.hat,{g:[.1*u,-.12*u,-.1*u,0]});
  c.strokeStyle=shade(OWN.hat,-.25);c.lineWidth=.9;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*.025*u,-.02*u);c.quadraticCurveTo(i*.028*u,-.07*u,i*.016*u,-.105*u);c.stroke()}
  const brim=new Path2D();brim.roundRect(-.108*u,-.03*u,.216*u,.045*u,.02*u);wc(c,brim,shade(OWN.hat,-.05),{g:[0,-.03*u,0,.015*u]});
  c.strokeStyle='#b8352a';c.lineWidth=1.6;c.beginPath();c.moveTo(-.095*u,-.008*u);c.lineTo(.095*u,-.008*u);c.stroke();
  const px=(pom?pom[0]:0)*u,py=-.125*u+(pom?pom[1]:0)*u;c.strokeStyle=INK;c.lineWidth=1.1;c.beginPath();c.moveTo(0,-.11*u);c.lineTo(px,py);c.stroke();
  wc(c,curly(px,py,.03*u,.03*u,0,9,.0035*u),OWN.pom,{g:[px+6,py-6,px-6,py+6],lw:1.2});c.restore()}

/* ===== the owner (faces right) ===== */
const scarf=Array.from({length:5},()=>({x:0,y:0,px:0,py:0}));let scarfInit=false;
function drawOwner(c,P){
  const u=U,x=P.x,lean=P.lean,sq=P.sq||1,dir=[Math.sin(lean),-Math.cos(lean)],per=[Math.cos(lean),Math.sin(lean)];
  const hip=[x+P.hipX*u,GY-P.hipH*u];
  const T=(lx,ly)=>[hip[0]+per[0]*lx*u+dir[0]*ly*u*sq,hip[1]+per[1]*lx*u+dir[1]*ly*u*sq];
  const fF=[x+P.fF[0]*u,GY-P.fF[1]*u],fB=[x+P.fB[0]*u,GY-P.fB[1]*u];
  const hipF=T(.03,0),hipB=T(-.03,0);
  const kF=ik(...hipF,...fF,.235*u,.235*u,-1),kB=ik(...hipB,...fB,.235*u,.235*u,-1);
  const shF=T(.045,.26),shB=T(-.05,.26),AR=.31*u;
  // arms: hands go to targets but never further than the arm can reach
  const tF=P.handF||[x+.26*u,GY-.47*u];const hF=reach(shF,tF,AR*.98);const eF=ik(...shF,...hF,.16*u,.16*u,1);
  let hB,eB;if(P.handB){hB=reach(shB,P.handB,AR*.98);eB=ik(...shB,...hB,.16*u,.16*u,1)}
  else{const aB=lean+P.armB;eB=[shB[0]+Math.sin(aB)*.16*u,shB[1]+Math.cos(aB)*.16*u];const a2=aB+P.elB;hB=[eB[0]+Math.sin(a2)*.15*u,eB[1]+Math.cos(a2)*.15*u]}
  const boot=(f,k,col)=>{const a=Math.atan2(f[1]-k[1],f[0]-k[0])-1.5708;const ca=Math.cos(a),sa=Math.sin(a);const Q=(px,py)=>[f[0]+px*ca-py*sa,f[1]+px*sa+py*ca];
    const p=new Path2D();const pts=[[-.042,-.06],[.045,-.06],[.05,-.02],[.1,-.008],[.108,.02],[-.048,.022]].map(([a1,b1])=>Q(a1*u,b1*u));p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);p.closePath();wc(c,p,col,{g:[f[0],f[1]-.06*u,f[0],f[1]+.03*u]});
    const cuff=new Path2D();const cp=[[-.05,-.075],[.052,-.075],[.052,-.05],[-.05,-.05]].map(([a1,b1])=>Q(a1*u,b1*u));cuff.moveTo(...cp[0]);cp.slice(1).forEach(q=>cuff.lineTo(...q));cuff.closePath();wc(c,cuff,OWN.trim,{lw:1})};
  const mitt=(h,col)=>wc(c,curly(h[0],h[1],.04*u,.038*u,0,7,.003*u),col,{g:[h[0]+4,h[1]-4,h[0]-4,h[1]+4],lw:1.2});
  // far arm, far leg (in shade)
  limb(c,[shB,eB,hB],.075*u,.065*u,shade(OWN.coat,-.28));mitt(hB,shade(OWN.mitt,-.22));
  if(P.hatIn==='B')drawHat(c,hB[0],hB[1]-.03*u,P.hatInRot||0);
  limb(c,[hipB,kB,fB],.09*u,.075*u,shade(OWN.trou,-.25));boot(fB,kB,shade(OWN.boot,-.2));
  limb(c,[hipF,kF,fF],.095*u,.078*u,OWN.trou);boot(fF,kF,OWN.boot);
  // coat: A-line, fur hem, swinging with momentum
  const sw=P.swing||0;const cp=new Path2D();
  const A=T(-.06,.31),B=T(-.105,.2),C=T(-.12+sw,-.15),D=T(.13+sw,-.15),Ee=T(.1,.2),F=T(.06,.31);
  cp.moveTo(...A);cp.quadraticCurveTo(...T(-.11,.3),...B);cp.quadraticCurveTo(...T(-.12+sw*.4,0),...C);cp.quadraticCurveTo(...T(0+sw,-.18),...D);cp.quadraticCurveTo(...T(.12+sw*.4,0),...Ee);cp.quadraticCurveTo(...T(.1,.3),...F);cp.closePath();
  const ga=T(.12,.25),gb=T(-.12,-.12);wc(c,cp,OWN.coat,{g:[ga[0],ga[1],gb[0],gb[1]]});
  const hem=new Path2D();const h1=T(-.125+sw,-.13),h2=T(.135+sw,-.13);hem.moveTo(...C);hem.quadraticCurveTo(...T(0+sw,-.18),...D);hem.lineTo(...h2);hem.quadraticCurveTo(...T(0+sw,-.13),...h1);hem.closePath();wc(c,hem,OWN.trim,{lw:1.1});
  c.strokeStyle=shade(OWN.coat,-.45);c.lineWidth=1.1;c.beginPath();c.moveTo(...T(.06,.29));c.quadraticCurveTo(...T(.075,.05),...T(.1+sw*.6,-.135));c.stroke();
  for(const by of[.2,.1,0]){const b=T(.045,by);c.fillStyle='#e9c46a';c.strokeStyle=INK;c.lineWidth=.9;c.beginPath();c.arc(b[0],b[1],.011*u,0,6.283);c.fill();c.stroke()}
  // head
  const neck=T(0,.3);const hc=[neck[0]+dir[0]*.11*u,neck[1]+dir[1]*.11*u];const ha=lean*.7+(P.tilt||0);const hr=.1*u;
  const H=(lx,ly)=>{const[a,b]=rot(lx*u,ly*u,ha);return[hc[0]+a,hc[1]+b]};
  // hair: a brown bob framing the back of the face, with a fringe
  const hb=new Path2D();hb.moveTo(...H(.02,-.085));hb.bezierCurveTo(...H(-.1,-.12),...H(-.15,-.02),...H(-.12,.085));hb.quadraticCurveTo(...H(-.07,.11),...H(-.02,.08));hb.quadraticCurveTo(...H(-.035,.02),...H(.0,-.02));hb.closePath();
  const head=circ(hc[0],hc[1],hr);wc(c,head,OWN.skin,{g:[hc[0]+hr,hc[1]-hr,hc[0]-hr,hc[1]+hr],dark:'rgba(160,80,60,.25)'});
  wc(c,hb,OWN.hair,{g:[hc[0],hc[1]-hr,hc[0],hc[1]+hr],lw:1.2});
  c.strokeStyle=shade(OWN.hair,-.35);c.lineWidth=.8;for(const k of[-.06,-.09]){c.beginPath();c.moveTo(...H(k+.04,-.06));c.quadraticCurveTo(...H(k-.03,.0),...H(k,.07));c.stroke()}
  {const fr=new Path2D();fr.moveTo(...H(-.01,-.09));fr.bezierCurveTo(...H(.04,-.115),...H(.09,-.08),...H(.095,-.045));fr.quadraticCurveTo(...H(.06,-.055),...H(.045,-.04));fr.quadraticCurveTo(...H(.02,-.05),...H(.0,-.03));fr.closePath();wc(c,fr,OWN.hair,{lw:1.1})}
  c.fillStyle='rgba(225,110,100,.4)';c.beginPath();c.ellipse(...H(.038,.035),.022*u,.016*u,ha,0,6.283);c.fill();
  const eye=(ex,ey)=>{const[a,b]=H(ex,ey);c.strokeStyle=INK;c.fillStyle='#24160e';
    if(P.eyes==='happy'){c.lineWidth=1.3;c.beginPath();c.arc(a,b+.007*u,.012*u,ha+3.5,ha+5.9);c.stroke()}
    else if(P.eyes==='shut'){c.lineWidth=1.3;c.beginPath();c.moveTo(a-.012*u,b+.003*u);c.quadraticCurveTo(a,b+.011*u,a+.012*u,b+.003*u);c.stroke()}
    else if(P.eyes==='wide'){c.fillStyle='#fff';c.lineWidth=1;c.beginPath();c.ellipse(a,b,.015*u,.018*u,ha,0,6.283);c.fill();c.stroke();c.fillStyle='#24160e';c.beginPath();c.arc(a+.004*u,b+.001*u,.0075*u,0,6.283);c.fill()}
    else{c.beginPath();c.ellipse(a,b,.0095*u,.013*u,ha,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(a+.003*u,b-.005*u,.0035*u,0,6.283);c.fill()}};
  eye(.022,-.008);eye(.066,-.012);
  if(P.eyes==='wide'||P.brows){c.strokeStyle=INK;c.lineWidth=1.1;for(const ex of[.022,.066]){c.beginPath();c.moveTo(...H(ex-.014,-.04));c.quadraticCurveTo(...H(ex,-.05),...H(ex+.014,-.042));c.stroke()}}
  const nose=H(.094,.012);c.fillStyle=shade(OWN.skin,-.08);c.strokeStyle=INK;c.lineWidth=1.1;c.beginPath();c.arc(nose[0],nose[1],.012*u,ha-1.3,ha+2.1);c.fill();c.stroke();
  const m=H(.058,.052);c.strokeStyle=INK;c.lineWidth=1.2;c.fillStyle='#7d2b2b';c.beginPath();
  if(P.mouth==='o'){c.ellipse(m[0],m[1]+.004*u,.012*u,.017*u,ha,0,6.283);c.fill();c.stroke()}
  else if(P.mouth==='grin'){c.moveTo(...H(.03,.042));c.quadraticCurveTo(...H(.06,.092),...H(.085,.037));c.closePath();c.fill();c.stroke()}
  else if(P.mouth==='ooh'){c.ellipse(m[0],m[1],.008*u,.01*u,ha,0,6.283);c.fill();c.stroke()}
  else{c.moveTo(...H(.038,.047));c.quadraticCurveTo(...H(.058,.067),...H(.078,.045));c.stroke()}
  const hatAnchor=H(0,-.075);
  if(P.hatOn)drawHat(c,hatAnchor[0],hatAnchor[1]-(P.hatLift||0)*u,ha+(P.hatRot||0),P.pom);
  // scarf: wrapped band and a trailing tail (verlet, pinned at the neck)
  const tail=new Path2D();tail.moveTo(scarf[0].x-.018*u,scarf[0].y);for(let i=1;i<scarf.length;i++)tail.lineTo(scarf[i].x-.016*u,scarf[i].y);
  for(let i=scarf.length-1;i>=0;i--)tail.lineTo(scarf[i].x+.016*u,scarf[i].y+.003*u);tail.closePath();wc(c,tail,shade(OWN.scarf,-.08),{lw:1.2});
  c.strokeStyle='rgba(255,240,220,.85)';c.lineWidth=1.4;for(let i=2;i<scarf.length;i+=2){c.beginPath();c.moveTo(scarf[i].x-.014*u,scarf[i].y);c.lineTo(scarf[i].x+.014*u,scarf[i].y+.002*u);c.stroke()}
  const sb=T(0,.3);wc(c,ell(sb[0],sb[1],.072*u,.03*u,lean),OWN.scarf,{g:[sb[0],sb[1]-6,sb[0],sb[1]+6],lw:1.2});
  // near arm on top, holding the leash
  limb(c,[shF,eF,hF],.08*u,.068*u,OWN.coat,{g:[shF[0]+6,shF[1]-6,shF[0]-6,shF[1]+14]});
  const cuff=reach(eF,hF,.11*u);wc(c,ell(cuff[0],cuff[1],.03*u,.022*u,Math.atan2(hF[1]-eF[1],hF[0]-eF[0])+1.57),OWN.trim,{lw:1});
  return{handF:hF,handB:hB,neck:T(0,.29),heelF:fF,heelB:fB,hip,head:hc,hatAnchor,ha,shF}}

/* ===== the labradoodle (rig with body pitch so she can rear up, crouch, sit) ===== */
const DOG={w:'#f8f6f1',b:'#2a292f',shade:'rgba(70,90,140,.34)'};
function drawDog(c,P){
  const u=DU,f=P.face;c.save();c.translate(P.x,GY);c.scale(f,1);
  const pitch=P.pitch,sx=P.sx,sy=P.sy;const B=[P.bx*u,-P.bh*u];
  const W=(lx,ly)=>{const[a,b]=rot(lx*u*sx,ly*u*sy,pitch);return[B[0]+a,B[1]+b]};
  const sh=W(.115,.035),hp=W(-.12,.035);
  const L1=.12*u,L2=.12*u;
  const paw=(i)=>{const p=P.paws[i];return[p[0]*u,-p[1]*u]}; // local targets: 0 far-back,1 far-front,2 near-back,3 near-front
  const leg=(root,tg,col,front)=>{const kn=ik(...root,...tg,L1,L2,front?1:-1);limb(c,[root,kn,tg],.085*u,.066*u,col,{g:[root[0],root[1]-6,root[0],tg[1]],dark:DOG.shade});
    c.strokeStyle='rgba(90,105,140,.55)';c.lineWidth=.9;for(const q of[[root,kn,.55],[kn,tg,.5]]){const m=[lerp(q[0][0],q[1][0],q[2]),lerp(q[0][1],q[1][1],q[2])];c.beginPath();c.arc(m[0],m[1],.012*u,.6,3.4);c.stroke()}
    wc(c,curly(tg[0]+.012*u,tg[1]-.012*u,.036*u,.021*u,0,7,.0025*u),col,{lw:1.2})};
  // far legs
  leg(hp,paw(0),'#d9dbe2',false);leg(sh,paw(1),'#d9dbe2',true);
  // tail plume on a spring
  const tb=W(-.2,-.02);c.save();c.translate(...tb);c.rotate(pitch-.8+P.tail);
  for(let k=0;k<3;k++)wc(c,curly(-k*.012*u,-k*.04*u,.037*u,.031*u,0,8,.0035*u),DOG.w,{g:[8,-k*12-8,-8,-k*12+8],dark:DOG.shade,lw:1.3});c.restore();
  // body
  c.save();c.translate(...B);c.rotate(pitch);c.scale(sx,sy);
  const body=curly(0,0,.205*u,.1*u,0,18,.005*u);wc(c,body,DOG.w,{g:[0,-.1*u,0,.1*u],dark:DOG.shade,lw:1.5/((sx+sy)/2)});
  c.save();c.clip(body);c.fillStyle=DOG.b;c.fill(curly(-.06*u,-.065*u,.09*u,.05*u,.1,11,.004*u));
  c.strokeStyle='rgba(90,105,140,.5)';c.lineWidth=.9;for(const[a,b]of[[.05,.02],[.1,-.03],[-.12,.04],[0,.05],[.14,.03],[-.05,.0]]){c.beginPath();c.arc(a*u,b*u,.014*u,.5,3.6);c.stroke()}c.restore();
  c.restore();
  // near legs
  leg(hp,paw(2),DOG.w,false);leg(sh,paw(3),DOG.w,true);
  // head
  const nk=W(.17,-.06);const ha=pitch*.55+P.headRot;const[ox,oy]=rot(.045*u,-.07*u,ha);const hc=[nk[0]+ox,nk[1]+oy+P.headY*u];
  c.save();c.translate(...hc);c.rotate(ha);
  wc(c,curly(-.035*u,.015*u,.03*u,.065*u,.25+P.ear*.5,10,.003*u),'#1f1e24',{lw:1.2});
  wc(c,curly(-.012*u,-.055*u,.06*u,.04*u,-.15,10,.0045*u),DOG.w,{g:[0,-.1*u,0,-.02*u],dark:DOG.shade,lw:1.3});
  const head=curly(0,0,.078*u,.072*u,0,12,.0045*u);wc(c,head,DOG.w,{g:[.05*u,-.07*u,-.05*u,.07*u],dark:DOG.shade,lw:1.4});
  const jaw=P.bark||0;
  c.save();c.translate(.06*u,.04*u);c.rotate(jaw*.45);const lj=curly(.02*u,.0,.04*u,.022*u,0,8,.003*u);wc(c,lj,shade('#f8f6f1',-.06),{lw:1.2});c.restore();
  if(P.tongue>0){const tl=P.tongue;const tp=new Path2D();c.save();c.translate(.07*u,.045*u);c.rotate(jaw*.45);tp.moveTo(0,0);tp.quadraticCurveTo(-.006*u,(.02+.035*tl)*u,.014*u,(.025+.035*tl)*u);tp.quadraticCurveTo(.03*u,(.02+.025*tl)*u,.024*u,0);tp.closePath();wc(c,tp,'#e7798b',{lw:1.1});c.restore()}
  const muz=curly(.072*u,.024*u,.052*u,.04*u,0,10,.004*u);wc(c,muz,DOG.w,{g:[.08*u,-.01*u,.08*u,.06*u],dark:DOG.shade,lw:1.3});
  c.fillStyle=DOG.b;c.fill(curly(.022*u,-.022*u,.032*u,.029*u,0,8,.0028*u));
  if(!P.hatOn){if(P.blink||P.eye==='shut'){c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(.024*u,-.018*u,.01*u,3.5,5.9);c.stroke()}
    else{const wide=P.eye==='wide';c.fillStyle='#fff';c.beginPath();c.arc(.024*u,-.024*u,wide?.014*u:.011*u,0,6.283);c.fill();c.fillStyle='#160f0a';c.beginPath();c.arc(.027*u+(P.look||0)*.004*u,-.024*u-(P.lookUp||0)*.004*u,wide?.008*u:.0075*u,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(.024*u,-.028*u,.0028*u,0,6.283);c.fill()}}
  wc(c,ell(.121*u,.004*u,.019*u,.014*u),'#1d1c22',{lw:1});c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(.116*u,.0,.004*u,0,6.283);c.fill();
  c.save();c.translate(-.035*u,-.045*u);c.rotate(.3+P.ear);const earP=curly(0,.06*u,.032*u,.072*u,0,12,.0035*u);wc(c,earP,DOG.b,{lw:1.3});c.restore();
  c.restore();
  // red scarf collar
  const cl=W(.15,-.04);const col=new Path2D();col.ellipse(cl[0],cl[1],.028*u,.05*u,pitch-.45,0,6.283);wc(c,col,'#b8322e',{lw:1.3});
  const knot=W(.13,.01);const kp=new Path2D();kp.moveTo(...knot);kp.lineTo(knot[0]-.03*u,knot[1]+.05*u);kp.lineTo(knot[0]-.005*u,knot[1]+.045*u);kp.closePath();wc(c,kp,'#a62b28',{lw:1.1});
  c.restore();
  const Wd=p=>[P.x+p[0]*f,GY+p[1]];
  return{collar:Wd(cl),head:Wd(hc),ha:ha*f,muzzle:Wd([hc[0]+rot(.12*u,0,ha)[0],hc[1]+rot(.12*u,0,ha)[1]])}}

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

/* ===== the gag, beat by beat ===== */
const LEN=10.63,LEASH=72;
/* the beats were timed on a shorter drag; these warps stretch the tow while keeping every pose */
const Wo=t=>t<2.05?t*2.3/2.05:t<2.87?2.3+(t-2.05)*.84/.82:t<3.19?3.14+(t-2.87)*.34/.32:t<4.25?3.48+(t-3.19)*.34/1.06:t<4.38?3.82+(t-4.25):t-.43;
const Wd=t=>t<2.05?t*2.3/2.05:t<2.8?t+.25:t<3.75?3.05+(t-2.8)*.42/.95:t<4.38?3.47+(t-3.75)*.48/.63:t-.43;
const dogX=track([[0,1245],[2.05,1338,'lin'],[2.17,1344,'out'],[2.5,1344],[2.8,1338,'io'],[3.0,1360,'in2'],[3.75,1534,'lin'],[3.9,1531,'out'],[5.53,1531],[5.78,1528,'io'],[5.88,1528],[6.28,1516,'io'],[7.03,1516],[7.28,1536,'out'],[8.48,1536],[8.55,1538,'out'],[10.63,1538]]);
const ownX=track([[0,1190],[2.2,1268,'lin'],[2.55,1273,'out'],[2.87,1273],[3.02,1292,'in2'],[3.19,1325,'lin'],[3.75,1468,'lin'],[4.38,1492,'out'],[7.13,1492],[7.93,1500,'io'],[10.63,1500]]);
function pose(tO,tD,tR){let t=tO;
  const o={x:ownX(tR),lean:.03,hipX:0,hipH:.46,fF:[.06,0],fB:[-.06,0],handF:null,handB:null,armB:.15,elB:-.25,tilt:0,eyes:'open',mouth:'smile',sq:1,hatOn:true,hatLift:0,hatRot:0};
  const d={x:dogX(tR),face:1,pitch:0,bx:0,bh:.27,sx:1,sy:1,paws:null,headRot:0,headY:0,ear:0,tail:0,tongue:0,blink:(t%3.1)<.09,eye:'open',bark:0,hatOn:false,look:0,lookUp:0};
  const sqr={vis:false,x:1566,y:POST.base+3,face:-1,run:false,rot:0,hop:0,puff:1,tailA:Math.sin(t*5)*.08,chew:0,nut:false};
  const fx={};
  const walk=(ph,amt)=>{o.fF=[.075*Math.sin(ph)*amt,Math.max(0,Math.cos(ph))*.035*amt];o.fB=[-.075*Math.sin(ph)*amt,Math.max(0,-Math.cos(ph))*.035*amt];o.hipH=.46-Math.abs(Math.sin(ph))*.015*amt+ .006*amt;o.armB=.15+Math.sin(ph)*.3*amt;o.lean=.04*amt+.03};
  /* -- owner -- */
  if(t<3.14){const amt=t<2.45?1:1-E.out(K(t,2.45,2.85));walk(t*5.8,amt);
    // she is admiring the tree and humming, completely unaware
    const look=E.io(K(t,.9,1.4));o.tilt=-.32*look+Math.sin(t*3)*.03*look;o.mouth=look>.5?'ooh':'smile';if(t>1.4&&t<2.9&&((t*1.3)%1)<.15)o.eyes='shut';
    o.handF=[o.x+.25*U,GY-.46*U+Math.sin(t*5.8*2)*.01*U];fx.notes=t>1.1&&t<2.9}
  if(t>=3.14&&t<3.95){
    const y=t-3.14;o.eyes='wide';o.mouth='o';o.tilt=.1;
    if(y<.06){o.lean=.03+E.out(y/.06)*.2;}
    else if(y<.24){const k=E.out(K(y,.06,.18));o.lean=lerp(.23,.95,k);o.hipH=.46+.06*k;o.fF=[lerp(.06,-.12,k),.05*k];o.fB=[lerp(-.06,-.3,k),.14*k];o.armB=lerp(.15,-1.6,k);o.elB=-.2;o.hatLift=.05*k;o.hatRot=-.35*k}
    else if(y<.34){const k=E.io(K(y,.24,.34));o.lean=lerp(.95,-.62,k);o.hipH=lerp(.52,.35,k);o.fF=[lerp(-.12,.24,k),lerp(.05,0,k)];o.fB=[lerp(-.3,.09,k),lerp(.14,0,k)];o.armB=lerp(-1.6,-2.6,k);o.elB=-.2;o.hatLift=.05*(1-k);o.hatRot=-.35*(1-k)}
    else if(y<.68){const s=tR-3.19;o.lean=-.62+Math.sin(s*42)*.035;o.hipH=.35+Math.sin(s*42)*.008;o.fF=[.24,0];o.fB=[.09,0];o.armB=-2.6-s*17;o.elB=-.15;o.tilt=.15;fx.slide=true;
      const hop=Math.sin(K(tR,3.52,3.7)*Math.PI);if(hop>0){o.fF[1]+=.07*hop;o.fB[1]+=.06*hop;o.hipH+=.07*hop;o.lean-=.12*hop;fx.slide=hop<.2}}
    else{const k=E.in(K(y,.68,.81));o.lean=lerp(-.62,-1.0,k);o.hipH=lerp(.35,.075,k);o.fF=[lerp(.24,.37,k),.13*k];o.fB=[lerp(.09,.3,k),.07*k];o.armB=-2.6-(tR-3.19)*17;o.elB=-.3;fx.slide=y<.79;if(y>=.81){o.hipH=.075}}
    if(y>=.81){o.hipH=.075;o.lean=-1;o.fF=[.37,.13];o.fB=[.3,.07]}}
  if(t>=3.95&&t<6.6){const y=t-3.95;o.hatOn=false;
    const bounce=y<.35?Math.sin(y/.35*Math.PI)*(1-y/.35):0;o.sq=1-(y<.12?.14*(1-y/.12):0)+bounce*.05;
    o.hipH=.075;o.lean=lerp(-1,-.3,E.back(K(y,0,.3)));o.fF=[.37,lerp(.13,.035,E.out(K(y,0,.18)))];o.fB=[.3,lerp(.07,.01,E.out(K(y,0,.18)))];
    o.armB=lerp(-1.3,-.7,K(y,0,.3));o.elB=.25;o.eyes=y<.55?'wide':(y<.62?'shut':'open');o.mouth=y<.6?'o':'smile';o.tilt=.05;
    if(y<.1)fx.shake=1-y/.1;
    if(t>=4.6&&t<5.75){const k=t-4.6;o.eyes='happy';o.mouth='grin';o.lean=-.36+Math.abs(Math.sin(k*13))*.05;o.tilt=-.12+Math.sin(k*13)*.04;o.armB=-.75;o.elB=.35;fx.laugh=k<1}
    if(t>=5.75&&t<6.3){const k1=E.io(K(t,5.75,5.92)),k2=E.io(K(t,6.0,6.25));o.eyes='happy';o.mouth='grin';o.lean=-.3;
      const dh=prevDogHead||[1508,GY-.4*U];const tgt=[lerp(dh[0],prevHatAnchor?prevHatAnchor[0]:o.x-.1*U,k2),lerp(dh[1]-.06*U,prevHatAnchor?prevHatAnchor[1]:GY-.5*U,k2)];
      o.handB=[lerp(o.x+.05*U,tgt[0],k1),lerp(GY-.18*U,tgt[1],k1)];fx.hatIn=t<6.22}
    if(t>=5.95&&t<6.6){o.eyes='shut';o.mouth='grin';o.lean=-.42+Math.sin(t*30)*.03;o.tilt=-.2}
    if(t>=6.22)o.hatOn=true,o.hatRot=t<7.55?.38:0}
  if(t>=6.6&&t<7.5){const k=K(t,6.6,7.5);const e=E.io(k);o.hatOn=true;o.hatRot=.38;o.lean=lerp(-.3,.05,e)+Math.sin(k*Math.PI)*.5;o.hipH=lerp(.075,.46,E.io(K(k,.15,1)));
    o.fF=[lerp(.37,.06,E.io(K(k,0,.5))),Math.sin(K(k,0,.5)*Math.PI)*.04];o.fB=[lerp(.3,-.06,E.io(K(k,.1,.65))),0];o.eyes='happy';o.mouth='smile';o.armB=lerp(-.7,.6,k);o.elB=.2;o.sq=1+Math.sin(k*Math.PI)*.03}
  if(t>=7.5){o.hatOn=true;o.lean=.02+Math.sin(t*2.2)*.012;o.hipH=.46+Math.sin(t*2.2)*.004;o.fF=[.06,0];o.fB=[-.06,0];o.mouth='smile';
    if(t<7.55)o.hatRot=.38;
    if(t>=7.5&&t<7.95){const k=K(t,7.5,7.95);o.hatRot=.38*(1-E.out(K(t,7.5,7.7)));o.handB=t<7.7?[o.x+.0*U,GY-.98*U]:[o.x-.13*U,GY-.47*U+Math.sin(t*34)*.03*U];o.eyes='happy'}
    if(t>=7.95&&t<8.15){o.eyes='open'}
    if(t>=8.15){o.eyes=t<8.25?'wide':'happy';o.mouth=t<8.25?'o':'grin';o.handB=[o.x+.11*U,GY-.8*U];o.tilt=t>8.25?-.1+Math.sin(t*14)*.03:0;o.lean=.06+(t>8.25?Math.abs(Math.sin(t*14))*.03:0)}
    if(t>=9.1){o.handB=null;o.armB=.15;o.eyes='happy';o.mouth='smile';o.tilt=.05}}
  // the leash hand: rests forward, but snaps toward the dog whenever the lead is tight
  if(!o.handF)o.handF=[o.x+.26*U,GY-(o.hipH+.02)*U];
  /* -- dog -- */
  t=tD;
  const D=d;const stand=()=>[[-.11,0],[.12,0],[-.13,0],[.14,0]];D.paws=stand();
  if(t<2.3){const ph=t*10.5;const sw=(i)=>Math.sin(ph+[0,3.14,1.57,4.71][i]);D.paws=stand().map((p,i)=>[p[0]+sw(i)*.05,Math.max(0,Math.cos(ph+[0,3.14,1.57,4.71][i]))*.035]);
    D.bh=.27+Math.abs(Math.sin(ph))*.008;D.tail=Math.sin(t*16)*.45;D.tongue=.6;D.ear=Math.sin(ph)*.12;
    const sn=Math.sin(K(t,.55,1.35)*Math.PI);D.headRot=.55*sn;D.headY=.02*sn;D.pitch=.06*sn;if(sn>.3){D.tongue=0;D.headRot+=Math.sin(t*40)*.03}}
  if(t>=2.3&&t<2.75){const k=E.back(K(t,2.3,2.42));D.paws=[[-.12,0],[.13,0],[-.14,0],[lerp(.14,.1,k),lerp(0,.1,k)]];D.headRot=-.12*k;D.ear=-.55*k;D.tail=lerp(0,-.55,k)+Math.sin(t*60)*.03;D.eye='wide';D.blink=false;D.pitch=-.03*k;D.tongue=0;fx.bang=t>2.36}
  if(t>=2.75&&t<3.05){const k=E.io(K(t,2.75,2.9));D.bh=lerp(.27,.19,k);D.pitch=lerp(-.03,.1,k)+Math.sin((t-2.75)*44)*.04*k;D.paws=[[-.1,0],[.18,0],[-.12,0],[.2,0]];D.headRot=.05;D.headY=.02*k;D.ear=-.5;D.eye='wide';D.blink=false;D.tail=-.4+Math.sin((t-2.75)*44)*.35*k;D.sx=1+.06*k;D.sy=1-.08*k;fx.bang=t<2.9}
  if(t>=3.05&&t<3.47){const y=t-3.05,ph=(tR-2.8)*26;const k=E.out(K(y,0,.1));D.sx=lerp(1.25,1.1,k)+Math.sin(ph)*.05;D.sy=lerp(.8,.94,k)-Math.sin(ph)*.04;D.pitch=Math.sin(ph)*.12;D.bh=.24+Math.max(0,Math.sin(ph))*.04;
    const g=(i)=>{const fr=i%2===1;const p=ph+(fr?0:2.4)+(i>1?.45:0);return[(fr?.14:-.13)+Math.sin(p)*.14,Math.max(0,Math.cos(p))*.08]};D.paws=[0,1,2,3].map(g);D.headRot=-.1;D.ear=1.1+Math.sin(ph)*.35;D.tail=.9;D.tongue=1;D.eye='wide';D.blink=false;
    if(y<.08)fx.kick=true}
  if(t>=3.47&&t<5.1){const k=E.back(K(t,3.47,3.62));D.pitch=lerp(0,-.95,k);D.bh=lerp(.25,.355,k);D.bx=lerp(0,-.06,k);
    const postL=(POST.x-6-D.x)/DU*D.face;D.paws=[[-.01,0],[lerp(.14,postL-.03,k),lerp(0,.43,k)],[-.04,0],[lerp(.16,postL-.02,k),lerp(0,.37,k)]];
    D.tail=.6+Math.sin(t*26)*.35;D.ear=-.3;D.headRot=-.25;D.eye='wide';D.blink=false;
    for(const b of[3.66,3.92,4.18,4.4]){if(t>b&&t<b+.16){const q=Math.sin(K(t,b,b+.16)*Math.PI);D.bark=q;D.headRot=-.25-.22*q;D.ear=-.3-.6*q;fx.bark=b;fx.barkK=K(t,b,b+.22)}}
    if(t>=4.55){D.hatOn=true;D.bark=0;D.headRot=-.12+Math.sin(K(t,4.55,4.75)*Math.PI)*.12;D.tail=.2;D.sy=1-.06*Math.sin(K(t,4.55,4.7)*Math.PI);fx.q=t>4.7}}
  if(t>=5.1&&t<5.45){const k=E.out(K(t,5.1,5.3));D.pitch=lerp(-.95,0,k);D.bh=lerp(.355,.27,k);D.bx=lerp(-.06,0,k);D.paws=[[-.11,0],[lerp(.4,.12,k),lerp(.4,0,k)],[-.13,0],[lerp(.42,.14,k),lerp(.35,0,k)]];D.hatOn=true;D.headRot=Math.sin((t-5.1)*18)*.18;D.tail=.2}
  if(t>=5.45&&t<5.95){D.face=-1;const ph=(t-5.45)*12;D.paws=stand().map((p,i)=>[p[0]+Math.sin(ph+[0,3.14,1.57,4.71][i])*.045,Math.max(0,Math.cos(ph+[0,3.14,1.57,4.71][i]))*.03]);D.hatOn=t<5.84;D.headRot=Math.sin((t-5.45)*12)*.12;D.tail=Math.sin(t*22)*.5;
    if(t<5.52){D.sx=.85;D.sy=1.06}}
  if(t>=5.84&&t<5.95){D.eye='shut'}
  if(t>=5.95&&t<6.6){D.face=-1;const k=E.back(K(t,5.95,6.08));D.pitch=lerp(0,-.5,k);D.bh=lerp(.27,.32,k);D.paws=[[-.1,0],[lerp(.12,.31,k),lerp(0,.17,k)],[-.12,0],[lerp(.14,.33,k),lerp(0,.14,k)]];
    D.headRot=.35+Math.sin(t*34)*.1;D.headY=Math.sin(t*34)*.01;D.tongue=1;D.tail=Math.sin(t*30)*.7;D.eye='shut';fx.heart=true}
  if(t>=6.6){D.face=t>=8.1?1:-1;const k=E.out(K(t,6.6,6.85));D.pitch=lerp(-.5,-.55,k);D.bh=lerp(.32,.21,k);D.bx=-.03;D.paws=[[.0,0],[.12,0],[-.02,0],[.14,0]];D.tail=Math.sin(t*20)*.55;D.tongue=.8;D.headRot=.45;D.eye='open';D.sit=true;
    if(t>=8.05&&t<8.2){const q=Math.sin(K(t,8.05,8.2)*Math.PI);D.headY=.04*q;D.eye='shut';D.tongue=0;D.sy=1-.08*q;fx.bonk=true}
    if(t>=8.2&&t<9.3){D.headRot=-.15;D.lookUp=1;D.eye='wide';D.tongue=0;D.ear=-.3;D.tail=.1;fx.q2=true}
    if(t>=8.1&&t<8.2){D.sx=.88}
    if(t>=9.3){D.headRot=.5;D.tongue=1;D.eye='shut';D.tail=Math.sin(t*22)*.6}}
  if(D.sit){D.paws[0]=[.02,0];D.paws[2]=[0,0]}
  /* -- squirrel -- */
  if(t>=1.5){sqr.vis=true;const k=K(t,1.5,1.72);sqr.x=lerp(1572,1546,E.out(k));sqr.hop=Math.sin(K(t,1.5,1.62)*Math.PI)*.12+Math.sin(K(t,1.6,1.72)*Math.PI)*.08;sqr.nut=true;sqr.chew=t>1.8&&t<2.85?Math.abs(Math.sin(t*22)):0;
    if(t>2.85){sqr.chew=0;sqr.puff=1+.35*E.back(K(t,2.85,2.95));sqr.tailA=0}
    if(t>=3.07){const k2=K(t,3.07,3.18);sqr.face=1;sqr.run=true;sqr.x=lerp(1546,POST.x-1,k2);sqr.hop=Math.abs(Math.sin(t*40))*.08;sqr.nut=false}
    if(t>=3.18){const k3=E.io(K(t,3.18,3.52));sqr.rot=-1.57;sqr.x=POST.x+5;sqr.y=lerp(POST.base-2,POST.arm+6,k3);sqr.hop=0;sqr.run=true;sqr.puff=1.2}
    if(t>=3.52){const k4=E.out(K(t,3.52,3.62));sqr.rot=lerp(-1.57,0,k4);sqr.run=false;sqr.x=lerp(POST.x+5,POST.x+17,k4);sqr.y=lerp(POST.arm+6,POST.arm+5,k4);sqr.face=-1;sqr.puff=1.1;sqr.tailA=Math.sin(t*18)*.25;sqr.chew=t>3.7&&t<5?Math.abs(Math.sin(t*26)):0}
    if(t>=7.3){sqr.nut=t<7.62;sqr.chew=0;sqr.tailA=Math.sin(t*12)*.2}
    if(t>=7.5&&t<7.62){sqr.rot=-.25*Math.sin(K(t,7.5,7.62)*Math.PI)}
    if(t>=8.2){sqr.tailA=Math.sin(t*20)*.3;sqr.chew=t<9?Math.abs(Math.sin(t*26)):0}}
  return{o,d,sqr,fx}}


/* ===== controller for the village: idle by the bakery lamp, tap (or wait) for the gag, then they stroll back ===== */
let prevDogHead=null,prevHatAnchor=null,prevHead=null,hatFly=null;
const pomS={x:{},y:{}},earS={},tailS={},puffs=[],grooves=[],sprays=[];let lastOX=1190,ownerV=0;
const scene={mode:'idle',tR:0,rt:0,idle:0,first:true,clock:0,st:0,strolled:false,path:null,off:[0,0]};
/* ---- stroll (walking zones, zones.js): now and then walk a little way along the painted route and come back ---- */
function strollPath(id,home,len){const z=window.ZONES&&ZONES.data[id];if(!z||!z.route||z.route.length<2)return null;
  const R=z.route.map(q=>[q[0]*2752,q[1]*1536]);let j=0,bd=1e9;R.forEach((q,i)=>{const d=Math.hypot(q[0]-home[0],q[1]-home[1]);if(d<bd){bd=d;j=i}});
  const dir=(j===0?1:j===R.length-1?-1:(Math.random()<.5?1:-1));const pts=[home.slice(),R[j]];let L=bd;
  for(let i=j+dir;i>=0&&i<R.length&&L<len;i+=dir){const a=pts[pts.length-1],b=R[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L+d>len){const k=(len-L)/d;pts.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);L=len;break}pts.push(b);L+=d}
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum[cum.length-1]}}
function strollAt(P,d){d=Math.max(0,Math.min(P.len,d));let i=1;while(i<P.cum.length-1&&P.cum[i]<d)i++;const a=P.pts[i-1],b=P.pts[i],k=(d-P.cum[i-1])/Math.max(1e-6,P.cum[i]-P.cum[i-1]);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.sign(b[0]-a[0])||1]}
// out, short pause, back. returns {x,y,dir,moving,done}
function strollState(P,t,speed,pause){const T1=P.len/speed;if(t<T1){const q=strollAt(P,t*speed);return{x:q[0],y:q[1],dir:q[2],moving:true}}
  if(t<T1+pause){const q=strollAt(P,P.len);return{x:q[0],y:q[1],dir:q[2],moving:false}}
  const tb=t-T1-pause;if(tb<T1){const q=strollAt(P,P.len-tb*speed);return{x:q[0],y:q[1],dir:-q[2],moving:true}}return{x:P.pts[0][0],y:P.pts[0][1],dir:1,moving:false,done:true}}
const HOME_C=[1190,992],STROLL_C={speed:40,len:240};
const retOwn=track([[0,1500],[.8,1500],[8.3,1190,'lin']]);
const retDog=track([[0,1538],[.25,1538],[1.0,1440,'io'],[8.3,1130,'lin'],[8.6,1130],[9.4,1245,'io']]);
const RET=9.6;
function resetGag(){grooves.length=0;sprays.length=0;puffs.length=0;hatFly=null;prevHead=null}
function start(){if(scene.mode!=='idle')return false;scene.strolled=false;scene.mode='gag';scene.tR=0;resetGag();return true}
function bubble(c,x,y,s,txt,col){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,8.5,10,0,0,6.283);c.fill();c.stroke();
  c.fillStyle=col;c.font='700 14px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,1);c.restore()}
const oc=document.createElement('canvas'),ocx=oc.getContext('2d');
const lampImg=new Image(),treeImg=new Image();
function setBase(b){lampImg.src=b+'sq_lamp.png';treeImg.src=b+'sq_tree.png'}setBase('');
// put a piece of the (graded) painting back on top of the characters, cut to the shape of a lamp or tree in front of them
/* the lamp/tree in front of the dog are cut out of the live painting. Reading the WebGL canvas stalls the GPU,
   so each cut-out is cached and only re-read every 0.6 s (or when its size changes); in between it is just redrawn at the new spot */
const OCC=new Map();
function occlude(g,env,img,X,Y,w,h){if(!img.complete||!img.naturalWidth)return;const A=env.ts(X,Y),B=env.ts(X+w,Y+h);const d=env.dpr;
  const sx=Math.round(A[0]*d),sy=Math.round(A[1]*d),sw=Math.max(1,Math.round((B[0]-A[0])*d)),sh=Math.max(1,Math.round((B[1]-A[1])*d));
  if(sx>env.glc.width||sy>env.glc.height||sx+sw<0||sy+sh<0)return;
  let c=OCC.get(img);if(!c){const cv=document.createElement('canvas');c={cv,x:cv.getContext('2d'),t:-1e9};OCC.set(img,c)}
  const now=performance.now();
  if(c.cv.width!==sw||c.cv.height!==sh||now-c.t>600){const ox=c.x;if(c.cv.width!==sw||c.cv.height!==sh){c.cv.width=sw;c.cv.height=sh}
    ox.globalCompositeOperation='source-over';ox.clearRect(0,0,sw,sh);
    try{ox.drawImage(env.glc,sx,sy,sw,sh,0,0,sw,sh)}catch(e){return}
    ox.globalCompositeOperation='destination-in';ox.drawImage(img,0,0,sw,sh);ox.globalCompositeOperation='source-over';c.t=now}
  g.save();g.setTransform(1,0,0,1,0,0);g.filter='none';g.globalAlpha=1;g.drawImage(c.cv,sx,sy);g.restore()}
let hitBox=null;
function idlePose(T){const p=pose(Wo(0),Wd(0),0);const o=p.o,d=p.d;o.x=1190;o.fF=[.06,0];o.fB=[-.06,0];o.hipH=.46;o.lean=.03+Math.sin(T*1.6)*.01;o.armB=.15;
  o.tilt=-.26+Math.sin(T*1.1)*.04;o.mouth='ooh';o.eyes=(T%3.7)<.12?'shut':'open';o.handF=[o.x+.25*U,GY-.46*U];p.fx.notes=true;
  d.x=1245;d.face=1;d.paws=[[-.11,0],[.12,0],[-.13,0],[.14,0]];const sn=(T%6.5)<2.2;const k=sn?Math.sin(clamp((T%6.5)/2.2,0,1)*Math.PI):0;
  d.headRot=.55*k+(sn?Math.sin(T*40)*.03*k:0);d.headY=.02*k;d.pitch=.06*k;d.tongue=sn?0:.6;d.tail=Math.sin(T*9)*.4;d.blink=(T%3.1)<.09;d.eye='open';
  p.sqr.vis=false;return p}
function retPose(r,T){const p=pose(Wo(10.2),Wd(10.2),10.2);const o=p.o,d=p.d,sq=p.sqr;p.fx={};
  o.x=retOwn(r);const moving=r>.8&&r<8.3;const amt=moving?Math.min(1,(r-.8)/.3,(8.3-r)/.3):0;const ph=(r-.8)*5.8;
  o.fF=[.075*Math.sin(ph)*amt+.06*(1-amt),Math.max(0,Math.cos(ph))*.035*amt];o.fB=[-.075*Math.sin(ph)*amt-.06*(1-amt),Math.max(0,-Math.cos(ph))*.035*amt];o.hipH=.46-Math.abs(Math.sin(ph))*.015*amt;o.armB=.15+Math.sin(ph)*.3*amt;o.lean=.04*amt+.03;
  o.handB=null;o.hatOn=true;o.hatRot=0;o.eyes=(T%3.7)<.12?'shut':'open';o.mouth='smile';o.tilt=0;o.handF=[o.x+.25*U,GY-.46*U];o.face=r<8.6?-1:1;
  d.x=retDog(r);d.face=r<8.6?-1:1;const dm=(r>.25&&r<8.3)||(r>8.6&&r<9.4);const dph=r*(r<1?14:10.5);d.sit=false;d.pitch=0;d.bh=.27;d.bx=0;d.sx=1;d.sy=1;
  d.paws=[[-.11,0],[.12,0],[-.13,0],[.14,0]].map((q,i)=>dm?[q[0]+Math.sin(dph+[0,3.14,1.57,4.71][i])*.05,Math.max(0,Math.cos(dph+[0,3.14,1.57,4.71][i]))*.035]:q);
  d.headRot=0;d.headY=0;d.tongue=.7;d.tail=Math.sin(T*14)*.45;d.eye='open';d.lookUp=0;d.hatOn=false;
  // the squirrel scampers back down and hides behind the post
  if(r<.5){sq.vis=true}else if(r<1.3){const k=(r-.5)/.8;sq.vis=true;sq.rot=1.57;sq.run=true;sq.x=POST.x+5;sq.y=lerp(POST.arm+4,POST.base-2,k);sq.face=1;sq.puff=1}
  else if(r<1.6){const k=(r-1.3)/.3;sq.vis=true;sq.rot=0;sq.run=true;sq.face=1;sq.y=POST.base+3;sq.x=lerp(POST.x,1572,k);sq.hop=Math.abs(Math.sin(r*40))*.08}else sq.vis=false;
  sq.nut=false;sq.chew=0;return p}
// Cali and Willow strolling: the walk-home pose, moved along the painted route (drawn at HOME_C and shifted by scene.off)
function strollPose(T){const q=strollState(scene.path,scene.st,STROLL_C.speed,0);scene.off=[q.x-HOME_C[0],q.y-HOME_C[1]];
  if(!q.moving){const p=idlePose(T);p.fx={};return p}
  const p=retPose(1.7+(scene.st%5.416),T);const o=p.o,d=p.d;o.x=HOME_C[0];o.face=d.face=q.dir;d.x=o.x+(q.dir>0?55:-60);o.handF=[o.x+.25*U,GY-.46*U];return p}
function update(dt,visible){scene.clock+=dt;
  if(scene.mode==='idle'){scene.idle+=dt;if(visible&&scene.idle>(scene.first?6:50)){scene.first=false;scene.idle=0;start()}
    else if(visible&&!scene.first&&!scene.strolled&&scene.idle>22){scene.path=strollPath('cali',HOME_C,STROLL_C.len);scene.strolled=true;if(scene.path){scene.mode='stroll';scene.st=0}}}
  else if(scene.mode==='stroll'){scene.st+=dt;scene.idle+=dt;if(strollState(scene.path,scene.st,STROLL_C.speed,0).done){scene.mode='idle';scene.off=[0,0]}}
  else if(scene.mode==='gag'){scene.tR+=dt;if(scene.tR>=10.3){scene.mode='return';scene.rt=0}}
  else if(scene.mode==='return'){scene.rt+=dt;if(scene.rt>=RET){scene.mode='idle';scene.idle=0}}}
function draw(g,env){const T=scene.clock,dt=env.dt;let P,tR,t;
  if(scene.mode==='gag'){tR=scene.tR;t=Wo(tR);P=pose(t,Wd(tR),tR)}else if(scene.mode==='return'){tR=99;t=99;P=retPose(scene.rt,T)}else if(scene.mode==='stroll'){tR=-1;t=-1;P=strollPose(T)}else{tR=-1;t=-1;P=idlePose(T)}
  const{o,d,sqr,fx}=P;
  const v=(o.x-lastOX)/Math.max(dt,1e-4);lastOX=o.x;ownerV=lerp(ownerV,v,.25);
  const fv=(o.face||1)*ownerV;o.swing=clamp(-fv/2200,-.05,.05);
  o.pom=[spring(pomS.x,-o.lean*.06-fv/7000,dt,90,5),spring(pomS.y,0,dt,90,5)];
  d.ear=spring(earS,d.ear,dt,170,8);d.tail=spring(tailS,d.tail,dt,150,7);
  // painting px -> screen: one flat mapping at the depth of the square's ground line
  const a0=env.ts(0,GY),a1=env.ts(1000,GY),s=(a1[0]-a0[0])/1000,D=env.dpr;const so=scene.mode==='stroll'?scene.off:[0,0];a0[0]+=so[0]*s;a0[1]+=so[1]*s;
  g.save();g.setTransform(D*s,0,0,D*s,D*a0[0],D*(a0[1]-GY*s));
  // grooves and shadows
  g.lineCap='round';
  if(grooves.length>1){const wob=x=>Math.sin(x*.21)*.5+Math.sin(x*.057)*.7;for(const side of[0,1]){const yo=side*2.2;
    g.strokeStyle='rgba(110,135,185,.3)';g.lineWidth=2.4;g.beginPath();grooves.forEach((q,i)=>{const y=GY+.8+yo+wob(q[side]+side*40);i?g.lineTo(q[side],y):g.moveTo(q[side],y)});g.stroke();
    g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.beginPath();grooves.forEach((q,i)=>{const y=GY-1+yo+wob(q[side]+side*40);i?g.lineTo(q[side],y):g.moveTo(q[side],y)});g.stroke()}}
  if(scene.mode==='gag'&&t>=3.95){g.fillStyle='rgba(120,145,190,.28)';g.beginPath();g.ellipse(1492,GY+1.5,.2*U,.035*U,0,0,6.283);g.fill()}
  const shadow=(x,w,a)=>{g.fillStyle=`rgba(80,100,150,${a})`;g.beginPath();g.ellipse(x,GY+1.5,w,w*.17,0,0,6.283);g.fill();g.beginPath();g.ellipse(x,GY+1.5,w*.7,w*.11,0,0,6.283);g.fill()};
  shadow(o.x+(o.hipH<.2?.15*U:0),o.hipH<.2?.3*U:.16*U,.16);shadow(d.x-.01*U*d.face,.24*U,.16);if(sqr.vis&&sqr.y>POST.base-5)shadow(sqr.x,.05*U,.18);
  drawSquirrel(g,sqr);
  // the owner (mirrored when she walks back left)
  let parts;if((o.face||1)<0){g.save();g.translate(o.x,0);g.scale(-1,1);g.translate(-o.x,0);parts=drawOwner(g,o);g.restore();const m=x=>2*o.x-x;
    parts={...parts,handF:[m(parts.handF[0]),parts.handF[1]],handB:[m(parts.handB[0]),parts.handB[1]],head:[m(parts.head[0]),parts.head[1]],hatAnchor:[m(parts.hatAnchor[0]),parts.hatAnchor[1]],neckRaw:parts.neck}}
  else parts=drawOwner(g,o);
  const dp=drawDog(g,d);prevDogHead=dp.head;prevHatAnchor=parts.hatAnchor;
  if(scene.mode==='gag'){
    if(t>=3.95&&t<4.55){if(!hatFly)hatFly={x:prevHead?prevHead[0]:1478,y:prevHead?prevHead[1]:GY-.28*U};const k=clamp((t-3.95)/.6,0,1);const tx=dp.head[0]-.005*U,ty=dp.head[1]-.055*U;
      drawHat(g,lerp(hatFly.x,tx,k),lerp(hatFly.y,ty,k)-Math.sin(k*Math.PI)*.75*U,-.4+k*(6.283+.25),[Math.sin(T*20)*.03,0])}
    if(t<3.95)prevHead=parts.hatAnchor}
  if(d.hatOn)drawHat(g,dp.head[0]+.01*U*d.face,dp.head[1]-.045*U,dp.ha+.18*d.face,[-.02*d.face,0]);
  if(fx.hatIn&&!d.hatOn&&t>=5.84)drawHat(g,parts.handB[0],parts.handB[1]-.035*U,-.2);
  // leash
  const hand=parts.handF,col=dp.collar;const dist=Math.hypot(col[0]-hand[0],col[1]-hand[1]);const tight=tR>=2.87&&tR<3.8;const slack=tight?0:Math.max(0,72-dist);
  const tw=(t>3.14&&t<3.36)?Math.sin((t-3.14)*90)*4*(1-(t-3.14)/.22):0;
  g.strokeStyle='#5a3220';g.lineWidth=1.5;g.beginPath();g.moveTo(...hand);g.quadraticCurveTo((hand[0]+col[0])/2,Math.max(hand[1],col[1])+slack*.6+tw,...col);g.stroke();
  wc(g,curly(hand[0],hand[1],.04*U,.038*U,0,7,.003*U),OWN.mitt,{g:[hand[0]+4,hand[1]-4,hand[0]-4,hand[1]+4],lw:1.2});
  // little extras
  if(fx.notes){for(let i=0;i<2;i++){const k=((T*.7)+i*.5)%1;const nx=parts.head[0]+.05*U+k*.25*U,ny=parts.head[1]-.12*U-k*.3*U+Math.sin(k*9)*3;g.save();g.globalAlpha=Math.sin(k*Math.PI)*.85;g.fillStyle=INK;g.font='600 11px Fredoka, sans-serif';g.fillText(i?'♪':'♫',nx,ny);g.restore()}}
  if(fx.bang){const k=E.back(K(t,2.36,2.5));bubble(g,dp.head[0]+.08*U,dp.head[1]-.24*U,k,'!','#c0392b')}
  if(fx.bark){const k=fx.barkK;const m=dp.muzzle;g.save();g.translate(m[0]+.02*U,m[1]-.02*U);g.rotate(dp.ha-.2);g.strokeStyle=INK;g.lineWidth=1.3;g.globalAlpha=1-k*.6;
    for(const a of[-.6,0,.6]){g.beginPath();g.moveTo(Math.cos(a)*(.05+k*.06)*U,Math.sin(a)*(.05+k*.06)*U);g.lineTo(Math.cos(a)*(.1+k*.08)*U,Math.sin(a)*(.1+k*.08)*U);g.stroke()}g.restore()}
  if(fx.q){bubble(g,dp.head[0]-.1*U,dp.head[1]-.22*U,E.back(K(t,4.7,4.85)),'?','#2f5e8a')}
  if(fx.heart){const k=K(t,6.0,6.6);const hx=parts.head[0]+.05*U+Math.sin(k*8)*2,hy=parts.head[1]-.18*U-k*22;g.save();g.globalAlpha=Math.sin(k*Math.PI);g.translate(hx,hy);g.scale(.6+.3*k,.6+.3*k);wc(g,new Path2D('M0 6 C-14 -6 -8 -16 0 -9 C8 -16 14 -6 0 6Z'),'#e0566a',{lw:1.4});g.restore()}
  if(scene.mode==='gag'){
    if(t>=7.6&&t<8.06){const k=K(t,7.6,8.06);drawAcorn(g,lerp(POST.x+12,dp.head[0],k),lerp(POST.arm-10,dp.head[1]-.07*U,k)-Math.sin(k*Math.PI)*.35*U,k*9)}
    if(t>=8.05&&t<8.6){const k=K(t,8.05,8.6);const hx=dp.head[0],hy=dp.head[1]-.1*U;g.save();g.globalAlpha=1-k;g.strokeStyle='#e0a32a';g.fillStyle='#ffd45e';g.lineWidth=1.1;
      for(let i=0;i<3;i++){const a=T*6+i*2.09;const p=new Path2D();const cx=hx+Math.cos(a)*.08*U,cy=hy+Math.sin(a)*.025*U;for(let j=0;j<10;j++){const r=j%2?2:4.5;const aa=j/10*6.283-1.57;j?p.lineTo(cx+Math.cos(aa)*r,cy+Math.sin(aa)*r):p.moveTo(cx+Math.cos(aa)*r,cy+Math.sin(aa)*r)}p.closePath();g.fill(p);g.stroke(p)}
      drawAcorn(g,hx+.06*U+k*.12*U,hy-.03*U+k*k*.3*U-Math.sin(k*Math.PI)*.12*U,k*6);g.restore()}
    if(t>=8.6)drawAcorn(g,dp.head[0]+.18*U*d.face+.06*U,GY-1,1.2)}
  if(scene.mode==='return'&&scene.rt<1){g.globalAlpha=1-scene.rt;drawAcorn(g,1538+.18*U+.06*U,GY-1,1.2);g.globalAlpha=1}
  if(fx.q2){bubble(g,dp.head[0]+.1*U,dp.head[1]-.22*U,E.back(K(t,8.25,8.4)),'?','#2f5e8a')}
  // snow
  if(fx.slide){grooves.push([parts.heelF[0]+.07*U,parts.heelB[0]+.07*U]);for(let k=0;k<Math.round(dt*90);k++)sprays.push({x:parts.heelF[0]+.1*U,y:GY-1,vx:ownerV*.85+Math.random()*70,vy:-(25+Math.random()*70),r:.8+Math.random()*1.7,t:0})}
  if(fx.kick)for(let k=0;k<Math.round(dt*80);k++)sprays.push({x:d.x-.12*U,y:GY-1,vx:-(40+Math.random()*80),vy:-(40+Math.random()*80),r:1+Math.random()*1.6,t:0});
  if(scene.mode==='gag'&&t>=3.95&&t<4.0&&!puffs.length)for(let k=0;k<26;k++){const a=Math.PI+k/25*Math.PI;puffs.push({x:parts.hip[0]+(Math.random()-.5)*14,y:GY-2,vx:Math.cos(a)*(60+Math.random()*110),vy:Math.sin(a)*(50+Math.random()*110),r:1.2+Math.random()*2.6,t:0})}
  // scarf follow-through (simulated in her own unmirrored frame)
  const nk=parts.neckRaw||parts.neck;if(!scarfInit){scarf.forEach((p,i)=>{p.x=p.px=nk[0]-i*2;p.y=p.py=nk[1]+i*5});scarfInit=true}
  scarf[0].x=nk[0]+.02*U;scarf[0].y=nk[1]+.01*U;for(let i=1;i<scarf.length;i++){const p=scarf[i];const vx=(p.x-p.px)*.95,vy=(p.y-p.py)*.95;p.px=p.x;p.py=p.y;p.x+=vx-fv*dt*.05;p.y+=vy+240*dt*dt}
  for(let it=0;it<4;it++)for(let i=1;i<scarf.length;i++){const a=scarf[i-1],b=scarf[i];const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,df=(l-5)/l;b.x-=dx*df;b.y-=dy*df}
  // hit box for taps (CSS px)
  const xs=[o.x-.15*U,o.x+.3*U,d.x-.3*DU,d.x+.3*DU];const L=Math.min(...xs),R=Math.max(...xs);hitBox=[a0[0]+L*s,a0[1]-.75*U*s,a0[0]+R*s,a0[1]+.06*U*s];
  g.restore();
  // the front lamp and the little tree are in front of the path
  // (only when someone is actually behind them: copying from the painting canvas costs a little on TVs)
  if(R+so[0]>1366&&L+so[0]<1424&&so[1]>-30)occlude(g,env,lampImg,1368,946,54,164);if(R+so[0]>1268&&L+so[0]<1322&&so[1]>-30)occlude(g,env,treeImg,1250,968,80,132);
  // particles (clean white snow, no night dimming tricks needed: they sit on top)
  g.save();g.setTransform(D*s,0,0,D*s,D*a0[0],D*(a0[1]-GY*s));
  for(const arr of[sprays,puffs])for(let i=arr.length-1;i>=0;i--){const q=arr[i];q.t+=dt;q.vy+=380*dt;q.vx*=Math.pow(.15,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>GY){q.y=GY;q.vy*=-.2;q.vx*=.4}
    const al=1-q.t/(arr===puffs?1.2:.6);if(al<=0){arr.splice(i,1);continue}g.fillStyle=`rgba(150,172,210,${al*.45})`;g.beginPath();g.arc(q.x+.6,q.y+.8,q.r,0,6.283);g.fill();g.fillStyle=`rgba(255,255,255,${al})`;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.fill()}
  g.restore()}
function hit(x,y){if(!hitBox)return false;const[a,b,c,e]=hitBox;const pad=14;if(x<a-pad||x>c+pad||y<b-pad||y>e+pad)return false;
  if(scene.mode==='idle'){start();return 'start'}return 'busy'}
window.DOGSCENE={update,draw,hit,start,setBase,get mode(){return scene.mode},get t(){return scene.tR},_scene:scene};

})();
