/* Roof snow gag (from anim-roofsnow.html, approved by Hudson): the shoveller gets buried by the snow sliding off the eave. */
(function(){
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
const SNOW='#f7f9fd',SNOWD='rgba(70,100,170,.38)';
/* a heap of snow made of lumps, with one outline around the whole heap (lumps listed back to front) */
function snowHeap(c,L,lw=1.25,bump=.06){const ps=L.map(([x,y,rx,ry,sd])=>curly(x,y,rx,ry,sd||0,Math.max(7,Math.round(rx/2.6)),Math.min(rx,ry)*bump));
  c.save();c.strokeStyle=INK;c.lineWidth=lw*2;c.lineJoin='round';ps.forEach(p=>c.stroke(p));
  const top=Math.min(...L.map(l=>l[1]-l[3])),bot=Math.max(...L.map(l=>l[1]+l[3]));const gr=c.createLinearGradient(0,top,0,bot);gr.addColorStop(0,'#ffffff');gr.addColorStop(.55,'#f1f5fc');gr.addColorStop(1,'#cdd9ee');
  ps.forEach((p,i)=>{const[x,y,rx,ry]=L[i];c.fillStyle=gr;c.fill(p);c.save();c.clip(p);const g2=c.createRadialGradient(x-rx*.35,y-ry*.5,0,x,y,Math.max(rx,ry)*1.2);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.72,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(95,125,190,.22)');c.fillStyle=g2;c.fillRect(x-rx*1.3,y-ry*1.3,rx*2.6,ry*2.6);c.restore()});
  c.restore()}
function snowLump(c,x,y,rx,ry,seed=0,lw=1.2){snowHeap(c,[[x,y,rx,ry,seed]],lw)}

/* ===== the shoveller: a bearded grandpa type in a knitted hat (faces right) ===== */
const MAN={coat:'#356c8c',trim:'#efe6d2',trou:'#4a3a30',boot:'#5a3a22',mitt:'#b8402f',skin:'#f0c7a8',hair:'#6b5240',beard:'#a08670',hat:'#2f6b47',band:'#efe4cf',pom:'#efe4cf',scarf:'#b8402f'};
function drawHat(c,x,y,a,pom,sq=1){const u=U;c.save();c.translate(x,y);c.rotate(a);c.scale(1/sq,sq);
  const dome=new Path2D();dome.moveTo(-.1*u,0);dome.bezierCurveTo(-.11*u,-.16*u,.11*u,-.16*u,.1*u,0);dome.closePath();wc(c,dome,MAN.hat,{g:[.1*u,-.12*u,-.1*u,0]});
  c.strokeStyle=shade(MAN.hat,-.3);c.lineWidth=.9;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*.025*u,-.02*u);c.quadraticCurveTo(i*.028*u,-.07*u,i*.016*u,-.11*u);c.stroke()}
  const brim=new Path2D();brim.roundRect(-.108*u,-.03*u,.216*u,.045*u,.02*u);wc(c,brim,MAN.band,{g:[0,-.03*u,0,.015*u]});
  c.strokeStyle='#b8402f';c.lineWidth=1.5;c.beginPath();c.moveTo(-.095*u,-.008*u);c.lineTo(.095*u,-.008*u);c.stroke();
  const px=(pom?pom[0]:0)*u,py=-.135*u+(pom?pom[1]:0)*u;
  wc(c,curly(px,py,.032*u,.032*u,0,9,.0035*u),MAN.pom,{g:[px+6,py-6,px-6,py+6],lw:1.2,dark:'rgba(120,90,60,.3)'});c.restore()}
function drawMan(c,P){
  const u=U,x=P.x,lean=P.lean,sq=P.sq||1,dir=[Math.sin(lean),-Math.cos(lean)],per=[Math.cos(lean),Math.sin(lean)];
  const hip=[x+P.hipX*u,GY-P.hipH*u];
  const T=(lx,ly)=>[hip[0]+per[0]*lx*u+dir[0]*ly*u*sq,hip[1]+per[1]*lx*u+dir[1]*ly*u*sq];
  const fF=[x+P.fF[0]*u,GY-P.fF[1]*u],fB=[x+P.fB[0]*u,GY-P.fB[1]*u];
  const hipF=T(.035,0),hipB=T(-.035,0);
  const kF=ik(...hipF,...fF,.235*u,.235*u,-1),kB=ik(...hipB,...fB,.235*u,.235*u,-1);
  const shF=T(.05,.27),shB=T(-.055,.27),AR=.31*u;
  const hF=reach(shF,P.handF,AR*.98),eF=ik(...shF,...hF,.16*u,.16*u,P.elbF||1);
  const hB=reach(shB,P.handB,AR*.98),eB=ik(...shB,...hB,.16*u,.16*u,P.elbB||1);
  const boot=(f,k,col)=>{const a=Math.atan2(f[1]-k[1],f[0]-k[0])-1.5708;const ca=Math.cos(a),sa=Math.sin(a);const Q=(px,py)=>[f[0]+px*ca-py*sa,f[1]+px*sa+py*ca];
    const p=new Path2D();const pts=[[-.045,-.065],[.048,-.065],[.055,-.02],[.11,-.008],[.115,.022],[-.05,.024]].map(([a1,b1])=>Q(a1*u,b1*u));p.moveTo(...pts[0]);for(const q of pts.slice(1))p.lineTo(...q);p.closePath();wc(c,p,col,{g:[f[0],f[1]-.06*u,f[0],f[1]+.03*u]});
    const cuff=new Path2D();const cp=[[-.052,-.08],[.055,-.08],[.055,-.055],[-.052,-.055]].map(([a1,b1])=>Q(a1*u,b1*u));cuff.moveTo(...cp[0]);cp.slice(1).forEach(q=>cuff.lineTo(...q));cuff.closePath();wc(c,cuff,MAN.trim,{lw:1})};
  const mitt=(h,col)=>wc(c,curly(h[0],h[1],.042*u,.04*u,0,7,.003*u),col,{g:[h[0]+4,h[1]-4,h[0]-4,h[1]+4],lw:1.2});
  // far arm and far leg, in shade
  limb(c,[shB,eB,hB],.08*u,.068*u,shade(MAN.coat,-.28));
  limb(c,[hipB,kB,fB],.095*u,.08*u,shade(MAN.trou,-.25));boot(fB,kB,shade(MAN.boot,-.2));
  limb(c,[hipF,kF,fF],.1*u,.082*u,MAN.trou);boot(fF,kF,MAN.boot);
  // a chunky coat
  const sw=P.swing||0;const cp=new Path2D();
  const A=T(-.065,.32),B=T(-.12,.2),C=T(-.135+sw,-.14),D=T(.14+sw,-.14),Ee=T(.12,.2),F=T(.065,.32);
  cp.moveTo(...A);cp.quadraticCurveTo(...T(-.12,.31),...B);cp.quadraticCurveTo(...T(-.14+sw*.4,0),...C);cp.quadraticCurveTo(...T(0+sw,-.17),...D);cp.quadraticCurveTo(...T(.14+sw*.4,0),...Ee);cp.quadraticCurveTo(...T(.12,.31),...F);cp.closePath();
  const ga=T(.12,.25),gb=T(-.12,-.12);wc(c,cp,MAN.coat,{g:[ga[0],ga[1],gb[0],gb[1]]});
  c.strokeStyle=shade(MAN.coat,-.45);c.lineWidth=1.1;c.beginPath();c.moveTo(...T(.06,.3));c.quadraticCurveTo(...T(.075,.05),...T(.1+sw*.6,-.14));c.stroke();
  for(const by of[.21,.11,.01]){const b=T(.045,by);c.fillStyle='#e9c46a';c.strokeStyle=INK;c.lineWidth=.9;c.beginPath();c.arc(b[0],b[1],.011*u,0,6.283);c.fill();c.stroke()}
  // snow stuck to his shoulders after the dump
  if(P.shoulderSnow>0){const s1=T(-.04,.3),s2=T(.06,.29);c.save();c.globalAlpha=P.shoulderSnow;snowLump(c,s1[0],s1[1]-.01*u,.08*u,.035*u,1);snowLump(c,s2[0],s2[1]-.008*u,.06*u,.03*u,2);c.restore()}
  // head
  const neck=T(0,.31);const hc=[neck[0]+dir[0]*.11*u,neck[1]+dir[1]*.11*u];const ha=lean*.7+(P.tilt||0);const hr=.1*u;
  const H=(lx,ly)=>{const[a,b]=rot(lx*u,ly*u,ha);return[hc[0]+a,hc[1]+b]};
  const head=circ(hc[0],hc[1],hr);wc(c,head,MAN.skin,{g:[hc[0]+hr,hc[1]-hr,hc[0]-hr,hc[1]+hr],dark:'rgba(160,80,60,.25)'});
  {const hb=new Path2D();hb.moveTo(...H(.01,-.09));hb.bezierCurveTo(...H(-.09,-.11),...H(-.13,-.03),...H(-.1,.05));hb.quadraticCurveTo(...H(-.07,.03),...H(-.05,-.01));hb.quadraticCurveTo(...H(-.03,-.05),...H(.01,-.06));hb.closePath();wc(c,hb,MAN.hair,{lw:1.1})}
  wc(c,ell(...H(-.035,.0),.022*u,.028*u,ha),shade(MAN.skin,-.06),{lw:1});
  // beard and moustache
  {const bd=new Path2D();bd.moveTo(...H(-.02,-.005));bd.bezierCurveTo(...H(-.05,.13),...H(.06,.175),...H(.108,.045));bd.quadraticCurveTo(...H(.085,.07),...H(.06,.07));bd.quadraticCurveTo(...H(.03,.075),...H(.01,.04));bd.quadraticCurveTo(...H(0,.015),...H(-.02,-.005));bd.closePath();wc(c,bd,MAN.beard,{g:[hc[0],hc[1],hc[0],hc[1]+hr*1.4],dark:'rgba(70,50,40,.35)',lw:1.1});
   c.strokeStyle=shade(MAN.beard,-.3);c.lineWidth=.8;for(const k of[0,.03,.06]){c.beginPath();c.moveTo(...H(k,.085));c.quadraticCurveTo(...H(k+.005,.115),...H(k-.005,.135));c.stroke()}}
  c.fillStyle='rgba(225,110,100,.45)';c.beginPath();c.ellipse(...H(.045,.022),.02*u,.014*u,ha,0,6.283);c.fill();
  const eye=(ex,ey)=>{const[a,b]=H(ex,ey);c.strokeStyle=INK;c.fillStyle='#24160e';
    if(P.eyes==='happy'){c.lineWidth=1.3;c.beginPath();c.arc(a,b+.007*u,.012*u,ha+3.5,ha+5.9);c.stroke()}
    else if(P.eyes==='shut'){c.lineWidth=1.3;c.beginPath();c.moveTo(a-.012*u,b+.003*u);c.quadraticCurveTo(a,b+.011*u,a+.012*u,b+.003*u);c.stroke()}
    else if(P.eyes==='squeeze'){c.lineWidth=1.3;c.beginPath();c.moveTo(a-.013*u,b-.006*u);c.lineTo(a+.008*u,b+.002*u);c.lineTo(a-.013*u,b+.009*u);c.stroke()}
    else if(P.eyes==='wide'){c.fillStyle='#fff';c.lineWidth=1;c.beginPath();c.ellipse(a,b,.016*u,.019*u,ha,0,6.283);c.fill();c.stroke();c.fillStyle='#24160e';c.beginPath();c.arc(a+.003*u+(P.look||0)*.006*u,b+.001*u-(P.lookUp||0)*.007*u,.0075*u,0,6.283);c.fill()}
    else{c.beginPath();c.ellipse(a+(P.look||0)*.003*u,b-(P.lookUp||0)*.004*u,.0095*u,.013*u,ha,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(a+.003*u,b-.005*u,.0035*u,0,6.283);c.fill()}};
  eye(.025,-.012);eye(.07,-.016);
  // bushy grey eyebrows
  {const by=P.eyes==='wide'?-.055:P.eyes==='squeeze'?-.036:-.045;c.strokeStyle=shade(MAN.beard,-.15);c.lineWidth=2.4;c.lineCap='round';for(const ex of[.025,.07]){c.beginPath();c.moveTo(...H(ex-.017,by+.004));c.quadraticCurveTo(...H(ex,by-.008),...H(ex+.016,by+.002));c.stroke()}}
  const nose=H(.1,.012);wc(c,ell(nose[0],nose[1],.022*u,.019*u,ha),shade(MAN.skin,-.04),{g:[nose[0]+4,nose[1]-4,nose[0]-4,nose[1]+4],dark:'rgba(200,80,70,.4)',lw:1.1});
  // mouth sits in the beard
  const m=H(.06,.058);c.strokeStyle=INK;c.lineWidth=1.2;c.fillStyle='#6d2626';c.beginPath();
  if(P.mouth==='o'){c.ellipse(m[0],m[1]+.006*u,.014*u,.02*u,ha,0,6.283);c.fill();c.stroke()}
  else if(P.mouth==='grin'){c.moveTo(...H(.032,.05));c.quadraticCurveTo(...H(.062,.1),...H(.09,.045));c.closePath();c.fill();c.stroke()}
  else if(P.mouth==='ooh'){c.ellipse(m[0],m[1],.008*u,.01*u,ha,0,6.283);c.fill();c.stroke()}
  else if(P.mouth==='grit'){c.save();c.fillStyle='#fff';c.beginPath();c.roundRect(...H(.035,.048),.05*u,.02*u,.006*u);c.restore();c.fill();c.stroke();c.beginPath();c.moveTo(...H(.035,.058));c.lineTo(...H(.085,.058));c.stroke()}
  else{c.moveTo(...H(.04,.05));c.quadraticCurveTo(...H(.06,.07),...H(.082,.048));c.stroke()}
  {const ms=new Path2D();ms.moveTo(...H(.06,.035));ms.quadraticCurveTo(...H(.03,.03),...H(.02,.055));ms.quadraticCurveTo(...H(.045,.05),...H(.06,.045));ms.quadraticCurveTo(...H(.08,.05),...H(.1,.055));ms.quadraticCurveTo(...H(.09,.03),...H(.06,.035));ms.closePath();wc(c,ms,shade(MAN.beard,-.05),{lw:1})}
  const hatAnchor=H(0,-.075);
  if(P.hatOn!==false)drawHat(c,hatAnchor[0],hatAnchor[1],ha+(P.hatRot||0),P.pom,P.hatSq||1);
  // scarf band
  const sb=T(0,.31);wc(c,ell(sb[0],sb[1],.078*u,.032*u,lean),MAN.scarf,{g:[sb[0],sb[1]-6,sb[0],sb[1]+6],lw:1.2});
  {const tl=new Path2D();const t0=T(-.03,.3),fl=P.scarfFl||0;tl.moveTo(t0[0]-.02*u,t0[1]);tl.quadraticCurveTo(t0[0]-.06*u-fl*.05*u,t0[1]+.08*u,t0[0]-.05*u-fl*.1*u,t0[1]+.16*u);tl.lineTo(t0[0]-.015*u-fl*.1*u,t0[1]+.17*u);tl.quadraticCurveTo(t0[0]-.02*u,t0[1]+.08*u,t0[0]+.02*u,t0[1]+.01*u);tl.closePath();wc(c,tl,shade(MAN.scarf,-.1),{lw:1.1})}
  return{hF,hB,eF,shF,head:hc,hatAnchor,ha,T,mitt}}
function drawArmFront(c,parts){const u=U;limb(c,[parts.shF,parts.eF,parts.hF],.085*u,.072*u,MAN.coat,{g:[parts.shF[0]+6,parts.shF[1]-6,parts.shF[0]-6,parts.shF[1]+14]});parts.mitt(parts.hF,MAN.mitt)}
/* the shovel: grip end g, blade end b */
function drawShovel(c,g,b,load){const u=U;const a=Math.atan2(b[1]-g[1],b[0]-g[0]);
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

/* ===== the beats (seconds) =====
  0.0  shovels, humming          2.3  a pinch of powder lands on his hat: he looks up
  3.3  "nah", back to work, leans on the shovel, pleased with himself
  3.9  the lip of snow above him creeps and sags     4.95 it lets go
  5.25 FWUMP: buried, only the shovel sticking out   5.9  two eyes blink inside the heap
  6.55 he bursts out with a heap of snow on his head 6.8  shakes like a wet dog
  7.85 the heap on his head slides off the back, straight down his collar
  8.85 sheepish grin, back to shovelling */
const LEN=10.6;
const shovelKeys=[[0,[-.05,.6],-.6],[.25,[.12,.55],-.52],[.45,[.06,.72],-.08],[.6,[.2,.62],2.05],[.78,[0,.6],-.18],[1,[-.05,.6],-.6]];
const bodyKeys=[[0,.36,.39],[.25,.46,.38],[.45,.16,.44],[.6,-.14,.46],[.78,.2,.42],[1,.36,.39]];
function cyc(keys,p){for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const a=keys[i-1],b=keys[i],k=E.io((p-a[0])/(b[0]-a[0]));return[a,b,k]}return[keys[0],keys[1],0]}
const SL=.85; // shaft length
function shovelAt(p){const[a,b,k]=cyc(shovelKeys,p);const g=[lerp(a[1][0],b[1][0],k),lerp(a[1][1],b[1][1],k)],th=lerp(a[2],b[2],k);return{g,b:[g[0]+Math.cos(th)*SL,g[1]+Math.sin(th)*SL]}}
function pose(t){
  const o={x:MX,lean:.04,hipX:0,hipH:.47,fF:[.07,0],fB:[-.07,0],tilt:0,eyes:'open',mouth:'smile',sq:1,hatOn:true,pom:[0,0],shoulderSnow:0,hidden:false};
  const s={g:[-.02,.6],b:[.4,.05],load:0,show:true,free:false};const fx={};
  const dig=(p)=>{const sh=shovelAt(p);s.g=sh.g;s.b=sh.b;s.load=p>.22&&p<.56?1:0;const[a,b,k]=cyc(bodyKeys,p);o.lean=lerp(a[1],b[1],k);o.hipH=lerp(a[2],b[2],k);
    o.fF=[.12,0];o.fB=[-.1,0];o.tilt=-o.lean*.35;if(p>.5&&p<.66)o.eyes='squeeze';fx.release=p>=.55&&p<.6};
  // 1) shovelling
  if(t<2.3){dig((t/1.15)%1);fx.notes=true;o.mouth='ooh'}
  // 2) a pinch of powder on the hat, he looks up
  if(t>=2.3&&t<3.3){const k=E.out(K(t,2.3,2.6));const sh=shovelAt(0);s.g=sh.g;s.b=sh.b;o.lean=lerp(.36,.02,k);o.hipH=lerp(.39,.47,k);o.fF=[.12,0];o.fB=[-.1,0];
    o.tilt=lerp(0,-.55,E.io(K(t,2.45,2.8)));o.lookUp=E.io(K(t,2.45,2.8));o.eyes=(t>2.95&&t<3.03)?'shut':'open';o.mouth='ooh';o.hatSq=1-.12*Math.sin(K(t,2.33,2.5)*Math.PI);
    if(t>2.38&&t<2.75)o.eyes='squeeze';fx.powder=true}
  // 3) "nah", leans on the shovel, very pleased
  if(t>=3.3&&t<5.25){const k=E.io(K(t,3.3,3.65));o.tilt=lerp(-.55,.1,k);o.lookUp=1-k;o.mouth='smile';o.eyes=t<3.6?'open':'happy';
    const plant=E.io(K(t,3.45,3.85));s.g=[lerp(-.05,.24,plant),lerp(.6,.82,plant)];s.b=[lerp(.65,.32,plant),lerp(.11,0,plant)];
    o.lean=lerp(.02,-.08,plant)+Math.sin(t*2.4)*.012;o.fF=[.07,0];o.fB=[lerp(-.1,-.03,plant),0];
    if(t>3.9){o.fB=[.02,Math.max(0,Math.sin((t-3.9)*3))*.0];o.mouth='ooh';fx.notes=true;o.tilt=.12+Math.sin(t*3)*.03}
    if(t>=5.02){const k=E.out(K(t,5.02,5.12));o.eyes='wide';o.mouth='o';o.tilt=lerp(o.tilt,-.5,k);o.lookUp=k;fx.notes=false;o.hatSq=1}
    o.handBOverride=[MX+s.g[0]*U-.015*U,GY-s.g[1]*U];o.handFOverride=[MX+s.g[0]*U+.035*U,GY-s.g[1]*U+.02*U]}
  // 4) buried
  if(t>=5.25){s.g=[.36,.78];s.b=[.42,-.06];s.load=0}
  if(t>=5.25&&t<6.55){o.hidden=true}
  // 5) bursts out, arms flung up, snow heap on his head
  if(t>=6.55&&t<6.85){const k=E.out(K(t,6.55,6.75));o.lean=lerp(0,-.06,k);o.hipH=.47+.05*Math.sin(K(t,6.55,6.85)*Math.PI);o.eyes='wide';o.mouth='o';o.armsUp=k;o.shoulderSnow=1;fx.cap=1}
  // 6) shakes it off like a wet dog
  if(t>=6.85&&t<7.75){const y=t-6.85,amp=Math.sin(K(t,6.85,7.75)*Math.PI);o.lean=Math.sin(y*38)*.2*amp;o.tilt=-Math.sin(y*38)*.35*amp;o.hipH=.46+Math.abs(Math.sin(y*38))*.01;
    o.eyes='squeeze';o.mouth='grit';o.armsUp=1-E.io(K(y,0,.25));o.shoulderSnow=1-K(y,0,.35);o.scarfFl=Math.sin(y*38)*amp*2;fx.shake=amp;fx.cap=1;o.hatOn=true}
  // 7) all clean, very proud... then the heap slides down his collar
  if(t>=7.75&&t<8.85){o.eyes=t<7.95?'open':'happy';o.mouth='smile';fx.cap=1;o.lean=-.02;o.tilt=.06;
    if(t>=7.95){const k=K(t,7.95,8.28);fx.cap=1;fx.capSlide=k}
    if(t>=8.28){const y=t-8.28;fx.cap=0;o.eyes='wide';o.mouth='o';o.hipH=.47+Math.sin(K(y,0,.22)*Math.PI)*.14;o.fF[1]=o.fB[1]=Math.sin(K(y,0,.22)*Math.PI)*.12;
      o.lean=-.04+Math.sin(y*60)*.03*K(y,.2,.25)*(1-K(y,.45,.57));o.armsStiff=1;fx.brr=y<.57;if(y>.22&&y<.57)o.eyes='squeeze',o.mouth='grit'}}
  // 8) sheepish grin, grabs the shovel, back to work
  if(t>=8.85){const k=E.io(K(t,8.85,9.3));o.eyes=t<9.5?'happy':'open';o.mouth='grin';o.tilt=-.05;o.lean=.03;o.reach=k;
    if(t>=9.5){const p=((t-9.5)/1.15)%1;const k2=E.io(K(t,9.5,9.9));const sh=shovelAt(p);s.g=[lerp(.36,sh.g[0],k2),lerp(.78,sh.g[1],k2)];s.b=[lerp(.42,sh.b[0],k2),lerp(-.06,sh.b[1],k2)];o.mouth='smile';o.reach=1;
      const[a,b,kk]=cyc(bodyKeys,p);o.lean=lerp(.03,lerp(a[1],b[1],kk),k2);o.hipH=lerp(.47,lerp(a[2],b[2],kk),k2);o.fF=[.12,0];o.fB=[-.1,0];s.load=0}}
  return{o,s,fx}}

/* ===== loop ===== */
/* the drawing pass for the village: same beats as anim-roofsnow.html, drawn on the overlay in painting px */
const ROOF={col:null};
const parts=[],chunks=[];let prevB=null;
function spray(x,y,vx,vy,r){parts.push({x,y,vx,vy,r,t:0})}
function bubble(c,x,y,s,txt,col){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,9,10.5,0,0,6.283);c.fill();c.stroke();
  c.fillStyle=col;c.font='700 14px Fredoka, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,1);c.restore()}
const S={mode:'idle',t:0,idleT:0,seen:0,next:8,hitBox:null,st:0,nextStroll:30,path:null,q:null};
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
const HOME_K=[MX,GY],STROLL_K={speed:38,len:260,pause:1.6};
function start(){if(S.mode==='gag'||S.mode==='stroll')return false;S.mode='gag';S.t=2.3;parts.length=0;chunks.length=0;prevB=null;return true}
function update(dt,visible){if(visible){S.seen+=dt}
  if(S.mode==='idle'){S.idleT=(S.idleT+dt)%2.3;S.t=S.idleT;if(visible&&S.seen>S.next){start();S.next=S.seen+55}
    else if(visible&&S.seen>S.nextStroll&&S.next-S.seen>20){S.nextStroll=S.seen+45;S.path=strollPath('kevin',HOME_K,STROLL_K.len);if(S.path){S.mode='stroll';S.st=0;S.t=0}}}
  else if(S.mode==='stroll'){S.st+=dt;S.t=0;S.q=strollState(S.path,S.st,STROLL_K.speed,STROLL_K.pause);if(S.q.done){S.mode='idle';S.idleT=0;S.q=null}}
  else{S.t+=dt;if(S.t>=LEN){S.mode='idle';S.idleT=0;S.t=0}}}
function draw(g,env){const {ts,dpr:D,dt}=env;const t=S.t;
  const a0=ts(0,GY),sc=(ts(1000,GY)[0]-a0[0])/1000;const Wg=()=>g.setTransform(D*sc,0,0,D*sc,D*a0[0],D*(a0[1]-GY*sc));
  const e0=ts(0,EAVE.y0),se=(ts(1000,EAVE.y0)[0]-e0[0])/1000;const We=()=>g.setTransform(D*se,0,0,D*se,D*e0[0],D*(e0[1]-EAVE.y0*se));
  const{o,s,fx}=pose(t);
  g.save();
  // the snow lip on the eave, in the roof's own colour
  let depth=0,droop=0,wob=0;
  if(t>=2.3&&t<3.3){depth=5*E.out(K(t,2.3,2.6));wob=Math.sin(t*30)*K(t,2.3,2.4)*(1-K(t,2.4,2.9))*2}
  if(t>=3.3&&t<3.9)depth=5;
  if(t>=3.9&&t<4.95){const k=K(t,3.9,4.95);depth=5+E.in2(k)*10;droop=E.in(k)*16;for(const c0 of[4.2,4.55,4.8])if(t>c0&&t<c0+.12)wob=Math.sin((t-c0)*80)*2.2*(1-(t-c0)/.12)}
  const fallT=t-4.95,FALL=.3;if(t>=4.95)depth=0;
  if(S.mode==='gag'){const f=g.filter;g.filter='none';We();cornice(g,depth,droop,wob);g.filter=f}
  Wg();
  // strolling: the shovel stays stuck in the snow at his spot; he walks off along his painted route (drawn at MX, shifted and mirrored)
  const walking=S.mode==='stroll'&&S.q;if(walking){drawShovel(g,[MX+.3*U,GY-.86*U],[MX+.33*U,GY+.03*U],0);const q=S.q;g.translate(q.x-MX,q.y-GY);if(q.dir<0){g.translate(MX,0);g.scale(-1,1);g.translate(-MX,0)}
    const ph=S.st*5.8,a=q.moving?1:0;o.fF=[.075*Math.sin(ph)*a+.06*(1-a),Math.max(0,Math.cos(ph))*.035*a];o.fB=[-.075*Math.sin(ph)*a-.06*(1-a),Math.max(0,-Math.cos(ph))*.035*a];
    o.hipH=.46-Math.abs(Math.sin(ph))*.015*a;o.lean=.04*a+.02;o.tilt=q.moving?0:Math.sin(S.st*1.3)*.12;o.eyes=(S.st%3.7)<.12?'shut':'open';o.mouth='smile';fx.notes=false;fx.release=false;s.load=0;
    const sw=Math.sin(ph)*.08*U*a;o.handBOverride=[MX-.1*U-sw,GY-.42*U];o.handFOverride=[MX+.12*U+sw,GY-.42*U]}
  g.save();g.fillStyle='rgba(80,100,150,.18)';const sw=t>=5.25&&t<6.55?.45*U:.22*U;g.beginPath();g.ellipse(MX+.03*U,GY+1.5,sw,sw*.17,0,0,6.283);g.fill();g.restore();
  const lc=g;const G=[MX+s.g[0]*U,GY-s.g[1]*U],B=[MX+s.b[0]*U,GY-s.b[1]*U];
  if(!o.hidden){
    // where the hands go
    let hB=[G[0]-.01*U,G[1]+.01*U],hF=[lerp(G[0],B[0],.48),lerp(G[1],B[1],.48)];
    if(o.handBOverride){hB=o.handBOverride;hF=o.handFOverride}
    if(t>=5.25){const sh=[MX,GY-.75*U];hB=[MX-.18*U,GY-.55*U];hF=[MX+.2*U,GY-.6*U];
      if(o.armsUp){hB=[lerp(hB[0],MX-.32*U,o.armsUp),lerp(hB[1],GY-1.08*U,o.armsUp)];hF=[lerp(hF[0],MX+.32*U,o.armsUp),lerp(hF[1],GY-1.12*U,o.armsUp)]}
      if(fx.shake){hB=[MX-.22*U+Math.sin(t*38)*.05*U,GY-.5*U];hF=[MX+.24*U+Math.sin(t*38)*.05*U,GY-.52*U]}
      if(o.armsStiff){hB=[MX-.12*U,GY-.42*U];hF=[MX+.14*U,GY-.42*U]}
      if(o.reach){hF=[lerp(MX+.16*U,G[0]+.02*U,o.reach),lerp(GY-.45*U,G[1]+.04*U,o.reach)];hB=[lerp(MX-.12*U,G[0]-.01*U,o.reach*(t>9.5?1:0)),lerp(GY-.45*U,G[1],o.reach*(t>9.5?1:0))];if(t>9.5){hB=[G[0]-.01*U,G[1]+.01*U];hF=[lerp(G[0],B[0],.48),lerp(G[1],B[1],.48)]}}}
    o.handB=hB;o.handF=hF;o.elbF=o.armsUp>.5?-1:1;
    const P=drawMan(lc,o);
    if(!walking)drawShovel(lc,G,B,s.load);drawArmFront(lc,P);
    // the heap of snow on his head, which slides off the back
    if(fx.cap){const ha=P.hatAnchor;const sl=fx.capSlide||0;const cx=ha[0]-sl*.22*U,cy=ha[1]-.13*U+sl*sl*.35*U;lc.save();lc.translate(cx,cy);lc.rotate(P.ha*.5-sl*1.2);lc.globalAlpha=1-K(sl,.75,1);
      snowHeap(lc,[[0,0,.13*U,.07*U,4],[.01*U,-.07*U,.09*U,.065*U,5],[-.005*U,-.13*U,.05*U,.045*U,6]]);lc.restore()}
    if(fx.notes){for(let i=0;i<2;i++){const k=((t*.7)+i*.5)%1;const nx=P.head[0]+.06*U+k*.25*U,ny=P.head[1]-.14*U-k*.3*U+Math.sin(k*9)*3;lc.save();lc.globalAlpha=Math.sin(k*Math.PI)*.9;lc.fillStyle=INK;lc.font='600 11px Fredoka, sans-serif';lc.fillText(i?'♪':'♫',nx,ny);lc.restore()}}
    if(t>=2.5&&t<3.3){const k=E.back(K(t,2.5,2.65));bubble(lc,P.head[0]+.14*U,P.head[1]-.28*U,k*(1-K(t,3.15,3.3)),'?','#2f5e8a')}
    if(t>=8.28&&t<8.9){const k=E.back(K(t,8.28,8.4));bubble(lc,P.head[0]+.15*U,P.head[1]-.3*U,k*(1-K(t,8.75,8.9)),'!','#c0392b')}
    if(fx.brr||fx.shake){const a=fx.shake||1;lc.save();lc.strokeStyle=INK;lc.lineWidth=1.1;lc.globalAlpha=.8*a;for(const sg of[-1,1])for(let i=0;i<3;i++){const x0=MX+sg*(.24+i*.03)*U,y0=GY-(.95-i*.12)*U;lc.beginPath();lc.moveTo(x0,y0);lc.quadraticCurveTo(x0+sg*.03*U,y0+.02*U+Math.sin(t*50+i)*1.5,x0,y0+.05*U);lc.stroke()}lc.restore()}
    if(fx.shake){for(let k=0;k<Math.round(dt*120*fx.shake);k++){const a=Math.random()*6.283;spray(MX+Math.cos(a)*.15*U,GY-(.45+Math.random()*.45)*U,Math.cos(a)*(80+Math.random()*90),-(30+Math.random()*90),.8+Math.random()*1.8)}}
    if(fx.release&&prevB){const vx=(B[0]-prevB[0])/Math.max(dt,1e-3),vy=(B[1]-prevB[1])/Math.max(dt,1e-3);for(let k=0;k<6;k++)spray(B[0]+(Math.random()-.5)*8,B[1]+(Math.random()-.5)*6,vx*.55+(Math.random()-.5)*40,vy*.55+(Math.random()-.5)*40,1+Math.random()*2.2)}
    if(fx.powder&&t<2.42&&Math.random()<.7)spray(MX+(Math.random()-.5)*14,EAVE.y1+4+Math.random()*30,(Math.random()-.5)*10,60,.8+Math.random()*1.2)}
  else{ // the heap he is buried in
    drawShovel(lc,G,B,0);
    const y=t-5.25;const land=E.el(K(y,0,.55));const sx=lerp(1.3,1,land),sy=lerp(.62,1,land);
    lc.save();lc.translate(MX,GY);lc.scale(sx,sy);lc.translate(-MX,-GY);
    const tr=y>1.25?Math.sin(y*70)*.012*U*K(y,1.25,1.3):0;lc.translate(tr,0);
    snowHeap(lc,[[-.4,.06,.17,.08],[.44,.05,.15,.07],[-.22,.17,.26,.19],[.25,.16,.26,.18],[.02,.3,.35,.25],[.12,.66,.21,.21],[-.06,.58,.25,.25],[.02,.9,.18,.16],[-.13,.8,.1,.09],[.07,1.05,.11,.09]].map(([x,y,rx,ry],i)=>[MX+x*U,GY-y*U,rx*U,ry*U,i]),1.25,.1);
    // the green pom-pom of his hat peeking out of the top
    if(y>.3){wc(lc,curly(MX+.03*U,GY-1.2*U,.03*U,.03*U,0,9,.0035*U),MAN.pom,{lw:1.1,dark:'rgba(120,90,60,.3)'})}
    // two eyes blink inside the heap
    if(y>.65){const k=E.back(K(y,.65,.8));const look=y>.95&&y<1.15?-1:y>=1.15?1:0;const blink=(y>1.0&&y<1.06)||(y>1.2&&y<1.26);
      for(const ex of[-.022,.038]){const x=MX+.04*U+ex*U,yy=GY-.86*U;lc.fillStyle='#2a2440';lc.beginPath();lc.ellipse(x,yy,.022*U*k,.026*U*k,0,0,6.283);lc.fill();
        if(!blink){lc.fillStyle='#fff';lc.beginPath();lc.ellipse(x,yy,.016*U*k,.02*U*k,0,0,6.283);lc.fill();lc.fillStyle='#24160e';lc.beginPath();lc.arc(x+look*.006*U,yy+.002*U,.008*U*k,0,6.283);lc.fill()}
        else{lc.strokeStyle=INK;lc.lineWidth=1.2;lc.beginPath();lc.moveTo(x-.014*U,yy);lc.lineTo(x+.014*U,yy);lc.stroke()}}}
    // the heap trembles just before he bursts out
    lc.restore();
    if(y<.05&&!parts.boom){parts.boom=1;for(let k=0;k<34;k++){const a=Math.PI+k/33*Math.PI;spray(MX+(Math.random()-.5)*.5*U,GY-.3*U-Math.random()*.7*U,Math.cos(a)*(70+Math.random()*130),Math.sin(a)*(60+Math.random()*120),1.2+Math.random()*2.6)}}}
  if(t<5.2)parts.boom=0;
  if(t>=4.95&&t<5.25){ // crack and fall: the slab stretches as it drops
    const k=clamp(fallT/FALL,0,1);/*lands at 5.25*/const dy=k*k*(GY-1.12*U-EAVE.y0-16);const st=1+k*.22;
    lc.save();lc.translate(MX,EAVE.y0+12+dy);lc.rotate(k*.08);lc.scale(1/Math.sqrt(st),st);slab(lc,EAVE.x1-EAVE.x0-6,34);lc.restore();
    if(fallT<.06&&Math.random()<.6)spray(lerp(EAVE.x0,EAVE.x1,Math.random()),eaveY(MX)+Math.random()*10,(Math.random()-.5)*30,30+Math.random()*50,.8+Math.random())}
  // burst: chunks of the heap fly outward
  if(t>=6.55&&!chunks.done){chunks.done=1;for(let k=0;k<8;k++){const a=-Math.PI*(.06+.88*k/7);chunks.push({x:MX+Math.cos(a)*.22*U,y:GY-.55*U+Math.sin(a)*.35*U,vx:Math.cos(a)*(150+Math.random()*90),vy:Math.sin(a)*(170+Math.random()*90),r:(.05+Math.random()*.06)*U,rot:Math.random()*6,t:0})}
    for(let k=0;k<30;k++){const a=Math.random()*6.283;spray(MX,GY-.6*U,Math.cos(a)*(60+Math.random()*120),Math.sin(a)*(60+Math.random()*120)-40,1+Math.random()*2.4)}}
  if(t<6.5)chunks.done=0,chunks.length=0;
  for(let i=chunks.length-1;i>=0;i--){const q=chunks[i];q.t+=dt;q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=dt*4;if(q.y>GY-q.r*.4){q.y=GY-q.r*.4;q.vy*=-.15;q.vx*=.3}
    const a=1-K(q.t,.7,1.1);if(a<=0){chunks.splice(i,1);continue}lc.save();lc.globalAlpha=a;snowLump(lc,q.x,q.y,q.r,q.r*.75,q.rot,1);lc.restore()}
  // the cap landing behind him after it goes down his collar: a little puff
  if(t>=8.28&&t<8.33&&!parts.collar){parts.collar=1;for(let k=0;k<10;k++)spray(MX-.08*U,GY-.75*U,-(20+Math.random()*50),-(20+Math.random()*60),1+Math.random()*1.6)}
  if(t<8.2)parts.collar=0;
  prevB=B;
  // snow spray on top
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;q.vy+=380*dt;q.vx*=Math.pow(.2,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>GY+2){q.y=GY+2;q.vy*=-.2;q.vx*=.4}
    const a=1-q.t/1.1;if(a<=0){parts.splice(i,1);continue}g.fillStyle=`rgba(150,172,210,${a*.45})`;g.beginPath();g.arc(q.x+.6,q.y+.8,q.r,0,6.283);g.fill();g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.fill()}
  g.restore();
  // tap box (CSS px): the man and the roof edge above him
  const p0=ts(MX-.35*U,EAVE.y0-10),p1=ts(MX+.45*U,GY+6);S.hitBox=[p0[0],p0[1],p1[0],p1[1]]}
function hit(x,y){const b=S.hitBox;if(!b||x<b[0]||x>b[2]||y<b[1]||y>b[3])return false;return start()?'start':'busy'}
function setRoof(rgb){ROOF.col=rgb}
window.ROOFSCENE={update,draw,hit,start,setRoof,S,EAVE,MX,GY};
})();
