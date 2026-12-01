/* Doors 5 and 8: Hot Cocoa Service (rhythm game in the dining car) and Ticket Punch (golden tickets).
   Loaded by a small loader at the end of doors.js. Everything is drawn in code in the village's ink-and-watercolour style,
   using the village paintings (day.jpg, dusk.jpg, village.jpg) for the views out of the train windows.
   The earlier versions of these two doors are kept in window.SPARE_GAMES. */
(function(){
if(window.__games58)return;window.__games58=true;
function boot(){
if(!window.GAMES||!window.GKIT){setTimeout(boot,60);return}
const {el,pic}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-Math.pow(1-clamp(t,0,1),3),easeIO=t=>{t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const TAU=Math.PI*2;
const css=`
.d58-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.8vmin,16px);text-align:center;padding:16px;z-index:4;pointer-events:none}
.d58-ov>*{pointer-events:auto}
.d58-card{background:rgba(255,248,232,.95);border-radius:22px;padding:clamp(14px,3vmin,30px) clamp(18px,4vmin,40px);box-shadow:0 10px 40px rgba(20,8,0,.45),inset 0 0 0 3px #e3c78a;max-width:min(560px,92%);color:#3b2414}
.d58-card h3{margin:0 0 .2em;font:400 clamp(26px,5.4vmin,52px)/1.05 var(--tag);color:#a8232f}
.d58-card p{margin:.3em 0 .8em;font-size:clamp(15px,2.4vmin,22px);line-height:1.35}
.d58-card .nm{font:400 clamp(40px,9vmin,90px)/1.1 "Great Vibes","IM Fell English SC",Georgia,serif;color:#7a4a0c;margin:.05em 0 .1em}
.d58-row{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.d58-bot{position:absolute;left:0;right:0;bottom:clamp(8px,2vmin,18px);display:flex;justify-content:center;gap:12px;z-index:4;pointer-events:none}
.d58-bot>*{pointer-events:auto}
.d58-pick{display:flex;gap:clamp(10px,2vmin,18px);flex-wrap:wrap;justify-content:center}
.d58-pick button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:min(240px,80vw);padding:.8em 1.2em;border:0;border-radius:18px;background:#fffaf0;color:#3b2414;box-shadow:0 5px 0 #c9a868;cursor:pointer;font:600 clamp(17px,2.8vmin,26px)/1.1 var(--ui)}
.d58-pick button small{font:500 clamp(12px,1.9vmin,16px)/1.25 var(--ui);color:#7a5a30;max-width:16em}
.d58-pick kbd{display:inline-grid;place-items:center;min-width:1.9em;height:1.9em;margin:2px 6px;border-radius:9px;background:#3b2414;color:#fff3d6;font:700 clamp(20px,3.4vmin,30px)/1 var(--ui);box-shadow:0 4px 0 #1c0f06}
.d58-pick .keys{display:flex;align-items:center;gap:4px;font:600 clamp(13px,2vmin,17px)/1 var(--ui);color:#7a5a30;margin:4px 0 2px}
.d58-pick button:focus-visible{outline:3px solid #2f6fd0;outline-offset:3px}
`;const st=document.createElement('style');st.textContent=css;document.head.append(st);
if(!document.querySelector('link[data-d58]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.d58=1;l.href='https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';document.head.append(l)}

/* ================= painted toolkit: watercolour washes, wobbly ink lines, paper grain ================= */
function rng(seed){let s=(seed|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%1000003)/1000003}}
function hex(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]}
function shade(h,k){const c=hex(h).map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k));return`rgb(${c[0]},${c[1]},${c[2]})`}
function rgba(h,a){const c=hex(h);return`rgba(${c[0]},${c[1]},${c[2]},${a})`}
const DPR=()=>Math.min(2,devicePixelRatio||1);
function off(w,h,d=DPR()){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*d));c.height=Math.max(1,Math.ceil(h*d));const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);c.cw=w;c.ch=h;return{c,g}}
let GRAIN=null;
function grainCanvas(){if(GRAIN)return GRAIN;const N=256,{c,g}=off(N,N,1);g.fillStyle='#fff';g.fillRect(0,0,N,N);const r=rng(11);
  for(let i=0;i<70;i++){const x=r()*N,y=r()*N,rad=8+r()*46,a=.05+r()*.09;for(const dx of[-N,0,N])for(const dy of[-N,0,N]){const gr=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,rad);gr.addColorStop(0,`rgba(110,80,50,${a})`);gr.addColorStop(1,'rgba(110,80,50,0)');g.fillStyle=gr;g.fillRect(x+dx-rad,y+dy-rad,rad*2,rad*2)}}
  const id=g.getImageData(0,0,N,N),d=id.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*30;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);GRAIN=c;return c}
const patCache=new WeakMap();function grainPat(ctx){let p=patCache.get(ctx);if(!p){p=ctx.createPattern(grainCanvas(),'repeat');patCache.set(ctx,p)}return p}
/* shapes as point lists */
function ellP(cx,cy,rx,ry,n=28,rot=0,a0=0,a1=TAU){const o=[],full=Math.abs(a1-a0-TAU)<1e-6;const m=full?n:n+1;for(let i=0;i<m;i++){const a=a0+(a1-a0)*i/n;const x=Math.cos(a)*rx,y=Math.sin(a)*ry;o.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)])}return o}
function polyP(pts,seg=14){const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/seg));for(let k=0;k<n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}return o}
function rectP(x,y,w,h,r=0,seg=14){if(!r)return polyP([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],seg);const o=[];const c=[[x+w-r,y+r,-Math.PI/2],[x+w-r,y+h-r,0],[x+r,y+h-r,Math.PI/2],[x+r,y+r,Math.PI]];
  c.forEach(([cx,cy,a],i)=>{for(let k=0;k<=6;k++){const t=a+k/6*Math.PI/2;o.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r])}const n=c[(i+1)%4];const ex=cx+Math.cos(a+Math.PI/2)*r,ey=cy+Math.sin(a+Math.PI/2)*r,nx=n[0]+Math.cos(n[2])*r,ny=n[1]+Math.sin(n[2])*r;const L=Math.hypot(nx-ex,ny-ey),m=Math.max(1,Math.round(L/seg));for(let k=1;k<m;k++)o.push([lerp(ex,nx,k/m),lerp(ey,ny,k/m)])});return o}
/* a curly, cloud-like outline (fur, snow, whipped cream) */
function curlyP(cx,cy,rx,ry,bumps=12,depth=.18,seed=1){const r=rng(seed),o=[];for(let i=0;i<bumps;i++){const a0=i/bumps*TAU,a1=(i+1)/bumps*TAU,amp=depth*(.7+r()*.6);for(let k=0;k<=5;k++){const a=lerp(a0,a1,k/5),b=1+amp*Math.sin(k/5*Math.PI);o.push([cx+Math.cos(a)*rx*b,cy+Math.sin(a)*ry*b])}}return o}
function toPath(pts,closed=true,wob=1,seed=3){const r=rng(seed),p=new Path2D(),q=pts.map(([x,y])=>[x+(r()-.5)*wob,y+(r()-.5)*wob]);const n=q.length;if(n<2)return p;
  if(!closed){p.moveTo(q[0][0],q[0][1]);for(let i=1;i<n-1;i++){const mx=(q[i][0]+q[i+1][0])/2,my=(q[i][1]+q[i+1][1])/2;p.quadraticCurveTo(q[i][0],q[i][1],mx,my)}p.lineTo(q[n-1][0],q[n-1][1]);return p}
  const m=i=>q[(i+n)%n];p.moveTo((m(0)[0]+m(1)[0])/2,(m(0)[1]+m(1)[1])/2);for(let i=1;i<=n;i++){const a=m(i),b=m(i+1);p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}p.closePath();return p}
function bbox(pts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of pts){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}return[x0,y0,x1-x0,y1-y0]}
const INK='#3a2416';
/* one watercolour wash: flat colour, light bloom, shadow side, pigment pooling at the edge, paper grain, then an ink outline */
function paint(ctx,pts,col,o={}){const seed=o.seed||((pts.length*131+Math.round(pts[0][0]*7+pts[0][1]*13))|0);const p=o.path||toPath(pts,true,o.wob??1.1,seed);const [bx,by,bw,bh]=bbox(pts);const al=o.alpha??1;
  ctx.save();ctx.globalAlpha=al;ctx.fillStyle=col;ctx.fill(p);ctx.clip(p);
  if(o.light!==false){const lx=bx+bw*(o.lx??.32),ly=by+bh*(o.ly??.22),rr=Math.max(bw,bh)*.85;const g=ctx.createRadialGradient(lx,ly,0,lx,ly,rr);g.addColorStop(0,`rgba(255,250,232,${o.lightA??.38})`);g.addColorStop(1,'rgba(255,250,232,0)');ctx.fillStyle=g;ctx.fillRect(bx,by,bw,bh)}
  if(o.shadow!==false){const g=ctx.createLinearGradient(bx,by,bx+bw*.25,by+bh);g.addColorStop(.45,'rgba(40,20,40,0)');g.addColorStop(1,`rgba(40,20,40,${o.shadowA??.26})`);ctx.fillStyle=g;ctx.fillRect(bx,by,bw,bh)}
  const e=o.edge??Math.max(2,Math.min(bw,bh)*.08);ctx.strokeStyle=shade(col,-.4);ctx.globalAlpha=.22*al;ctx.lineWidth=e*2.4;ctx.stroke(p);ctx.globalAlpha=.32*al;ctx.lineWidth=e;ctx.stroke(p);
  ctx.globalAlpha=(o.grainA??.55)*al;ctx.globalCompositeOperation='multiply';ctx.fillStyle=grainPat(ctx);ctx.fill(p);
  ctx.restore();if(o.ink!==0)ink(ctx,p,o.ink??1.6,o.inkCol);return p}
function ink(ctx,p,w=1.6,col=INK,a=.88){ctx.save();ctx.strokeStyle=col;ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=a;ctx.lineWidth=w;ctx.stroke(p);ctx.globalAlpha=a*.35;ctx.lineWidth=w*.5;ctx.translate(w*.35,w*.25);ctx.stroke(p);ctx.restore()}
function line(ctx,pts,w=1.6,col=INK,seed=5,wob=.8){ink(ctx,toPath(pts,false,wob,seed),w,col)}
/* a thick inked stroke (arms, twigs, handles): dark outline then colour on top */
function limb(ctx,pts,w,col,inkW=1.5){const p=toPath(pts,false,.4,9);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.globalAlpha=.9;ctx.lineWidth=w+inkW*2;ctx.stroke(p);ctx.globalAlpha=1;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(p);ctx.strokeStyle='rgba(255,250,232,.28)';ctx.lineWidth=w*.35;ctx.translate(-w*.15,-w*.15);ctx.stroke(p);ctx.restore()}
function dot(ctx,x,y,r,col=INK){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function glow(ctx,x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
/* lettering in the painting's serif with an ink edge */
function letter(ctx,t,x,y,size,col='#fff3c4',o={}){ctx.save();ctx.font=`${o.weight||400} ${size}px ${o.font||'"IM Fell English SC", Georgia, serif'}`;ctx.textAlign=o.align||'center';ctx.textBaseline='middle';ctx.lineJoin='round';
  if(o.ls){try{ctx.letterSpacing=o.ls+'px'}catch(e){}}if(o.stroke!==false){ctx.lineWidth=o.lw||Math.max(2,size*.14);ctx.strokeStyle=o.stroke||INK;ctx.globalAlpha=o.alpha??1;ctx.strokeText(t,x,y)}ctx.globalAlpha=o.alpha??1;ctx.fillStyle=col;ctx.fillText(t,x,y);ctx.restore()}
function paperOverlay(ctx,w,h,a=.35){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a;ctx.fillStyle=grainPat(ctx);ctx.fillRect(0,0,w,h);ctx.restore()}
function vignette(ctx,w,h,a=.45){const g=ctx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.5,Math.hypot(w,h)*.62);g.addColorStop(0,'rgba(30,12,4,0)');g.addColorStop(1,`rgba(30,12,4,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
/* which village painting matches the family's clock */
function sceneryName(){const h=new Date().getHours()+new Date().getMinutes()/60;return h>=8&&h<15.5?'day.jpg':(h>=15.5&&h<17.5)||(h>=6.5&&h<8)?'dusk.jpg':'village.jpg'}
/* the view from a moving train: the painting scrolls past, tiled with mirrored copies so it never ends */
function scenery(ctx,im,x,y,w,h,scroll,band=[.05,.62]){if(!im.complete||!im.naturalWidth){ctx.fillStyle='#24345e';ctx.fillRect(x,y,w,h);return}
  const sy=im.naturalHeight*band[0],sh=im.naturalHeight*(band[1]-band[0]);const s=h/sh,tw=im.naturalWidth*s;let ox=-(((scroll%(tw*2))+tw*2)%(tw*2));
  for(let k=0;ox+k*tw<w;k++){const dx=x+ox+k*tw;if(dx+tw<x)continue;if(k%2===0)ctx.drawImage(im,0,sy,im.naturalWidth,sh,dx,y,tw+1,h);else{ctx.save();ctx.translate(dx+tw,y);ctx.scale(-1,1);ctx.drawImage(im,0,sy,im.naturalWidth,sh,0,0,tw+1,h);ctx.restore()}}}

/* ---- our own painted winter landscape for the train windows (three parallax layers, seamless) ---- */
function skyMode(){const h=new Date().getHours()+new Date().getMinutes()/60;return h>=8&&h<15.5?'day':(h>=15.5&&h<17.5)||(h>=6.5&&h<8)?'dusk':'night'}
const PAL={day:{sky:['#8fb7dd','#cfe2f0','#f3eee4'],far:'#b9c9df',mid:'#8fa7c4',pine:'#3d6b5a',snow:'#f6f4ee',near:'#eef0f2',win:'#ffe2a0',moon:null,sun:'#fff6d8',stars:0},
  dusk:{sky:['#5b5f9e','#d98ea0','#f6c99a'],far:'#a58fb5',mid:'#7b78a6',pine:'#2f4f52',snow:'#f1e2e4',near:'#efe3e6',win:'#ffd27a',moon:'#fff3d6',sun:null,stars:.4},
  night:{sky:['#101c44','#25356b','#4a5a8a'],far:'#3b4f80',mid:'#2c3f6c',pine:'#1b3138',snow:'#c9d6ec',near:'#dbe4f2',win:'#ffd27a',moon:'#fff7dc',sun:null,stars:1}};
function Landscape(H,mode=skyMode()){const p=PAL[mode],TW=Math.round(H*2.6),rr=rng(77);
  const wave=(x,amps)=>amps.reduce((s,[a,k,ph])=>s+a*Math.sin(x/TW*TAU*k+ph),0);
  function layer(fn){const L=off(TW,H,1);fn(L.g);return L.c}
  const ridge=(g,base,amps,col,inkA=.6,snowCap=0)=>{const pts=[];for(let x=0;x<=TW;x+=TW/90)pts.push([x,H*(base+wave(x,amps))]);const poly=[...pts,[TW,H+5],[0,H+5]];
    const pth=new Path2D();pth.moveTo(poly[0][0],poly[0][1]);poly.forEach(q=>pth.lineTo(q[0],q[1]));pth.closePath();g.save();g.fillStyle=col;g.fill(pth);g.clip(pth);
    const gr=g.createLinearGradient(0,H*(base-.1),0,H);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(30,20,50,.18)');g.fillStyle=gr;g.fillRect(0,0,TW,H);g.globalCompositeOperation='multiply';g.globalAlpha=.4;g.fillStyle=grainPat(g);g.fillRect(0,0,TW,H);g.restore();
    const ln=new Path2D();pts.forEach((q,i)=>i?ln.lineTo(q[0],q[1]):ln.moveTo(q[0],q[1]));ink(g,ln,Math.max(1,H*.004),INK,inkA);return pts};
  const pine=(g,x,y,s,col)=>{for(const dx of[-TW,0,TW]){const X=x+dx;if(X<-s||X>TW+s)continue;const pts=[[X,y-s]];for(let k=1;k<=3;k++){const yy=y-s+s*k*.3,ww=s*(.16+k*.1);pts.push([X+ww,yy],[X+ww*.45,yy-s*.05])}pts.push([X+s*.08,y],[X-s*.08,y]);for(let k=3;k>=1;k--){const yy=y-s+s*k*.3,ww=s*(.16+k*.1);pts.push([X-ww*.45,yy-s*.05],[X-ww,yy])}
      paint(g,pts,col,{ink:Math.max(.8,s*.025),edge:Math.max(1,s*.04),light:false,grainA:.5,wob:s*.02});for(let k=1;k<=3;k++){const yy=y-s+s*k*.3,ww=s*(.16+k*.1);line(g,[[X-ww*.8,yy-s*.02],[X,yy-s*.09],[X+ww*.8,yy-s*.02]],Math.max(1.2,s*.05),p.snow,k)}}};
  const cottage=(g,x,y,s)=>{for(const dx of[-TW,0,TW]){const X=x+dx;if(X<-s*2||X>TW+s*2)continue;paint(g,rectP(X-s*.5,y-s*.55,s,s*.55,0,s*.3),'#8a5a3a',{ink:Math.max(.8,s*.03),edge:s*.05,light:false});
      paint(g,polyP([[X-s*.62,y-s*.5],[X,y-s*1.0],[X+s*.62,y-s*.5]],s*.3),p.snow,{ink:Math.max(.8,s*.03),edge:s*.04,light:false});
      g.save();g.globalCompositeOperation='lighter';glow(g,X-s*.2,y-s*.3,s*.35,p.win,.35);glow(g,X+s*.2,y-s*.3,s*.35,p.win,.35);g.restore();g.fillStyle=p.win;g.fillRect(X-s*.28,y-s*.38,s*.14,s*.14);g.fillRect(X+s*.14,y-s*.38,s*.14,s*.14);
      paint(g,rectP(X+s*.22,y-s*1.0,s*.12,s*.28,0,s*.3),'#7a3a2a',{ink:Math.max(.7,s*.025),light:false})}};
  const far=layer(g=>{ridge(g,.5,[[.06,2,1],[.035,5,2],[.015,11,.3]],p.far,.35);for(let i=0;i<55;i++){const x=rr()*TW,y=H*(.5+wave(x,[[.06,2,1],[.035,5,2],[.015,11,.3]]))+H*.02;pine(g,x,y,H*(.05+rr()*.03),shade(p.far,-.25))}});
  const mid=layer(g=>{const A=[[.05,3,4],[.03,7,1],[.012,13,2]];const pts=ridge(g,.66,A,p.mid,.5);for(let i=0;i<34;i++){const x=rr()*TW,y=H*(.66+wave(x,A))+H*.03;pine(g,x,y,H*(.1+rr()*.06),p.pine)}
    for(let i=0;i<3;i++){const x=TW*(i+.3)/3,y=H*(.66+wave(x,A))+H*.06;cottage(g,x,y,H*.08)}});
  const near=layer(g=>{const A=[[.025,4,0],[.015,9,1]];ridge(g,.86,A,p.near,.6);for(let i=0;i<9;i++){const x=TW*(i+rr()*.6)/9,y=H*(.86+wave(x,A))+H*.06;pine(g,x,y,H*(.26+rr()*.12),shade(p.pine,-.1))}
    for(let i=0;i<6;i++){const x=TW*(i+.5)/6,y=H*(.86+wave(x,A))+H*.02;for(const dx of[-TW,0,TW]){limb(g,[[x+dx,y],[x+dx,y-H*.2]],Math.max(2,H*.012),'#5a3a24',1);limb(g,[[x+dx-H*.04,y-H*.18],[x+dx+H*.04,y-H*.18]],Math.max(1.5,H*.008),'#5a3a24',1)}}});
  const stars=[];for(let i=0;i<70;i++)stars.push([rr(),rr()*.5,rr()]);
  return{H,TW,sky0:p.sky[0],draw(ctx,x,y,w,h,scroll,t=0,mpos=[.78,.2]){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();const s=h/H;
    const g=ctx.createLinearGradient(0,y,0,y+h*.8);g.addColorStop(0,p.sky[0]);g.addColorStop(.6,p.sky[1]);g.addColorStop(1,p.sky[2]);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    if(p.stars)stars.forEach(([sx,sy,k])=>{ctx.globalAlpha=p.stars*(.4+.6*Math.abs(Math.sin(t*1.5+k*9)));dot(ctx,x+sx*w,y+sy*h,.6+k*1.1,'#fff')});ctx.globalAlpha=1;
    const orb=p.moon||p.sun;if(orb){const mx=x+w*mpos[0],my=y+h*mpos[1],mr=h*.07;glow(ctx,mx,my,mr*4,orb,.35);dot(ctx,mx,my,mr,orb);if(p.moon){ctx.fillStyle=rgba(p.sky[0],.9);ctx.beginPath();ctx.arc(mx+mr*.45,my-mr*.2,mr*.85,0,TAU);ctx.fill()}}
    [[far,.18],[mid,.45],[near,1]].forEach(([c,k])=>{const tw=TW*s;let ox=-((scroll*k)%tw+tw)%tw;for(;ox<w;ox+=tw)ctx.drawImage(c,x+ox,y,tw+1,h)});
    ctx.restore()}}}

/* ================= sound: a tiny synth on the page's audio context ================= */
function Sound(api){let a=null;try{a=typeof audio==='function'?audio():null}catch(e){}if(!a)return{ok:false,now:()=>performance.now()/1000,osc(){},noise(){},a:null};
  const master=a.createGain();master.gain.value=.9;master.connect(a.destination);
  const live=new Set();
  if(!a.__nb){const n=a.sampleRate*1.2|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;a.__nb=b}
  const S={ok:true,a,master,now:()=>a.currentTime,
    osc(f,t,d,v,type='sine',bend=0){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(bend)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*bend),t+d);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.05);live.add(o);o.onended=()=>live.delete(o)},
    noise(t,d,v,type='lowpass',freq=1000,q=1,sweep=0){const s=a.createBufferSource();s.buffer=a.__nb;s.loop=true;const f=a.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t);if(sweep)f.frequency.exponentialRampToValueAtTime(Math.max(30,freq*sweep),t+d);f.Q.value=q;const g=a.createGain();
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(f).connect(g).connect(master);s.start(t,Math.random()*.8);s.stop(t+d+.05);live.add(s);s.onended=()=>live.delete(s)},
    stop(){try{master.gain.cancelScheduledValues(a.currentTime);master.gain.setValueAtTime(0,a.currentTime)}catch(e){}live.forEach(n=>{try{n.stop()}catch(e){}});live.clear();setTimeout(()=>{try{master.disconnect()}catch(e){}},80)}};
  return S}
function watchStop(C,snd){const id=setInterval(()=>{if(!C.c.isConnected){clearInterval(id);snd.stop&&snd.stop()}},400)}
const mf=m=>440*Math.pow(2,(m-69)/12);

/* ==========================================================================================
   DOOR 8: TICKET PUNCH
   One golden ticket per person. Each hides a word punched in holes; take turns punching the
   glowing spots, shout your guess, and see who reads theirs with the fewest holes.
   Each word describes that person (picked by Hudson). Letters, spaces and ! work; up to about 11 letters.
   ========================================================================================== */
const TICKETS=[
  {name:'Hudson',  word:'CURIOUS'},
  {name:'Sterling',word:'COURAGEOUS'},
  {name:'Jasper',  word:'DRIVEN'},
  {name:'Bowen',   word:'CREATIVE'},
  {name:'Mattia',  word:'CONFIDENT'},
  {name:'Kevin',   word:'DEPENDABLE'},  // Dad
  {name:'Cali',    word:'SELFLESS'},    // Mom
];
window.D58_TICKETS=TICKETS;
const doorDay=()=>{const m=(document.getElementById('gEb')||{}).textContent;const d=m&&m.match(/December (\d+)/);return d?d[1]:'6'};

/* the conductor: big round head, dot eyes, bushy mustache, navy cap with a gold band */
function drawConductor(g,S,mood='happy'){const cx=S*.5,cy=S*.46,hr=S*.25;
  paint(g,ellP(cx,S*1.02,S*.42,S*.36,30),'#2c3d6b',{ink:S*.012,edge:S*.03});
  line(g,[[cx,S*.7],[cx,S]],S*.008);[.8,.9].forEach(y=>{dot(g,cx-S*.07,S*y,S*.018,'#e8b33a');dot(g,cx+S*.07,S*y,S*.018,'#e8b33a')});
  paint(g,polyP([[cx-S*.1,S*.66],[cx+S*.1,S*.66],[cx+S*.06,S*.76],[cx-S*.06,S*.76]],8),'#f4efe2',{ink:S*.008});
  paint(g,ellP(cx-hr*.98,cy+hr*.1,hr*.18,hr*.24,16),'#f0c49c',{ink:S*.01});paint(g,ellP(cx+hr*.98,cy+hr*.1,hr*.18,hr*.24,16),'#f0c49c',{ink:S*.01});
  paint(g,ellP(cx,cy,hr,hr*1.02,36),'#f6d2ad',{ink:S*.012,edge:S*.03});
  glow(g,cx-hr*.55,cy+hr*.32,hr*.28,'#f08a7a',.45);glow(g,cx+hr*.55,cy+hr*.32,hr*.28,'#f08a7a',.45);
  if(mood==='wink'){line(g,[[cx-hr*.45,cy-hr*.02],[cx-hr*.3,cy-hr*.08],[cx-hr*.15,cy-hr*.02]],S*.012)}else dot(g,cx-hr*.32,cy-hr*.04,hr*.085);
  dot(g,cx+hr*.32,cy-hr*.04,hr*.085);dot(g,cx-hr*.29,cy-hr*.08,hr*.03,'#fff');dot(g,cx+hr*.35,cy-hr*.08,hr*.03,'#fff');
  paint(g,ellP(cx,cy+hr*.2,hr*.13,hr*.11,14),'#eeb08c',{ink:S*.008,light:false});
  if(mood!=='quiet')paint(g,ellP(cx,cy+hr*.66,hr*.12,hr*.1,14,0,0,Math.PI),'#a8323a',{ink:S*.008,light:false});
  paint(g,polyP([[cx,cy+hr*.3],[cx-hr*.22,cy+hr*.28],[cx-hr*.48,cy+hr*.42],[cx-hr*.56,cy+hr*.58],[cx-hr*.36,cy+hr*.52],[cx-hr*.12,cy+hr*.5],[cx,cy+hr*.45],[cx+hr*.12,cy+hr*.5],[cx+hr*.36,cy+hr*.52],[cx+hr*.56,cy+hr*.58],[cx+hr*.48,cy+hr*.42],[cx+hr*.22,cy+hr*.28]],6),'#d9d4cc',{ink:S*.009,edge:S*.008});
  paint(g,ellP(cx,cy+hr*.2,hr*.13,hr*.11,14),'#eeb08c',{ink:S*.008,light:false});
  /* cap */
  paint(g,polyP([[cx-hr*1.02,cy-hr*.42],[cx-hr*.9,cy-hr*1.05],[cx+hr*.9,cy-hr*1.05],[cx+hr*1.02,cy-hr*.42]],10),'#24345e',{ink:S*.012});
  paint(g,rectP(cx-hr*1.04,cy-hr*.62,hr*2.08,hr*.24,hr*.05,10),'#e8b33a',{ink:S*.01});
  paint(g,ellP(cx,cy-hr*.36,hr*1.12,hr*.16,24,0,0,Math.PI),'#1a2648',{ink:S*.01});
  paint(g,ellP(cx,cy-hr*.82,hr*.14,hr*.14,14),'#f5d36a',{ink:S*.008})}
/* the brass ticket punch, lying along +x with the punch die at the origin; gap opens the jaws */
function drawPunch(g,P,gap){const brass='#d7a640',dark='#8a5a14';
  limb(g,[[P*.3,-gap*.4],[P*.6,-P*.07],[P*1.05,-P*.12]],P*.07,brass,P*.01);limb(g,[[P*.3,gap*.4],[P*.6,P*.08],[P*1.05,P*.15]],P*.07,brass,P*.01);
  limb(g,[[P*.78,-P*.1],[P*1.08,-P*.125]],P*.085,'#b8323c',P*.01);limb(g,[[P*.78,P*.115],[P*1.08,P*.155]],P*.085,'#b8323c',P*.01);
  paint(g,rectP(-P*.08,gap*.5+P*.005,P*.42,P*.085,P*.03,8),shade(brass,-.08),{ink:P*.01,edge:P*.012});
  paint(g,rectP(-P*.08,-gap*.5-P*.09,P*.42,P*.09,P*.03,8),brass,{ink:P*.01,edge:P*.012});
  paint(g,rectP(-P*.028,-gap*.5-P*.02,P*.056,P*.03,P*.01,4),'#e9e2cf',{ink:P*.008,light:false});
  paint(g,ellP(P*.31,0,P*.05,P*.05,14),dark,{ink:P*.009});dot(g,P*.31,0,P*.016,'#f5d36a');
  g.fillStyle='rgba(255,250,232,.45)';g.fillRect(-P*.05,-gap*.5-P*.08,P*.3,P*.015)}

const G8={title:'Ticket Punch',type:'Guessing',icon:'star',startLabel:'Tickets, please!',againLabel:'Punch again',
 how:'Everyone in the family has their own golden ticket, with a hidden word that describes them, picked by Hudson. Take turns punching the glowing spots: ka-CHUNK! The light shines through the holes, and the word slowly appears. Shout your guess as soon as you can read it, then press “I know it!”. Whoever reads their word with the fewest holes wins the Sharp Eyes award.',
 start(api){const C=api.canvas(),ctx=C.ctx,snd=Sound(api);api.on(window,'pagehide',()=>snd.stop&&snd.stop());const cleanStop=()=>snd.stop&&snd.stop();watchStop(C,snd);
  const people=TICKETS.filter(t=>t&&t.name&&t.word);let idx=0,phase='hand',T=0,shake=0,pt=null,tk=null,lits=[],chad=[],results=[],collected=[],streak=0,lastPunch=-9,toolX=0,toolY=0,toolClose=0,reveal=null,stamp=null,flyT=0,bub=null,ov=null,bot=null,selLit=0;
  let land=null;let L=null,bgC=null,conC=null,punO=null,punC=null;
  /* -------- layout -------- */
  function layout(){const w=C.w,h=C.h,port=w/h<.85;const asp=port?1.62:2.3;let tw=Math.min(w*(port?.92:.84),h*(port?.5:.62)*asp);const th=tw/asp;const cx=w/2,cy=h*(port?.44:.46);
    const win={x:w*.035,y:h*.05,w:w*.93,h:h*.8};const P=Math.min(th*.8,Math.min(w,h)*.34);if(!land||Math.abs(land.H-h*.8)>40)land=Landscape(Math.round(h*.8));L={w,h,port,tw,th,cx,cy,win,P,S:Math.min(w,h)*(port?.36:.4)};
    /* wall, window frame, curtains, sill: painted once */
    const B=off(w,h),g=B.g;const wood='#6b2f1c';g.fillStyle=wood;g.fillRect(0,0,w,h);
    for(let x=-20,i=0;x<w+40;x+=Math.max(60,w*.09),i++){paint(g,rectP(x+4,-10,Math.max(60,w*.09)-8,h+20,6,40),i%2?'#74351f':'#6a2d1a',{ink:1.2,edge:6,grainA:.7,seed:30+i,light:false})}
    const {x:wx,y:wy,w:ww,h:wh}=win,ar=Math.min(ww*.18,wh*.22);const winPts=[[wx,wy+wh],[wx,wy+ar],[wx+ar*.3,wy+ar*.3],[wx+ar,wy],[wx+ww-ar,wy],[wx+ww-ar*.3,wy+ar*.3],[wx+ww,wy+ar],[wx+ww,wy+wh]];
    const wp=toPath(winPts,true,0,1);L.winPath=wp;L.winPts=winPts;
    g.save();g.globalCompositeOperation='destination-out';g.fill(wp);g.restore();
    /* frost and glass sheen live on the glass, under the frame */
    g.save();g.clip(wp);[[wx,wy],[wx+ww,wy],[wx,wy+wh],[wx+ww,wy+wh]].forEach(([x,y],i)=>{const r=Math.min(ww,wh)*(.22+i%2*.05);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(240,248,255,.55)');gr.addColorStop(.5,'rgba(240,248,255,.18)');gr.addColorStop(1,'rgba(240,248,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)});
      g.globalAlpha=.07;g.fillStyle='#fff';g.beginPath();g.moveTo(wx+ww*.12,wy+wh);g.lineTo(wx+ww*.3,wy);g.lineTo(wx+ww*.36,wy);g.lineTo(wx+ww*.18,wy+wh);g.fill();g.beginPath();g.moveTo(wx+ww*.58,wy+wh);g.lineTo(wx+ww*.72,wy);g.lineTo(wx+ww*.75,wy);g.lineTo(wx+ww*.61,wy+wh);g.fill();g.restore();
    const fw=Math.max(10,Math.min(w,h)*.028);const fr=new Path2D();fr.addPath(toPath(winPts.map(([x,y])=>[x+(x<wx+ww/2?-fw:fw),y+(y<wy+wh/2?-fw:fw*.6)]),true,0,1));fr.addPath(wp);
    g.save();g.fillStyle='#8a5530';g.fill(fr,'evenodd');g.clip(fr,'evenodd');g.globalCompositeOperation='multiply';g.globalAlpha=.7;g.fillStyle=grainPat(g);g.fillRect(0,0,w,h);g.restore();ink(g,wp,1.8);ink(g,toPath(winPts.map(([x,y])=>[x+(x<wx+ww/2?-fw:fw),y+(y<wy+wh/2?-fw:fw*.6)]),true,0,1),1.6);
    g.save();g.strokeStyle='#e0b85a';g.globalAlpha=.8;g.lineWidth=Math.max(1.5,fw*.18);g.stroke(toPath(winPts.map(([x,y])=>[x+(x<wx+ww/2?-fw*.5:fw*.5),y+(y<wy+wh/2?-fw*.5:fw*.3)]),true,0,1));g.restore();
    /* curtains */
    [0,1].forEach(side=>{const cw=Math.max(34,w*.085),x0=side?w-cw*1.05:-cw*.05;const pts=side?[[x0+cw*.2,-5],[w+5,-5],[w+5,h*.9],[x0+cw*.5,h*.9],[x0+cw*.62,h*.5],[x0+cw*.1,h*.3]]:[[-5,-5],[x0+cw*.85,-5],[x0+cw*.95,h*.3],[x0+cw*.42,h*.5],[x0+cw*.55,h*.9],[-5,h*.9]];
      paint(g,polyP(pts,20),'#9b1f2c',{ink:1.6,edge:10,seed:70+side,lightA:.25});
      for(let k=1;k<4;k++){const fx=side?x0+cw*(.3+k*.18):x0+cw*(.7-k*.18);line(g,[[fx,0],[fx+(side?-1:1)*cw*.05,h*.2],[fx+(side?1:-1)*cw*.02,h*.45],[fx,h*.88]],1.1,'#5a0e16',80+k+side*9)}
      const ty=h*.45,tx=side?x0+cw*.56:x0+cw*.46;paint(g,rectP(tx-cw*.38,ty-cw*.09,cw*.76,cw*.18,cw*.06,8),'#e2b042',{ink:1.4});paint(g,polyP([[tx-cw*.07,ty+cw*.08],[tx+cw*.07,ty+cw*.08],[tx+cw*.12,ty+cw*.5],[tx-cw*.12,ty+cw*.5]],8),'#e2b042',{ink:1.3})});
    /* curtain rail and valance */
    paint(g,rectP(-5,-6,w+10,Math.max(16,h*.04),4,30),'#7a1824',{ink:1.4,edge:6,seed:91});for(let x=0;x<w;x+=Math.max(18,w*.03))paint(g,ellP(x+8,Math.max(16,h*.04)-2,Math.max(9,w*.015),Math.max(6,h*.012),12,0,0,Math.PI),'#e2b042',{ink:1,light:false,edge:2});
    /* the sill, with a mug of cocoa on it */
    const sy=wy+wh+fw*.4;paint(g,rectP(-6,sy,w+12,h-sy+8,6,30),'#5a2614',{ink:1.6,edge:8,seed:93});paint(g,rectP(-6,sy-2,w+12,Math.max(8,h*.022),4,30),'#8a4a28',{ink:1.4,edge:3,seed:94});
    const ms=Math.min(w,h)*.07;drawMug(g,w*(L.port?.86:.9),sy+2,ms,true);
    vignette(g,w,h,.5);bgC=B.c;
    const S=L.S,CB=off(S,S);drawConductor(CB.g,S);conC=CB.c;
    const PO=off(P*1.25,P*.5),PC=off(P*1.25,P*.5);PO.g.translate(P*.12,P*.25);drawPunch(PO.g,P,P*.07);PC.g.translate(P*.12,P*.25);drawPunch(PC.g,P,P*.012);punO=PO.c;punC=PC.c;
    if(pt)rebuildTicket()}
  C.onfit=layout;layout();
  /* -------- the ticket -------- */
  function buildTicket(person){const {tw,th,port}=L;const pad=Math.ceil(th*.12);const O=off(tw+pad*2,th+pad*2),g=O.g;g.translate(pad,pad);
    const nr=th*.1,stubW=tw*(port?.17:.15);const sx=tw-stubW;
    const shape=[];const corner=(cx,cy,a0)=>{for(let k=0;k<=8;k++){const a=a0-k/8*Math.PI/2;shape.push([cx+Math.cos(a)*nr,cy+Math.sin(a)*nr])}};
    corner(0,0,Math.PI/2);shape.push([sx,0]);for(let k=0;k<=6;k++){const a=Math.PI-k/6*Math.PI;shape.push([sx+Math.cos(a)*nr*.5,Math.sin(a)*nr*.5])}corner(tw,0,Math.PI);
    corner(tw,th,-Math.PI/2);for(let k=0;k<=6;k++){const a=-k/6*Math.PI;shape.push([sx+Math.cos(a)*nr*.5,th+Math.sin(a)*nr*.5])}corner(0,th,0);
    const sp=polyP(shape,16);g.save();g.shadowColor='rgba(20,8,0,.5)';g.shadowBlur=th*.08;g.shadowOffsetY=th*.04;g.fillStyle='#d9a63c';g.fill(toPath(sp,true,.6,2));g.restore();
    const p=paint(g,sp,'#e9b949',{ink:Math.max(1.4,th*.009),edge:th*.035,lx:.25,ly:.2,lightA:.5,shadowA:.3,grainA:.75,seed:21});
    g.save();g.clip(p);const sh=g.createLinearGradient(0,0,tw,th);sh.addColorStop(.25,'rgba(255,255,240,0)');sh.addColorStop(.42,'rgba(255,255,240,.32)');sh.addColorStop(.5,'rgba(255,255,240,0)');sh.addColorStop(.7,'rgba(255,255,240,.18)');sh.addColorStop(.78,'rgba(255,255,240,0)');g.fillStyle=sh;g.fillRect(0,0,tw,th);
      g.globalAlpha=.12;g.strokeStyle='#8a5a12';g.lineWidth=.8;for(let k=-th;k<tw;k+=th*.06){g.beginPath();g.moveTo(k,th);g.lineTo(k+th*.6,0);g.stroke()}g.restore();
    /* inked border with curly corners */
    const m=th*.075;const bd=toPath(rectP(m,m,sx-m*1.6,th-m*2,th*.05,12),true,.5,4);ink(g,bd,Math.max(1,th*.006),'#7a4a0c');ink(g,toPath(rectP(m*1.45,m*1.45,sx-m*2.5,th-m*2.9,th*.04,12),true,.5,5),Math.max(.8,th*.004),'#7a4a0c',.6);
    [[m*1.45,m*1.45,1,1],[sx-m*1.05,m*1.45,-1,1],[m*1.45,th-m*1.45,1,-1],[sx-m*1.05,th-m*1.45,-1,-1]].forEach(([x,y,a,b])=>{const r=th*.05;line(g,[[x,y+b*r*1.6],[x+a*r*.2,y+b*r*.5],[x+a*r*.8,y+b*r*.25],[x+a*r*1.2,y+b*r*.7],[x+a*r*.75,y+b*r*1],[x+a*r*.55,y+b*r*.7]],Math.max(.8,th*.005),'#7a4a0c',7);
      line(g,[[x+a*r*1.6,y],[x+a*r*.5,y+b*r*.2],[x+a*r*.25,y+b*r*.8],[x+a*r*.7,y+b*r*1.2]],Math.max(.8,th*.005),'#7a4a0c',8)});
    /* perforation */
    g.save();g.fillStyle='rgba(90,50,10,.55)';for(let y=nr*.7;y<th-nr*.6;y+=th*.045){g.beginPath();g.arc(sx,y,th*.008,0,TAU);g.fill()}g.restore();
    /* words */
    const mx=sx/2;g.font=`400 100px "IM Fell English SC", Georgia, serif`;const hfs=Math.min(th*.085,100*sx*.62/(g.measureText('SNOWBRIGHT  EXPRESS').width+th*.2));letter(g,'SNOWBRIGHT  EXPRESS',mx,th*.17,hfs,'#6a3c08',{stroke:false,ls:th*.012});
    [[mx-sx*.4,th*.17],[mx+sx*.4,th*.17]].forEach(([x,y])=>{g.save();g.fillStyle='#8a5a12';const r=th*.03;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.fill();g.restore()});
    letter(g,person.name,mx,th*.33,th*.17,'#5a2a06',{stroke:false,font:'"Great Vibes","IM Fell English SC",Georgia,serif'});
    letter(g,`Dec ${doorDay()}  ·  North Pole Line  ·  Admit One`,mx,th*.885,th*.05,'#7a4a0c',{stroke:false,ls:th*.004});
    g.save();g.translate(sx+stubW/2,th/2);g.rotate(-Math.PI/2);letter(g,'ADMIT ONE',0,-stubW*.12,Math.min(stubW*.3,th*.1),'#6a3c08',{stroke:false,ls:th*.01});letter(g,'Nº 0'+(8+idx*13)%97,0,stubW*.24,Math.min(stubW*.18,th*.06),'#7a4a0c',{stroke:false});g.restore();
    const loco=pic('train-parts.png');if(loco.complete&&loco.naturalWidth){g.save();g.globalAlpha=.32;g.globalCompositeOperation='multiply';g.filter='grayscale(1) sepia(.6) contrast(1.2)';const lw=stubW*.7,lh=lw*.56;g.drawImage(loco,198,40,342,192,sx+stubW*.15,th*.07,lw,lh);g.drawImage(loco,198,40,342,192,sx+stubW*.15,th*.93-lh,lw,lh);g.restore()}
    /* the holes for the secret word */
    const area={x:m*2.1,y:th*.44,w:sx-m*4.2,h:th*.375};const raw=wordHoles(person.word,area.w,area.h),holes=raw.map(([x,y])=>[x+area.x,y+area.y]);
    return{c:O.c,g,pad,shape:sp,holes,r:raw.r,sp:raw.sp,area}}
  function wordHoles(word,W,H){const fam='Fredoka, "Arial Rounded MT Bold", "Arial Black", sans-serif';const t=off(W,H,1),g=t.g;g.font=`600 100px ${fam}`;const mw=g.measureText(word).width||100;
    const fs=Math.min(100*W/mw,H/.78);g.font=`600 ${fs}px ${fam}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(word,W/2,H/2+fs*.04);
    const d=g.getImageData(0,0,t.c.width,t.c.height).data,cw=t.c.width;const inside=(x,y)=>{x|=0;y|=0;if(x<0||y<0||x>=cw||y>=t.c.height)return false;return d[(y*cw+x)*4+3]>140};
    let sp=Math.max(3.4,fs*.115),out;for(let tries=0;tries<6;tries++){out=[];const rh=sp*.866;for(let row=0,y=rh/2;y<H;y+=rh,row++)for(let x=(row%2?sp/2:0)+sp/2;x<W;x+=sp)if(inside(x,y))out.push([x,y]);if(out.length<=230)break;sp*=1.12}
    out.r=sp*.42;out.sp=sp;return out}
  function rebuildTicket(){const keep=pt.punched;const p=TICKETS.indexOf(pt.person)>=0?pt.person:pt.person;newTicket(p,true);keep.forEach((v,i)=>{if(v)cutHole(i)})}
  function newTicket(person,quiet){const t=buildTicket(person);const G=off(t.c.cw,t.c.ch);pt={person,...t,glowC:G.c,glowG:G.g,punched:t.holes.map(()=>false),n:0};if(!quiet){lits=[];streak=0}}
  function cutHole(i){const[x,y]=pt.holes[i],r=pt.r,g=pt.g;pt.punched[i]=true;
    g.save();g.strokeStyle='rgba(110,64,8,.75)';g.lineWidth=Math.max(.8,r*.32);g.beginPath();g.arc(x,y,r*1.08,0,TAU);g.stroke();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x+(R()-.5)*r*.08,y,r,0,TAU);g.fill();g.restore();
    const gg=pt.glowG,pd=pt.pad;gg.save();gg.translate(pd,pd);glow(gg,x,y,r*3.2,'#ffd98a',.5);gg.restore()}
  /* -------- lit spots -------- */
  function spawnLit(){const free=[];pt.punched.forEach((v,i)=>{if(!v&&!lits.some(l=>l.set.includes(i)))free.push(i)});if(!free.length)return;
    const c=free[(R()*free.length)|0],[cx,cy]=pt.holes[c];const near=free.map(i=>[i,Math.hypot(pt.holes[i][0]-cx,pt.holes[i][1]-cy)]).filter(a=>a[1]<pt.sp*1.75).sort((a,b)=>a[1]-b[1]).slice(0,8).map(a=>a[0]);
    let mx=0,my=0;near.forEach(i=>{mx+=pt.holes[i][0];my+=pt.holes[i][1]});lits.push({set:near,x:mx/near.length,y:my/near.length,age:0,life:3.4,born:T})}
  function remaining(){return pt.punched.filter(v=>!v).length}
  /* -------- input -------- */
  const toLocal=(x,y)=>{const{cx,cy,tw,th}=L;const tr=tform();const dx=x-tr.x,dy=y-tr.y,c=Math.cos(-tr.r),s=Math.sin(-tr.r);return[dx*c-dy*s+tw/2,dx*s+dy*c+th/2]};
  const toScreen=(x,y)=>{const{tw,th}=L;const tr=tform();const dx=x-tw/2,dy=y-th/2,c=Math.cos(tr.r),s=Math.sin(tr.r);return[tr.x+dx*c-dy*s,tr.y+dx*s+dy*c]};
  function tform(){const{cx,cy}=L;let x=cx,y=cy+Math.sin(T*1.7)*L.th*.012,r=Math.sin(T*1.1)*.012+Math.sin(T*2.9)*.004;if(shake>0){x+=Math.sin(T*70)*shake*6;y+=Math.cos(T*55)*shake*4}
    if(phase==='enter'){const k=ease(flyT/.8);y+=(1-k)*(L.h*.8);r+=(1-k)*.25}
    if(phase==='leave'){const k=easeIO(flyT/.9);x=lerp(x,L.w*.12,k);y=lerp(y,-L.th*.6,k);r+=k*-.4}return{x,y,r,s:phase==='leave'?1-easeIO(flyT/.9)*.6:1}}
  function punchLit(l){if(!l||phase!=='punch')return;lits.splice(lits.indexOf(l),1);const order=l.set.slice().sort((a,b)=>pt.holes[a][0]-pt.holes[b][0]);
    const quick=T-lastPunch<1.6;streak=quick?streak+1:1;lastPunch=T;const [sx,sy]=toScreen(l.x,l.y);toolX=sx;toolY=sy;toolClose=.16;shake=.22;
    const t0=snd.now();order.forEach((i,k)=>{api.later(()=>{if(!pt||pt.punched[i])return;cutHole(i);pt.n++;const[hx,hy]=toScreen(pt.holes[i][0],pt.holes[i][1]);for(let j=0;j<2;j++)chad.push({x:hx,y:hy,vx:(R()-.5)*120,vy:-40-R()*90,r:pt.r,rot:R()*6,vr:(R()-.5)*14,t:0})},k*38)});
    chunk(t0,1);[0,1,2].forEach(k=>snd.osc(mf(79+Math.min(streak,9)*2+[0,4,7][k]),t0+.06+k*.05,.35,.035,'triangle'));
    if(!lits.length)api.later(spawnLit,180)}
  function chunk(t,v=1){snd.noise(t,.14,.55*v,'lowpass',420,1);snd.osc(130,t,.12,.3*v,'sine',.5);snd.noise(t+.005,.04,.3*v,'bandpass',2600,3);snd.osc(1900,t+.01,.03,.03*v,'square')}
  api.on(C.c,'pointerdown',e=>{if(phase!=='punch')return;const[x,y]=C.pos(e);const[lx,ly]=toLocal(x,y);let best=null,bd=1e9;for(const l of lits){const d=Math.hypot(l.x-lx,l.y-ly);if(d<bd){bd=d;best=l}}
    if(best&&bd<Math.max(pt.sp*3.2,30)){punchLit(best)}else{const t=snd.now();snd.osc(240,t,.08,.05,'triangle');bub={t:0,s:'Tap a glowing spot!',x,y}}});
  api.key((e,down)=>{if(phase!=='punch'||!down)return false;const a=document.activeElement;if(a&&a.tagName==='BUTTON'&&api.stage.contains(a)&&(e.key==='Enter'||e.key===' '))return false;
    if(e.key==='Enter'||e.key===' '){const l=lits.slice().sort((p,q)=>q.age-p.age)[0];if(l)punchLit(lits[selLit%lits.length]||l);return true}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(lits.length){const cur=lits[selLit%lits.length];const dir=e.key==='ArrowLeft'?-1:1;const cand=lits.filter(l=>l!==cur&&(l.x-cur.x)*dir>0).sort((p,q)=>Math.abs(p.x-cur.x)-Math.abs(q.x-cur.x));if(cand[0])selLit=lits.indexOf(cand[0])}return true}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){const b=api.stage.querySelector('.d58-bot button');if(b&&e.key==='ArrowDown'){b.focus();return true}return true}
    return false});
  /* -------- turn flow -------- */
  function clearOv(){if(ov){ov.remove();ov=null}if(bot){bot.remove();bot=null}}
  function handover(){clearOv();phase='hand';const p=people[idx];newTicket(p);
    ov=el('div','d58-ov');const card=el('div','d58-card',`<h3>${idx===0?'Tickets, please!':'Next ticket!'}</h3><p>This golden ticket belongs to</p><div class="nm"></div><p>Pass the phone or remote to them. Everyone, shout out the word you think describes them!</p>`);card.querySelector('.nm').textContent=p.name;
    const row=el('div','d58-row');row.append(api.btn(`I’m ${p.name}, let’s go!`,'green',()=>{clearOv();phase='enter';flyT=0;whoosh()}),api.btn('Skip','ghost small',()=>{results.push({name:p.name,word:p.word,skipped:true});next()}));card.append(row);ov.append(card);api.stage.append(ov);
    setTimeout(()=>{const b=row.querySelector('button');b&&b.focus({preventScroll:true})},60);api.score(`Ticket ${idx+1} of ${people.length}`)}
  function whoosh(){const t=snd.now();snd.noise(t,.5,.18,'bandpass',600,1.2,4)}
  function startPunch(){phase='punch';lits=[];spawnLit();api.later(spawnLit,500);api.later(()=>{if(phase==='punch'&&L.w>520)spawnLit()},1100);
    bot=el('div','d58-bot');const b=api.btn('I know it!','green',()=>guess());b.classList.add('d58-know');bot.append(b);api.stage.append(bot)}
  function guess(){if(phase!=='punch')return;const pct=pt.n/pt.holes.length;phase='reveal';lits=[];clearOv();
    const rest=pt.holes.map((h,i)=>i).filter(i=>!pt.punched[i]).sort((a,b)=>pt.holes[a][0]-pt.holes[b][0]||pt.holes[a][1]-pt.holes[b][1]);const per=Math.min(22,1400/Math.max(1,rest.length));const t0=snd.now();
    rest.forEach((i,k)=>{api.later(()=>{if(!pt)return;cutHole(i);const[hx,hy]=toScreen(pt.holes[i][0],pt.holes[i][1]);if(k%3===0)chad.push({x:hx,y:hy,vx:(R()-.5)*100,vy:-30-R()*80,r:pt.r,rot:R()*6,vr:(R()-.5)*14,t:0});toolX=hx;toolY=hy;toolClose=.05},k*per)});
    for(let k=0;k<rest.length;k+=4)chunk(t0+k*per/1000,.45);
    api.later(()=>{reveal={t:0,pct};[0,4,7,12].forEach((s,k)=>snd.osc(mf(72+s),snd.now()+k*.09,.9,.06,'triangle'));askRight(pct)},rest.length*per+350)}
  function askRight(pct){ov=el('div','d58-ov');ov.style.justifyContent='flex-end';ov.style.paddingBottom='clamp(10px,2.5vmin,24px)';const card=el('div','d58-card',`<p style="margin:0 0 .5em"><b>${pt.person.name}</b>, did you guess your word?</p>`);card.style.padding='12px 22px';
    const row=el('div','d58-row');const done=ok=>{results.push({name:pt.person.name,word:pt.person.word,pct,ok});clearOv();doStamp()};row.append(api.btn('Yes, I got it!','green',()=>done(true)),api.btn('Not quite','ghost',()=>done(false)));card.append(row);ov.append(card);api.stage.append(ov);setTimeout(()=>row.firstChild.focus({preventScroll:true}),60)}
  function doStamp(){phase='stamp';stamp={t:0};api.later(()=>{const t=snd.now();snd.noise(t,.2,.6,'lowpass',260,1);snd.osc(90,t,.2,.35,'sine',.6)},260);api.later(()=>{phase='leave';flyT=0;whoosh()},1500)}
  function next(){reveal=null;stamp=null;idx++;if(idx<people.length)handover();else finale()}
  function finale(){phase='finale';clearOv();const best=results.filter(r=>r.ok&&!r.skipped).sort((a,b)=>a.pct-b.pct)[0];
    ov=el('div','d58-ov');ov.style.justifyContent='flex-end';const card=el('div','d58-card');card.style.padding='12px 22px';
    card.innerHTML=best?`<p style="margin:0 0 .5em">Sharp Eyes award: <b>${best.name}</b>, who read it with just ${Math.round(best.pct*100)}% of the holes punched!</p>`:`<p style="margin:0 0 .5em">Every ticket is punched. All aboard!</p>`;
    const row=el('div','d58-row');row.append(api.btn('All aboard!','green',()=>{cleanStop();const list=results.filter(r=>!r.skipped).map(r=>`${esc(r.name)}: <b>${esc(r.word)}</b>`).join(' · ');api.end({stars:3,title:'All aboard the Snowbright Express!',text:(best?`Sharp Eyes award: <b>${esc(best.name)}</b> (${Math.round(best.pct*100)}% punched). `:'')+(list?`<br>${list}`:'')})}));card.append(row);ov.append(card);api.stage.append(ov);setTimeout(()=>row.firstChild.focus({preventScroll:true}),60);
    [0,4,7,12,16].forEach((s,k)=>snd.osc(mf(67+s),snd.now()+k*.12,1,.06,'triangle'))}
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  (document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('40px "Great Vibes"'),document.fonts.load('600 40px Fredoka'),document.fonts.load('40px "IM Fell English SC"')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(()=>{if(phase==='hand'){layout();handover()}});
  newTicket(people[0]);
  /* -------- draw -------- */
  api.loop((dt)=>{T+=dt;const{w,h}=L;shake=Math.max(0,shake-dt*1.6);toolClose=Math.max(0,toolClose-dt);
    if(phase==='enter'){flyT+=dt;if(flyT>=.8)startPunch()}
    if(phase==='leave'){flyT+=dt;if(flyT>=.9){{const M=off(pt.c.cw,pt.c.ch);M.g.drawImage(pt.c,0,0,pt.c.cw,pt.c.ch);M.g.globalCompositeOperation='destination-over';M.g.fillStyle='#ffe7b0';M.g.fill(toPath(pt.shape.map(([x,y])=>[x+pt.pad,y+pt.pad]),true,0,1));M.g.globalCompositeOperation='lighter';M.g.globalAlpha=.6;M.g.drawImage(pt.glowC,0,0,pt.c.cw,pt.c.ch);collected.push({c:M.c,pad:pt.pad,name:pt.person.name})}next()}}
    if(phase==='punch'){for(let i=lits.length-1;i>=0;i--){const l=lits[i];l.age+=dt;if(l.age>l.life){lits.splice(i,1);api.later(spawnLit,250)}}if(!lits.length&&remaining()>0&&!lits.pending){lits.pending=1;api.later(()=>{lits.pending=0;if(phase==='punch'&&!lits.length)spawnLit()},300)}
      if(remaining()===0)guess();if(selLit>=lits.length)selLit=0}
    /* window view */
    ctx.save();ctx.clip(L.winPath);const{x:wx,y:wy,w:ww,h:wh}=L.win;land.draw(ctx,wx,wy,ww,wh,T*ww*.08,T,[.1,.12]);
    ctx.fillStyle='rgba(255,240,210,.08)';ctx.fillRect(wx,wy,ww,wh);
    ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<40;i++){const sx=wx+((i*97.3+T*(30+i%5*12))%ww),sy=wy+((i*57.1+T*(40+i%7*9))%wh);dot(ctx,ww+wx-(sx-wx),sy,1+(i%3)*.6,'rgba(255,255,255,.8)')}ctx.restore();
    ctx.drawImage(bgC,0,0,w,h);
    /* collected tickets in the corner */
    collected.forEach((c,i)=>{const s=Math.min(.22,(w*.16)/c.c.cw);ctx.save();ctx.translate(w*.08+i*Math.min(w*.035,18),h*.06+i*3);ctx.rotate(-.12+i*.04);ctx.drawImage(c.c,0,0,c.c.cw*s,c.c.ch*s);ctx.restore()});
    /* the ticket */
    if(pt&&phase!=='finale'){const tr=tform();ctx.save();ctx.translate(tr.x,tr.y);ctx.rotate(tr.r);ctx.scale(tr.s,tr.s);ctx.translate(-L.tw/2,-L.th/2);
      ctx.drawImage(pt.c,-pt.pad,-pt.pad,pt.c.cw,pt.c.ch);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.75+.15*Math.sin(T*3);ctx.drawImage(pt.glowC,-pt.pad,-pt.pad,pt.c.cw,pt.c.ch);ctx.restore();
      /* glowing spots to punch */
      lits.forEach((l,i)=>{const k=l.age/l.life,fade=Math.min(1,l.age*4)*Math.min(1,(l.life-l.age)*2.5),pul=.5+.5*Math.sin((T-l.born)*7);const rad=pt.sp*1.9;
        glow(ctx,l.x,l.y,rad*1.6,'#fff2b0',.55*fade);l.set.forEach(j=>{const[hx,hy]=pt.holes[j];ctx.globalAlpha=fade*.8;dot(ctx,hx,hy,pt.r*.85,'rgba(120,70,8,.55)');dot(ctx,hx,hy,pt.r*.45,'rgba(255,250,220,.9)')});ctx.globalAlpha=1;
        ctx.strokeStyle=`rgba(255,255,255,${.9*fade})`;ctx.lineWidth=Math.max(2,pt.sp*.28);ctx.beginPath();ctx.arc(l.x,l.y,rad*(1+(1-k)*1.1)+pul*2,0,TAU);ctx.stroke();
        if(lits.length>1&&i===selLit%lits.length&&api.__kb){ctx.strokeStyle=`rgba(47,111,208,${fade})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(l.x,l.y,rad*.9,0,TAU);ctx.stroke()}});
      if(stamp){stamp.t+=dt;const k=clamp(stamp.t/.28,0,1),sc=lerp(2.2,1,ease(k)),a=clamp(stamp.t*5,0,1);const sx=L.tw*.8,sy=L.th*.66;ctx.save();ctx.translate(sx,sy);ctx.rotate(-.22);ctx.scale(sc,sc);ctx.globalAlpha=a*.85;
        ctx.strokeStyle='#b0232e';ctx.lineWidth=L.th*.018;ctx.beginPath();ctx.arc(0,0,L.th*.16,0,TAU);ctx.stroke();ctx.lineWidth=L.th*.007;ctx.beginPath();ctx.arc(0,0,L.th*.13,0,TAU);ctx.stroke();
        letter(ctx,'PUNCHED',0,-L.th*.02,L.th*.06,'#b0232e',{stroke:false});letter(ctx,`${doorDay()} · XII`,0,L.th*.06,L.th*.045,'#b0232e',{stroke:false});ctx.restore()}
      ctx.restore();
      if(reveal){reveal.t+=dt;const a=clamp(reveal.t*2,0,1);const fs=Math.min(L.h*.09,L.w*.085);const yy=Math.min(L.h-fs*1.2,L.cy+L.th*.5+fs*.95);
        if(!ov||!ov.isConnected||phase!=='reveal')letter(ctx,pt.person.word+'!',w/2,yy,fs*(1+.08*Math.max(0,1-reveal.t*2)),'#fff3c4',{alpha:a,lw:fs*.16})}}
    /* the punch tool follows the action */
    if(pt&&(phase==='punch'||(phase==='reveal'&&!reveal))){const tgt=lits.length&&phase==='punch'?toScreen(lits[selLit%lits.length].x,lits[selLit%lits.length].y):[toolX||w*.7,toolY||h*.6];
      if(!toolX){toolX=w*.8;toolY=h*.8}if(toolClose<=0){toolX=lerp(toolX,tgt[0]+(phase==='punch'?L.P*.1:0),Math.min(1,dt*(phase==='reveal'?20:5)));toolY=lerp(toolY,tgt[1]+(phase==='punch'?L.P*.1:0),Math.min(1,dt*(phase==='reveal'?20:5)))}
      const sp=toolClose>0?punC:punO,P=L.P;ctx.save();ctx.translate(toolX,toolY);ctx.rotate(.85);ctx.drawImage(sp,-P*.12,-P*.25,sp.cw,sp.ch);ctx.restore()}
    /* chad falling */
    for(let i=chad.length-1;i>=0;i--){const c=chad[i];c.t+=dt;c.vy+=380*dt;c.vx*=.98;c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt;if(c.y>h+10||c.t>3){chad.splice(i,1);continue}
      ctx.save();ctx.translate(c.x,c.y);ctx.scale(1,Math.abs(Math.cos(c.rot))+.15);ctx.fillStyle='#e9b949';ctx.beginPath();ctx.arc(0,0,c.r,0,TAU);ctx.fill();ctx.strokeStyle='rgba(110,64,8,.6)';ctx.lineWidth=.8;ctx.stroke();ctx.restore()}
    /* finale: every ticket fanned out */
    if(phase==='finale'){const n=collected.length;collected.forEach((c,i)=>{const k=n>1?i/(n-1)-.5:0;const s=Math.min((w*.42)/c.c.cw,(h*.36)/c.c.ch);const ang=k*.9;ctx.save();ctx.translate(w/2+k*w*.42,h*.62-Math.cos(k*2)*h*.14);ctx.rotate(ang*.6);ctx.drawImage(c.c,-c.c.cw*s/2,-c.c.ch*s/2,c.c.cw*s,c.c.ch*s);ctx.restore()})}
    /* the conductor pops up to say hello and to cheer */
    const show=phase==='hand'?1:phase==='enter'?1-clamp(flyT/.5,0,1):(phase==='reveal'||phase==='stamp')&&reveal?clamp(reveal.t*3,0,1):phase==='finale'?1:0;
    if(show>0){const S=L.S,bx=L.port?-S*.1:w*.01,by=h-S*(.78*easeIO(show))+Math.sin(T*3)*2;ctx.drawImage(conC,bx,by,S,S);
      const msg=phase==='hand'?'Tickets, please!':phase==='finale'?'All aboard!':'Ka-CHUNK!';if(phase!=='hand'){const fs=Math.max(15,S*.1);ctx.save();ctx.font=`600 ${fs}px Fredoka, sans-serif`;const tw2=ctx.measureText(msg).width;const bx2=bx+S*.78,by2=by+S*.12;ctx.restore();
        paint(ctx,rectP(bx2,by2-fs*.9,tw2+fs*1.2,fs*1.8,fs*.6,10),'#fffaf0',{ink:1.4,light:false,shadow:false,grainA:.3,seed:3});letter(ctx,msg,bx2+fs*.6+tw2/2,by2,fs,'#3b2414',{stroke:false,font:'Fredoka, sans-serif',weight:600})}}
    if(bub){bub.t+=dt;letter(ctx,bub.s,clamp(bub.x,90,w-90),bub.y-30-bub.t*20,Math.max(16,Math.min(w,h)*.035),'#fff3c4',{alpha:clamp(1.4-bub.t,0,1),font:'Fredoka, sans-serif',weight:600});if(bub.t>1.4)bub=null}
    if(phase==='punch'&&pt&&pt.n===0&&T>0){letter(ctx,`${pt.person.name}, punch the glowing spots!`,w/2,Math.max(L.cy-L.th*.5-Math.min(w,h)*.05,h*.1),Math.max(16,Math.min(w,h)*.04),'#fff3c4',{font:'Fredoka, sans-serif',weight:600})}
    paperOverlay(ctx,w,h,.18);
  });
  api.on(window,'keydown',e=>{if(/^Arrow/.test(e.key))api.__kb=true});
 }};

/* =====================================================================================
   DOOR 5: HOT COCOA SERVICE (added below)
   ===================================================================================== */
function drawMug(g,x,y,s,cream,tilt=0){g.save();g.translate(x,y);g.rotate(tilt);
  paint(g,ellP(s*.32,-s*.42,s*.17,s*.2,16),'#f7efe0',{ink:s*.035,light:false});paint(g,ellP(s*.32,-s*.42,s*.08,s*.11,12),'#6b2f1c',{ink:s*.025,light:false,grainA:.2});
  paint(g,polyP([[-s*.34,-s*.74],[s*.34,-s*.74],[s*.3,-s*.04],[-s*.3,-s*.04]],s*.2),'#f7efe0',{ink:s*.04,edge:s*.06,lx:.25});
  paint(g,polyP([[-s*.335,-s*.5],[s*.335,-s*.5],[s*.325,-s*.38],[-s*.325,-s*.38]],s*.2),'#c0303a',{ink:s*.02,light:false,edge:s*.02});
  dot(g,-s*.06,-s*.6,s*.045,'#3f8a4f');dot(g,s*.03,-s*.62,s*.045,'#3f8a4f');dot(g,-s*.015,-s*.56,s*.035,'#c0303a');
  paint(g,ellP(0,-s*.74,s*.34,s*.08,22),'#f7efe0',{ink:s*.03,light:false});paint(g,ellP(0,-s*.735,s*.28,s*.055,20),'#6a321a',{ink:0,light:false,grainA:.3});
  if(cream){paint(g,curlyP(0,-s*.84,s*.3,s*.13,9,.22,3),'#fffdf6',{ink:s*.03,edge:s*.02,shadowA:.15});paint(g,curlyP(s*.02,-s*.98,s*.2,s*.1,8,.22,5),'#fffdf6',{ink:s*.03,edge:s*.02,shadowA:.15});
    paint(g,curlyP(s*.05,-s*1.09,s*.09,s*.06,6,.2,7),'#fffdf6',{ink:s*.025,edge:s*.015,shadowA:.1});
    [[-s*.2,-s*.92,'#fbe3ec'],[s*.2,-s*.88,'#fff'],[-s*.05,-s*1.0,'#fbe3ec']].forEach(([mx,my,c],i)=>paint(g,rectP(mx-s*.055,my-s*.05,s*.11,s*.1,s*.03,4),c,{ink:s*.02,light:false,seed:40+i}))}
  g.restore()}

/* ---- songs: public-domain carols. note/beats/lane: lane L M R, two letters = double order, * = flipped mug, - = melody only ---- */
const SONGS=[
 {name:'Jingle Bells',bpm:104,bpb:4,tt:2.1,chords:'C C C C F C G G C C C C F C G C',
  bars:['E5/1/L E5/1/L E5/2/M','E5/1/R E5/1/R E5/2/M','E5/1/L G5/1/R C5/1.5/L D5/.5/-','E5/4/M','F5/1/R F5/1/R F5/1.5/R F5/.5/-','F5/1/M E5/1/L E5/1/L E5/.5/- E5/.5/-','E5/1/M D5/1/L D5/1/L E5/1/M','D5/2/L G5/2/R',
        'E5/1/R E5/1/R E5/2/M','E5/1/L E5/1/L E5/2/M','E5/1/R G5/1/R C5/1.5/L D5/.5/-','E5/4/M','F5/1/L F5/1/M F5/1.5/R F5/.5/-','F5/1/M E5/1/L E5/1/L E5/.5/- E5/.5/-','G5/1/R G5/1/R F5/1/M D5/1/L','C5/4/LR']},
 {name:'Deck the Halls',bpm:112,bpb:4,tt:1.85,chords:'C C G C C C G C G C D G C C F C',
  bars:['G5/1.5/R F5/.5/- E5/1/M D5/1/L','C5/1/L D5/1/L E5/1/M C5/1/L','D5/.5/L E5/.5/M F5/.5/R D5/.5/- E5/1.5/M D5/.5/-','C5/1/L B4/1/L C5/2/M',
        'G5/1.5/L F5/.5/- E5/1/M D5/1/R','C5/1/R D5/1/R E5/1/M C5/1/R','D5/.5/R E5/.5/M F5/.5/L D5/.5/- E5/1.5/M D5/.5/-','C5/1/R B4/1/R C5/2/LR',
        'D5/1.5/L E5/.5/- F5/1/M D5/1/L','E5/1.5/M F5/.5/- G5/1/R D5/1/L','E5/.5/L F#5/.5/M G5/1/R A5/.5/- B5/.5/- C6/1/R','B5/1/R A5/1/M G5/2/LR',
        'G5/1.5/R F5/.5/- E5/1/M D5/1/L','C5/1/L D5/1/M E5/1/R C5/1/L','A5/.5/R A5/.5/M A5/.5/L A5/.5/- G5/1.5/M F5/.5/-','E5/1/R D5/1/L C5/2/LR']},
 {name:'We Wish You a Merry Christmas',bpm:138,bpb:3,tt:1.6,chords:'G G C A D B E C G G D G D G D G G',
  bars:['r/2 D5/1/M','G5/1/R* G5/.5/- A5/.5/- G5/.5/- F#5/.5/-','E5/1/L E5/1/L E5/1/M','A5/1/R* A5/.5/- B5/.5/- A5/.5/- G5/.5/-','F#5/1/M D5/1/L D5/1/L','B5/1/R* B5/.5/- C6/.5/- B5/.5/- A5/.5/-','G5/1/M E5/1/L D5/.5/L D5/.5/-','E5/1/L A5/1/R F#5/1/M','G5/2/LR D5/1/M',
        'G5/1/R G5/1/M G5/1/L','F#5/2/LR F#5/1/M','G5/1/R F#5/1/M E5/1/L','D5/2/LR A5/1/R','B5/1/R* A5/1/M G5/1/L','D6/1/MR D5/1/L D5/.5/L D5/.5/-','E5/1/L A5/1/R F#5/1/M','G5/3/LMR']}];
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=n.match(/^([A-G])(#|b)?(\d)$/);return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const ROOT={C:48,D:50,E:52,F:53,G:43,A:45,B:47};
/* build every event (music + mugs) on one clock */
function buildChart(){const notes=[],music=[],banners=[];let cur=1.2;let prevLane=1;
  SONGS.forEach((sg,ri)=>{const spb=60/sg.bpm;const cnt=sg.bpb===3?3:4;banners.push({t:cur-.4,ri,text:`Round ${ri+1}`,sub:sg.name});
    for(let k=0;k<cnt;k++)music.push({t:cur+k*spb,kind:'count',k,last:k===cnt-1});
    const st=cur+cnt*spb;let beat=0;const chords=sg.chords.split(' ');
    sg.bars.forEach((bar,bi)=>{const ch=chords[bi]||'C';const root=ROOT[ch[0]],minor=sg.name.includes('Merry')&&ch==='E';
      for(let b=0;b<sg.bpb;b++){const t=st+(beat+b)*spb;if(b===0)music.push({t,kind:'bass',m:root});else if(sg.bpb===4&&b===2)music.push({t,kind:'bass',m:root+7});else music.push({t,kind:'stab',m:root,minor});
        music.push({t,kind:'chug',acc:b===0});music.push({t:t+spb/2,kind:'chug',acc:false});if(b%2===1||sg.bpb===3)music.push({t:t+spb/2,kind:'bell'})}
      let off=0;bar.split(' ').forEach(tok=>{const [n,d,lane]=tok.split('/');const dur=+d;if(n!=='r'){const t=st+(beat+off)*spb,m=midi(n);music.push({t,kind:'mel',m,d:dur*spb});
          if(lane&&lane!=='-'){const flip=lane.includes('*');const raw=lane.replace('*','').split('');let ls;if(NL===3)ls=raw.map(c=>'LMR'.indexOf(c));else if(raw.length>1)ls=[0,1];else{const c=raw[0];ls=[c==='L'?0:c==='R'?1:1-prevLane]}if(ls.length===1)prevLane=ls[0];ls.forEach(l=>notes.push({t,lane:l,m,flip,tt:sg.tt,ri,state:'wait'}))}}off+=dur});beat+=sg.bpb});
    cur=st+beat*spb+spb*3});
  notes.sort((a,b)=>a.t-b.t);music.sort((a,b)=>a.t-b.t);return{notes,music,banners,end:cur}}

/* ---- the passengers: drawn in the same cute style as the family (big round heads, dot eyes) ---- */
const KINDS=['willow','fiero'];const NL=KINDS.length,LX=i=>NL===2?(i?.62:-.62):i-1;
const PNAME={willow:'Willow',snowman:'Mr. Frost',fiero:'Fiero'};
function drawBody(g,kind,k){const X=v=>v*k;
  if(kind==='willow'){paint(g,curlyP(X(.6),X(1.15),X(.3),X(.42),13,.1,31),'#f4f1ea',{ink:X(.012),edge:X(.03)});paint(g,curlyP(X(.74),X(1.0),X(.08),X(.09),8,.18,32),'#2a2622',{ink:X(.007),light:false});paint(g,curlyP(X(.6),X(.86),X(.17),X(.1),9,.2,33),'#fbf9f4',{ink:X(.008)});
    paint(g,rectP(X(.43),X(.74),X(.34),X(.06),X(.03),6),'#c0303a',{ink:X(.008),light:false});dot(g,X(.6),X(.8),X(.025),'#f5d36a')}
  if(kind==='snowman'){paint(g,ellP(X(.6),X(1.18),X(.38),X(.4),36),'#f4f7fc',{ink:X(.012),edge:X(.04),shadowA:.3});[1.02,1.17,1.32].forEach(y=>dot(g,X(.6),X(y),X(.028),'#2a2622'));
    paint(g,rectP(X(.36),X(.74),X(.48),X(.1),X(.05),8),'#c0303a',{ink:X(.01)});paint(g,polyP([[X(.66),X(.8)],[X(.78),X(.8)],[X(.82),X(1.08)],[X(.7),X(1.1)]],8),'#b02a34',{ink:X(.009)});
    for(let i=0;i<3;i++)line(g,[[X(.7+i*.03),X(1.06)],[X(.71+i*.03),X(1.12)]],X(.008),'#e8b33a',i)}
  if(kind==='fiero'){paint(g,ellP(X(.6),X(1.12),X(.24),X(.36),28),'#d39a55',{ink:X(.012),edge:X(.03)});paint(g,ellP(X(.6),X(1.2),X(.1),X(.2),20),'#e6bd84',{ink:X(.005),light:false,alpha:.8});
    for(let i=0;i<6;i++){const y=X(.86+i*.09);[[-1,.36],[1,.84]].forEach(([s,x])=>paint(g,polyP([[X(x),y],[X(x)+s*X(.06),y+X(.03)],[X(x),y+X(.06)]],4),'#b4743a',{ink:X(.006),light:false,seed:i*3+s}))}
    [[.5,1.0],[.68,1.08],[.56,1.24]].forEach(([x,y])=>dot(g,X(x),X(y),X(.022),'#a86a34'))}}
function drawHead(g,kind,k,mood){const X=v=>v*k,hx=X(.6),hy=X(.43);const eyes=(dx,dy,r,col='#2a2622')=>{
    if(mood==='happy'||mood==='drink'){line(g,[[hx-dx-r*1.4,hy+dy+r*.4],[hx-dx,hy+dy-r*.9],[hx-dx+r*1.4,hy+dy+r*.4]],r*.7,col,1,.2);line(g,[[hx+dx-r*1.4,hy+dy+r*.4],[hx+dx,hy+dy-r*.9],[hx+dx+r*1.4,hy+dy+r*.4]],r*.7,col,2,.2)}
    else{const rr=mood==='shock'?r*1.45:mood==='want'?r*1.2:r;if(mood==='shock'){dot(g,hx-dx,hy+dy,rr*1.25,'#fff');dot(g,hx+dx,hy+dy,rr*1.25,'#fff')}dot(g,hx-dx,hy+dy,rr,col);dot(g,hx+dx,hy+dy,rr,col);dot(g,hx-dx+rr*.35,hy+dy-rr*.4,rr*.38,'#fff');dot(g,hx+dx+rr*.35,hy+dy-rr*.4,rr*.38,'#fff')}};
  const mouth=(y,w)=>{if(mood==='drink')return;if(mood==='shock'){paint(g,ellP(hx,y+w*.3,w*.32,w*.42,14),'#7a2a2a',{ink:X(.008),light:false})}else if(mood==='happy'||mood==='want'){paint(g,ellP(hx,y,w*.6,w*.5,16,0,0,Math.PI),'#a8323a',{ink:X(.008),light:false})}else line(g,[[hx-w*.5,y],[hx,y+w*.3],[hx+w*.5,y]],X(.011),INK,3)};
  const cheeks=(dx,dy)=>{glow(g,hx-dx,hy+dy,X(.07),'#f08a7a',.4);glow(g,hx+dx,hy+dy,X(.07),'#f08a7a',.4)};
  if(kind==='willow'){paint(g,curlyP(hx-X(.28),hy+X(.1),X(.1),X(.21),9,.18,41,),'#2a2622',{ink:X(.01)});paint(g,curlyP(hx+X(.28),hy+X(.1),X(.1),X(.21),9,.18,42),'#2a2622',{ink:X(.01)});
    paint(g,curlyP(hx,hy,X(.27),X(.26),15,.1,43),'#f4f1ea',{ink:X(.012),edge:X(.03)});paint(g,curlyP(hx-X(.1),hy-X(.04),X(.09),X(.08),8,.18,44),'#2a2622',{ink:X(.006),light:false});
    paint(g,curlyP(hx,hy-X(.22),X(.12),X(.07),8,.25,45),'#f8f6f0',{ink:X(.008)});paint(g,ellP(hx,hy+X(.1),X(.13),X(.09),18),'#fbfaf6',{ink:X(.006),light:false});
    eyes(X(.1),-X(.04),X(.028));paint(g,ellP(hx,hy+X(.055),X(.045),X(.034),12),'#1e1a18',{ink:X(.005),light:false});dot(g,hx-X(.012),hy+X(.045),X(.01),'#fff');
    if(mood==='happy'||mood==='want')paint(g,ellP(hx,hy+X(.16),X(.045),X(.06),12,0,0,Math.PI),'#e97a8a',{ink:X(.006),light:false});else if(mood!=='drink')mouth(hy+X(.12),X(.07));cheeks(X(.15),X(.08))}
  if(kind==='snowman'){paint(g,ellP(hx,hy+X(.02),X(.26),X(.25),32),'#f4f7fc',{ink:X(.012),edge:X(.04),shadowA:.3});eyes(X(.09),-X(.03),X(.026));
    paint(g,polyP([[hx-X(.03),hy+X(.03)],[hx+X(.03),hy+X(.025)],[hx+X(.2),hy+X(.1)]],6),'#ee8a2c',{ink:X(.008),light:false});
    if(mood==='idle'||mood==='want')for(let i=0;i<5;i++){const a=Math.PI*(.25+i*.125);dot(g,hx+Math.cos(a)*X(.11),hy+X(.05)+Math.sin(a)*X(.08),X(.014),'#2a2622')}else mouth(hy+X(.15),X(.08));cheeks(X(.15),X(.08));
    paint(g,ellP(hx,hy-X(.2),X(.28),X(.06),24),'#2a2622',{ink:X(.01),light:false});paint(g,rectP(hx-X(.17),hy-X(.48),X(.34),X(.29),X(.03),8),'#2f2a2c',{ink:X(.01),lightA:.2});paint(g,rectP(hx-X(.17),hy-X(.3),X(.34),X(.06),0,8),'#c0303a',{ink:X(.006),light:false});
    dot(g,hx+X(.1),hy-X(.27),X(.03),'#3f8a4f');dot(g,hx+X(.13),hy-X(.29),X(.03),'#3f8a4f');dot(g,hx+X(.115),hy-X(.26),X(.022),'#c0303a')}
  if(kind==='fiero'){const pts=[[hx-X(.27),hy-X(.02)],[hx-X(.16),hy-X(.18)],[hx,hy-X(.22)],[hx+X(.16),hy-X(.18)],[hx+X(.27),hy-X(.02)],[hx+X(.25),hy+X(.12)],[hx+X(.12),hy+X(.2)],[hx,hy+X(.22)],[hx-X(.12),hy+X(.2)],[hx-X(.25),hy+X(.12)]];
    const bp=[];for(let i=0;i<=10;i++){const t=i/10,x=lerp(hx-X(.28),hx+X(.28),t),y=hy+X(.14)+Math.sin(t*Math.PI)*X(.1);bp.push([x,y],[x+X(.02),y+X(.07)+(i%2)*X(.02)])}bp.push([hx+X(.26),hy+X(.08)],[hx-X(.26),hy+X(.08)]);
    paint(g,bp,'#a8642e',{ink:X(.008),light:false,wob:.4});paint(g,polyP(pts,X(.06)),'#d9a05a',{ink:X(.012),edge:X(.03),wob:.5});
    [[-.2,-.1],[.2,-.1],[-.1,-.14],[.1,-.14],[0,-.17]].forEach(([dx,dy],i)=>paint(g,polyP([[hx+X(dx-.025),hy+X(dy)],[hx+X(dx),hy+X(dy-.05)],[hx+X(dx+.025),hy+X(dy)]],4),'#b4743a',{ink:X(.005),light:false,seed:50+i}));
    eyes(X(.13),-X(.02),X(.03));line(g,[[hx-X(.17),hy+X(.09)],[hx,hy+X(.12)],[hx+X(.17),hy+X(.09)]],X(.012),INK,6);if(mood==='happy'||mood==='want')paint(g,ellP(hx,hy+X(.115),X(.08),X(.05),12,0,0,Math.PI),'#c94a4a',{ink:X(.006),light:false});
    if(mood==='shock')mouth(hy+X(.1),X(.07));dot(g,hx-X(.05),hy+X(.03),X(.01),INK);dot(g,hx+X(.05),hy+X(.03),X(.01),INK);
    paint(g,polyP([[hx-X(.2),hy-X(.15)],[hx+X(.2),hy-X(.16)],[hx+X(.05),hy-X(.42)],[hx+X(.26),hy-X(.36)]],8),'#c0303a',{ink:X(.01)});paint(g,curlyP(hx+X(.27),hy-X(.36),X(.045),X(.045),6,.25,51),'#fbfaf6',{ink:X(.007)});
    paint(g,rectP(hx-X(.23),hy-X(.2),X(.46),X(.08),X(.04),8),'#fbfaf6',{ink:X(.008),light:false})}}

const G5={title:'Hot Cocoa Service',type:'Rhythm',icon:'cocoa',startLabel:'Start serving',againLabel:'Serve again',
 how:'All aboard the Snowbright Express dining car! The cook slides mugs of hot cocoa down two long tables to Willow and Fiero. Tap a table just as its mug reaches the gold coaster to stop it there, in time with the carol. Perfect stops get whipped cream and marshmallows. Too late and it slides right into a lap! Three songs, each one faster. Keys: ← and → (or A and D). OK or Enter serves whichever mug is due.',
 start(api){const C=api.canvas(),ctx=C.ctx;let snd=null,assist=false,chart=null,t0=0,started=false,ended=false,mi=0,T=-99,clockT=0,G=null,bg1=null,fg=null,heads={},bodies={};
  const pass=KINDS.map((_,i)=>({kind:KINDS[i],mood:'idle',moodT:0,drink:null,reach:0,splash:0,stack:0,bob:0}));
  const flying=[],fx=[],drops=[],texts=[];let perfect=0,good=0,ok=0,miss=0,laps=0,score=0,combo=0,best=0,total=0,banner=null,flash=0;const ls=[0,0],lserved=[0,0],ltotal=[0,0];
  let land=null;
  /* ---------- 3D layout of the dining car ---------- */
  function layout(){const w=C.w,h=C.h,port=w/h<.85;const dn=2,dc=port?3.25:3.7,dEnd=dc+.42,dPass=dEnd+.36,dWall=dPass+.75;
    const f=Math.min(port?.36*w:.31*w,.5*h)*dn*(NL===2?1.3:1);const yN=h*(port?.94:.95),yC=h*(port?.46:.45);const Ef=(yN-yC)/(1/dn-1/dc);const vy=yN-Ef/dn,E=Ef/f;const vx=w/2;
    const P=(X,Y,d)=>[vx+X*f/d,vy+Y*f/d];const W=NL===2?(port?1.3:1.45):port?1.75:1.85;const Yf=E+.85,Ys=E-.3,Yt=E-1.55;
    G={w,h,port,dn,dc,dEnd,dPass,dWall,f,vy,vx,E,P,W,Yf,Ys,Yt,k:f/dPass,MW:port?.4:.34};
    /* the mug's screen path: straight up the table at an even screen speed */
    G.yAt=d=>vy+E*f/d;G.dAt=y=>E*f/(y-vy);
    if(!land||Math.abs(land.H-h*.6)>40)land=Landscape(Math.round(h*.6));
    G.ms=G.MW*G.f/G.dc;buildBg();buildFg();
    const k=G.k;KINDS.forEach(kind=>{const b=off(1.2*k,1.6*k);drawBody(b.g,kind,k);bodies[kind]=b.c;heads[kind]={};['idle','want','happy','shock','drink'].forEach(m=>{const hc=off(1.2*k,1.6*k);drawHead(hc.g,kind,k,m);heads[kind][m]=hc.c})});
    const ms=G.MW*G.f/G.dc;G.ms=ms;const m1=off(ms*1.3,ms*1.5),m2=off(ms*1.3,ms*1.5);drawMug(m1.g,ms*.6,ms*1.45,ms,false);drawMug(m2.g,ms*.6,ms*1.45,ms,true);G.mugC=m1.c;G.mugCream=m2.c}
  C.onfit=layout;
  function quad(g,a,b,c,d,col,o={}){return paint(g,polyP([a,b,c,d],o.seg||24),col,o)}
  function buildBg(){const{w,h,P,W,Yf,Ys,Yt,E,dWall,dn}=G;const B=off(w,h),g=B.g;const dN=1.05;
    /* floor: deep red carpet with a gold diamond pattern */
    quad(g,P(-W,Yf,dN),P(W,Yf,dN),P(W,Yf,dWall),P(-W,Yf,dWall),'#7a1e22',{ink:0,edge:20,light:false});
    g.save();g.strokeStyle='rgba(232,179,58,.35)';g.lineWidth=1.2;for(let x=-W;x<=W;x+=.35){const a=P(x,Yf,dN),b=P(x,Yf,dWall);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}for(let d=dN;d<dWall;d*=1.12){const a=P(-W,Yf,d),b=P(W,Yf,d);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}g.restore();
    /* side walls: dark wood below the windows, cream panels above */
    [-1,1].forEach(s=>{const X=s*W;quad(g,P(X,Ys,dN),P(X,Ys,dWall),P(X,Yf,dWall),P(X,Yf,dN),'#5e2a18',{ink:1.6,edge:14,seed:5+s});quad(g,P(X,Yt-3,dN),P(X,Yt-3,dWall),P(X,Ys,dWall),P(X,Ys,dN),'#efe0bf',{ink:1.6,edge:12,seed:7+s,lightA:.25});
      for(let d=dN;d<dWall;d+=.6){const a=P(X,Ys+.05,d),b=P(X,Yf-.05,d);line(g,[a,b],1,'rgba(40,16,8,.6)',d*9|0)}
      const rail=[P(X,Ys,dN),P(X,Ys,dWall)];line(g,rail,Math.max(2,G.f*.006),'#c99a3e',11)});
    /* back wall with a big window and a garland */
    const bl=P(-W,Yf,dWall),br=P(W,Yf,dWall),tl=P(-W,Yt-3,dWall),tr=P(W,Yt-3,dWall),sl=P(-W,Ys,dWall),sr=P(W,Ys,dWall);
    quad(g,tl,tr,sr,sl,'#efe0bf',{ink:1.6,edge:12,seed:13,lightA:.25});quad(g,sl,sr,br,bl,'#5e2a18',{ink:1.6,edge:12,seed:14});
    /* windows: cut holes so the moving landscape shows through */
    const wins=[];const bw=[P(-W*.78,Yt+.05,dWall),P(W*.78,Yt+.05,dWall),P(W*.78,Ys-.1,dWall),P(-W*.78,Ys-.1,dWall)];wins.push({pts:bw,side:0});
    [-1,1].forEach(s=>{const X=s*W;for(let d=dN+.2;d<dWall-.4;d+=1.05){wins.push({pts:[P(X,Yt,d),P(X,Yt,d+.7),P(X,Ys-.08,d+.7),P(X,Ys-.08,d)],side:s})}});
    G.wins=wins.map(wn=>({side:wn.side,path:toPath(wn.pts.length>4?wn.pts:polyP(wn.pts,30),true,0,1),pts:wn.pts}));
    G.winBox={};[-1,0,1].forEach(sd=>{let y0=1e9,y1=-1e9;wins.filter(x=>x.side===sd).forEach(x=>x.pts.forEach(q=>{y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}));G.winBox[sd]=[y0,y1]});
    G.winSide={};[-1,0,1].forEach(sd=>{const pp=new Path2D();G.wins.forEach(wn=>{if(wn.side===sd)pp.addPath(wn.path)});G.winSide[sd]=pp});
    g.save();g.globalCompositeOperation='destination-out';G.wins.forEach(wn=>g.fill(wn.path));g.restore();
    G.wins.forEach(wn=>{ink(g,wn.path,Math.max(3,G.f*.012),'#8a5530',.95);ink(g,wn.path,Math.max(1.2,G.f*.004),'#e0b85a',.9);
      if(wn.side===0){const [a,b,c,d]=wn.pts;for(let i=1;i<4;i++){const t=i/4;line(g,[[lerp(a[0],b[0],t),a[1]],[lerp(d[0],c[0],t),d[1]]],Math.max(2,G.f*.006),'#8a5530',i)}}
      else{const [a,b,c,d]=wn.pts;line(g,[[(a[0]+b[0])/2,(a[1]+b[1])/2],[(c[0]+d[0])/2,(c[1]+d[1])/2]],Math.max(2,G.f*.005),'#8a5530',3)}});
    /* sconces between the side windows */
    [-1,1].forEach(s=>{for(let d=dN+1.1;d<dWall-.3;d+=1.05){const p=P(s*W*.98,Yt+.35,d),r=G.f/d*.07;g.save();g.globalCompositeOperation='lighter';glow(g,p[0],p[1],r*5,'#ffcf7a',.35);g.restore();paint(g,polyP([[p[0]-r,p[1]+r*.6],[p[0]+r,p[1]+r*.6],[p[0]+r*.6,p[1]-r],[p[0]-r*.6,p[1]-r]],6),'#f3c76a',{ink:1,light:false});paint(g,ellP(p[0],p[1]+r*.9,r*.5,r*.25,10),'#c99a3e',{ink:1,light:false})}});
    /* garland with bows along the top of the back window */
    const ga=P(-W*.95,Yt-.1,dWall),gb=P(W*.95,Yt-.1,dWall);const gpts=[];for(let i=0;i<=24;i++){const t=i/24;gpts.push([lerp(ga[0],gb[0],t),lerp(ga[1],gb[1],t)+Math.abs(Math.sin(t*Math.PI*4))*G.f/dWall*.12])}
    for(let i=0;i<gpts.length;i++){const[x,y]=gpts[i];paint(g,curlyP(x,y,G.f/dWall*.07,G.f/dWall*.05,6,.3,i+60),i%2?'#3f7a4f':'#2f6b45',{ink:1,light:false,edge:2})}
    [0,8,16,24].forEach(i=>{const[x,y]=gpts[i];const r=G.f/dWall*.06;paint(g,polyP([[x,y],[x-r*1.4,y-r*.7],[x-r*1.4,y+r*.7]],4),'#c0303a',{ink:1,light:false});paint(g,polyP([[x,y],[x+r*1.4,y-r*.7],[x+r*1.4,y+r*.7]],4),'#c0303a',{ink:1,light:false});dot(g,x,y,r*.4,'#a8232f')});
    /* clock above the back window */
    const ck=P(0,Yt-.45,dWall),cr=G.f/dWall*.22;paint(g,ellP(ck[0],ck[1],cr,cr,28),'#c99a3e',{ink:1.4});paint(g,ellP(ck[0],ck[1],cr*.8,cr*.8,24),'#fbf3e0',{ink:1,light:false});
    for(let i=0;i<12;i++){const a=i/12*TAU;dot(g,ck[0]+Math.cos(a)*cr*.66,ck[1]+Math.sin(a)*cr*.66,Math.max(1,cr*.05),INK)}line(g,[ck,[ck[0],ck[1]-cr*.55]],Math.max(1.4,cr*.07));line(g,[ck,[ck[0]+cr*.4,ck[1]+cr*.1]],Math.max(1.4,cr*.07));
    bg1=B.c}
  function buildFg(){const{w,h,P,E,dEnd,dn,dc,f}=G;const F=off(w,h),g=F.g;const dN=1.2;
    KINDS.forEach((_,i)=>{const X=LX(i),hw=NL===2?.34:.3;
      /* shadow, side panel, top, cloth runner */
      const side=X<0?hw:X>0?-hw:0;if(side){quad(g,P(X+side,E,dN),P(X+side,E,dEnd),P(X+side,E+.14,dEnd),P(X+side,E+.14,dN),'#4a1e10',{ink:1.3,edge:6,light:false,seed:20+i})}
      quad(g,P(X-hw,E,dEnd),P(X+hw,E,dEnd),P(X+hw,E+.1,dEnd),P(X-hw,E+.1,dEnd),'#4a1e10',{ink:1.2,edge:3,light:false,seed:23+i});
      quad(g,P(X-hw,E,dN),P(X+hw,E,dN),P(X+hw,E,dEnd),P(X-hw,E,dEnd),'#7a3a1c',{ink:1.6,edge:10,seed:26+i,lightA:.3});
      quad(g,P(X-hw*.72,E,dN),P(X+hw*.72,E,dN),P(X+hw*.72,E,dEnd-.04),P(X-hw*.72,E,dEnd-.04),'#f7f0e0',{ink:1.1,edge:8,seed:29+i,lightA:.4,shadowA:.15});
      [-1,1].forEach(s=>{const a=P(X+s*hw*.6,E,dN),b=P(X+s*hw*.6,E,dEnd-.06);line(g,[a,b],Math.max(1.5,f*.004),'#c0303a',40+i+s)});
      /* the gold coaster */
      const c=P(X,E,dc),rx=.17*f/dc,ry=Math.min(rx*.5,(G.yAt(dc-.17)-G.yAt(dc+.17))/2);g.save();g.globalCompositeOperation='multiply';glow(g,c[0],c[1],rx*1.3,'#c99a3e',.35);g.restore();
      paint(g,ellP(c[0],c[1],rx,ry,30),'#e3b44a',{ink:1.4,edge:3,lightA:.6});paint(g,ellP(c[0],c[1],rx*.72,ry*.72,26),'#f3d27a',{ink:1,light:false,edge:2});G['coast'+i]={x:c[0],y:c[1],rx,ry}});
    /* the serving counter along the bottom */
    const cy=G.yAt(dn)+G.ms*.05;paint(g,rectP(-10,cy,w+20,h-cy+10,0,40),'#5a2614',{ink:1.6,edge:10,seed:61});paint(g,rectP(-10,cy-4,w+20,Math.max(8,h*.02),3,40),'#8a4a28',{ink:1.4,edge:3,seed:62});
    line(g,[[0,cy+h*.035],[w,cy+h*.035]],Math.max(3,h*.008),'#d7a640',63);
    fg=F.c}
  layout();
  /* ---------- picking a mode, then starting the clock ---------- */
  const ov=el('div','d58-ov');const card=el('div','d58-card','<h3>Who’s serving?</h3><p>Stop each mug on the gold coaster, right on the beat.</p>');const pickEl=el('div','d58-pick');
  const b1=el('button','','1 Player<small>Tap anywhere or press any key. The right table is picked for you.</small>'),b2=el('button','','2 Players<span class="keys"><kbd>←</kbd>Willow&nbsp;·&nbsp;Fiero<kbd>→</kbd></span><small>Player 1 presses the left arrow for Willow’s table. Player 2 presses the right arrow for Fiero’s. On a phone, tap your side.</small>');b1.type=b2.type='button';
  b1.onclick=()=>go(true);b2.onclick=()=>go(false);pickEl.append(b1,b2);card.append(pickEl);ov.append(card);api.stage.append(ov);setTimeout(()=>b1.focus({preventScroll:true}),80);
  function go(a){assist=a;ov.remove();snd=Sound(api);watchStop(C,snd);chart=buildChart();total=chart.notes.length;chart.notes.forEach(n=>{if(n.lane<2)ltotal[n.lane]++});t0=snd.now()+.3;started=true;mi=0}
  const nowT=()=>snd&&snd.ok?snd.now()-t0:clockT;
  /* ---------- music ---------- */
  function play(e,at){const S=snd;if(!S.ok)return;switch(e.kind){
    case 'mel':S.osc(mf(e.m),at,Math.min(.5,e.d*.9),.022,'triangle');break;
    case 'bass':S.osc(mf(e.m-12),at,.4,.13,'triangle');S.osc(mf(e.m),at,.2,.03,'sine');break;
    case 'stab':{const iv=e.minor?[0,3,7]:[0,4,7];iv.forEach(x=>S.osc(mf(e.m+12+x),at,.16,.018,'triangle'));S.noise(at,.06,.05,'bandpass',2200,1.2);break}
    case 'chug':S.noise(at,e.acc?.09:.06,e.acc?.06:.03,'bandpass',e.acc?500:900,1.4);break;
    case 'bell':S.noise(at,.07,.025,'highpass',7000,1);S.osc(2637,at,.05,.006,'sine');break;
    case 'count':S.osc(e.last?1568:1175,at,.12,.07,'sine');S.osc(e.last?3136:2350,at,.06,.02,'sine');break}}
  function chime(m,q){const S=snd;if(!S||!S.ok)return;const at=S.now();S.osc(mf(m+12),at,.6,q==='perfect'?.075:.055,'sine');S.osc(mf(m+24),at,.3,.02,'sine');if(q==='perfect'){S.osc(mf(m+19),at+.04,.4,.02,'sine')}S.osc(3200,at,.04,.02,'triangle')}
  function splashSnd(){const S=snd;if(!S||!S.ok)return;const at=S.now();S.noise(at,.35,.25,'lowpass',1400,1,.25);S.osc(300,at,.25,.05,'sine',.4)}
  /* ---------- input ---------- */
  function hit(lane){if(!started||ended)return;const t=nowT();let bestN=null,bd=1e9;for(const n of chart.notes){if(n.state!=='wait')continue;if(n.t-t>.3)break;if(!assist&&lane>=0&&n.lane!==lane)continue;const d=Math.abs(t-n.t);if(d<bd){bd=d;bestN=n}}
    if(!bestN||bd>.22){return}const d=t-bestN.t,ad=Math.abs(d);const q=ad<=.075?'perfect':ad<=.14?'good':'ok';bestN.state=q;bestN.hitT=t;bestN.stopY=mugY(bestN,t);
    combo++;best=Math.max(best,combo);const s0=score;if(q==='perfect'){perfect++;score+=100+Math.min(combo,30)*5}else if(q==='good'){good++;score+=60+Math.min(combo,30)*2}else{ok++;score+=30}if(bestN.lane<2){ls[bestN.lane]+=score-s0;lserved[bestN.lane]++}
    chime(bestN.m,q);const c=G['coast'+bestN.lane];const lbl=q==='perfect'?'Perfect!':q==='good'?'Good!':d<0?'A bit early':'Just in time';texts.push({x:c.x,y:c.y-G.ms*1.6,s:lbl,t:0,col:q==='perfect'?'#ffe27a':q==='good'?'#d6f0ff':'#ffe0c8'});
    if(q==='perfect')for(let i=0;i<10;i++)fx.push({x:c.x,y:c.y-G.ms*.5,vx:(R()-.5)*G.ms*5,vy:-R()*G.ms*5,t:0,col:i%2?'#ffe27a':'#fff'});
    if(combo>0&&combo%10===0){banner={t:0,text:combo>=30?'Express service!':combo>=20?'Cocoa champions!':'10 in a row!',sub:''};flash=1}
    const p=pass[bestN.lane];p.mood='want';p.moodT=.3}
  const keyFlash=[0,0];const KEY=NL===2?{ArrowLeft:0,a:0,A:0,'1':0,ArrowRight:1,d:1,D:1,'2':1,ArrowDown:-1,ArrowUp:-1,Enter:-1,' ':-1,s:-1,S:-1,w:-1,W:-1}:{ArrowLeft:0,a:0,A:0,'1':0,ArrowDown:1,ArrowUp:1,Enter:1,' ':1,s:1,S:1,w:1,W:1,'2':1,ArrowRight:2,d:2,D:2,'3':2};
  api.key((e,down)=>{if(!started)return false;if(e.key in KEY){if(down&&!e.repeat){hit(KEY[e.key]);if(KEY[e.key]>=0)keyFlash[KEY[e.key]]=.15}return true}return false});
  api.on(C.c,'pointerdown',e=>{if(!started)return;const[x,y]=C.pos(e);const d=clamp(G.dAt(Math.max(y,G.vy+5)),G.dn*.8,G.dPass);let bl=1,bd=1e9;for(let i=0;i<NL;i++){const sx=G.vx+LX(i)*G.f/d;const dd=Math.abs(x-sx);if(dd<bd){bd=dd;bl=i}}keyFlash[bl]=.15;hit(bl)});
  /* where a mug is on the table at time t */
  function mugY(n,t){const y0=G.yAt(G.dn),y1=G.yAt(G.dc);const k=(t-(n.t-n.tt))/n.tt;return lerp(y0,y1,k)}
  /* ---------- draw ---------- */
  api.loop((dt,now)=>{clockT+=dt;const{w,h,P,E,f}=G;if(started&&snd&&!snd.ok)clockT+=0;T=started?nowT():-99;
    if(started&&snd.ok){while(mi<chart.music.length&&chart.music[mi].t<T+.15){const e=chart.music[mi++];play(e,t0+e.t)}}
    if(started&&!snd.ok){while(mi<chart.music.length&&chart.music[mi].t<T)mi++}
    if(started&&window.__d58auto)for(const n of chart.notes){if(n.t-T>.1)break;if(n.state==='wait'&&T>=n.t+(n.autoOff??(n.autoOff=(R()-.5)*window.__d58auto))&&!(n.lane===1&&window.__d58skipMid))hit(n.lane)}
    /* mugs that slid past: into a lap they go */
    if(started)for(const n of chart.notes){if(n.t-T>3)break;if(n.state==='wait'&&T-n.t>.22){n.state='miss';miss++;combo=0;n.missT=T}}
    const beatPh=started?(()=>{const sg=SONGS[Math.min(2,(chart.notes.find(n=>n.t>T)||{ri:2}).ri)];const spb=60/sg.bpm;return((T%spb)+spb)%spb/spb})():(now*1.6)%1;
    const sway=Math.sin(now*1.2)*.004+Math.sin(now*3.1)*.0015;ctx.save();ctx.translate(w/2,h);ctx.rotate(sway);ctx.translate(-w/2,-h);
    /* the view out of the windows */
    const scroll=now*w*.25;G.wins.forEach(wn=>{if(!wn.side)return;const[bx,by,bw,bh]=bbox(wn.pts);const y1=Math.min(by+bh,h),y0=Math.max(by,0);if(y1<=y0)return;const H=Math.max(40,(y1-y0)*1.15);ctx.save();ctx.clip(wn.path);
      if(wn.side>0){ctx.translate(w,0);ctx.scale(-1,1)}const xx=wn.side>0?w-(bx+bw):bx;land.draw(ctx,xx-4,y1-H,bw+8,H,scroll+xx*3,now,[-2,-2]);ctx.restore()});
    ctx.save();ctx.clip(G.winSide[0]);const bw=G.wins.find(x=>x.side===0).pts;land.draw(ctx,bw[0][0],bw[0][1]-4,bw[1][0]-bw[0][0],(bw[3][1]-bw[0][1])*1.25+4,now*w*.04,now,[.8,.25]);ctx.restore();
    ctx.drawImage(bg1,0,0,w,h);
    /* passengers */
    const k=G.k;pass.forEach((p,i)=>{p.moodT-=dt;const X=LX(i);const o=P(X-.6,E-1.15,G.dPass);const bob=-Math.pow(Math.sin(beatPh*Math.PI),2)*k*.025;p.bob=bob;
      const due=started&&chart.notes.find(n=>n.lane===i&&n.state==='wait'&&n.t-T<.8&&n.t-T>-.2);
      let mood=p.moodT>0?p.mood:due?'want':'idle';if(p.drink&&p.drink.t<1)mood=p.drink.cream?'happy':'drink';if(p.splash>0)mood='shock';
      ctx.drawImage(bodies[p.kind],o[0],o[1]+bob*.5,1.2*k,1.6*k);
      if(p.splash>0){p.splash-=dt;ctx.save();ctx.globalAlpha=clamp(p.splash,0,1)*.85;[[.5,1.0,.08],[.66,1.08,.06],[.58,1.2,.05],[.7,.95,.035]].forEach(([x,y,r])=>paint(ctx,curlyP(o[0]+x*k,o[1]+y*k,r*k,r*k*.8,6,.3,7),'#6a321a',{ink:0,light:false,grainA:.2}));ctx.restore()}
      ctx.drawImage(heads[p.kind][mood],o[0],o[1]+bob,1.2*k,1.6*k);p.o=o});
    ctx.drawImage(fg,0,0,w,h);
    /* empty mugs pile up beside each passenger */
    pass.forEach((p,i)=>{for(let j=0;j<Math.min(p.stack,6);j++){const side=j%2?1:-1,row=(j/2)|0;const q=P(LX(i)+side*.22,E,G.dEnd-.08-row*.12);const s=f/(G.dEnd-.08-row*.12)*G.MW*.62;ctx.globalAlpha=.95;ctx.drawImage(G.mugC,q[0]-s*.6,q[1]-s*1.45,s*1.3,s*1.5);ctx.globalAlpha=1}});
    /* coaster glow when a mug is close */
    if(started)KINDS.forEach((_,i)=>{const n=chart.notes.find(n=>n.lane===i&&n.state==='wait'&&n.t-T<.6&&n.t-T>-.22);if(!n)return;const c=G['coast'+i];const kk=clamp(1-(n.t-T)/.6,0,1);ctx.save();ctx.globalCompositeOperation='lighter';glow(ctx,c.x,c.y,c.rx*2.2,'#ffdf8a',.5*kk);ctx.restore();
      ctx.strokeStyle=`rgba(255,246,210,${.9*kk})`;ctx.lineWidth=Math.max(2,c.rx*.08);ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx*(1+(1-kk)*1.4),c.ry*(1+(1-kk)*1.4),0,0,TAU);ctx.stroke()});
    /* arms: rest, reach for the coaster, lift the mug */
    pass.forEach((p,i)=>{const X=LX(i),o=p.o,kk=k;const sh=[[o[0]+.36*kk,o[1]+.82*kk+p.bob],[o[0]+.84*kk,o[1]+.82*kk+p.bob]];if(p.kind==='snowman'){sh[0]=[o[0]+.26*kk,o[1]+1.0*kk+p.bob];sh[1]=[o[0]+.94*kk,o[1]+1.0*kk+p.bob]}if(p.kind==='fiero'){sh[0]=[o[0]+.42*kk,o[1]+.98*kk+p.bob];sh[1]=[o[0]+.78*kk,o[1]+.98*kk+p.bob]}
      const rest=[P(X-.17,E,G.dEnd-.06),P(X+.17,E,G.dEnd-.06)];const c=G['coast'+i];let hands=rest.map(r=>r.slice());
      const due=started&&chart.notes.find(n=>n.lane===i&&n.state==='wait'&&n.t-T<.5&&n.t-T>-.25);p.reach=lerp(p.reach,due?.35:0,Math.min(1,dt*8));
      if(p.drink){const d=p.drink;d.t+=dt;const a=d.t<.25?ease(d.t/.25):d.t<1.05?1:1-ease((d.t-1.05)/.25);const mouth=[o[0]+.86*kk,o[1]+.66*kk+p.bob];const start=[c.x,c.y];
        const mp=[lerp(start[0],mouth[0],a),lerp(start[1],mouth[1],a)];hands[1]=[mp[0]+kk*.12,mp[1]-kk*.05];hands[0]=[mp[0]-kk*.12,mp[1]-kk*.05];d.mp=mp;d.a=a;if(d.t>1.3){p.drink=null;p.stack++;if(p.stack>6)p.stack=1}}
      else{hands=hands.map((hd,j)=>[lerp(hd[0],c.x+(j?1:-1)*c.rx*.9,p.reach),lerp(hd[1],c.y,p.reach)])}
      const col={willow:'#f4f1ea',snowman:'#6a4428',fiero:'#d39a55'}[p.kind],wd={willow:.1,snowman:.035,fiero:.07}[p.kind]*kk;
      hands.forEach((hd,j)=>{const s=sh[j];const mid=[(s[0]+hd[0])/2+(j?1:-1)*kk*.08,(s[1]+hd[1])/2+kk*.05];limb(ctx,[s,mid,hd],wd,col,Math.max(1,kk*.012));
        if(p.kind==='willow'){paint(ctx,curlyP(hd[0],hd[1],kk*.07,kk*.05,6,.25,j+3),'#f8f6f0',{ink:Math.max(1,kk*.01),light:false,grainA:.3})}
        else if(p.kind==='snowman'){limb(ctx,[hd,[hd[0]+(j?1:-1)*kk*.07,hd[1]-kk*.06]],wd*.7,col,1);limb(ctx,[hd,[hd[0]+(j?1:-1)*kk*.02,hd[1]-kk*.09]],wd*.7,col,1)}
        else{paint(ctx,ellP(hd[0],hd[1],kk*.045,kk*.035,10),'#d39a55',{ink:Math.max(1,kk*.01),light:false,grainA:.3});for(let q=-1;q<=1;q++)line(ctx,[[hd[0]+q*kk*.025,hd[1]+kk*.02],[hd[0]+q*kk*.03,hd[1]+kk*.05]],Math.max(1,kk*.008),INK,q+9)}});
      if(p.drink&&p.drink.mp){const s=G.ms*lerp(1,Math.min(.7,kk*.36/G.ms),p.drink.a);ctx.save();ctx.translate(p.drink.mp[0],p.drink.mp[1]);ctx.rotate(-p.drink.a*.7);ctx.drawImage(p.drink.cream?G.mugCream:G.mugC,-s*.6,-s*1.0,s*1.3,s*1.5);ctx.restore()}});
    /* mugs on the move */
    if(started){for(const n of chart.notes){if(n.t-n.tt-.45>T)break;if(n.done)continue;const lane=n.lane,X=LX(lane);let y,rot=0,lift=0,show=true;const appear=n.t-n.tt-.45;
        if(n.state==='wait'){if(T<n.t-n.tt){y=G.yAt(G.dn);const a=clamp((T-appear)/.2,0,1);lift=(1-a)*G.ms*.6}else y=mugY(n,T);if(n.flip&&T>n.t-n.tt){const kf=clamp((T-(n.t-n.tt))/n.tt,0,1);lift=Math.sin(kf*Math.PI)*G.ms*1.6;rot=kf*TAU}}
        else if(n.state==='miss'){const yEnd=G.yAt(G.dEnd);const tm=T-n.t;y=mugY(n,T);if(y<=yEnd){const tt=T-(n.t+n.tt*(G.yAt(G.dc)-yEnd)/(G.yAt(G.dn)-G.yAt(G.dc)));const ff=clamp((T-n.missT)/.35,0,1);y=yEnd-ff*G.ms*.6;lift=Math.sin(ff*Math.PI)*G.ms*.8;rot=ff*2.5;
            if(ff>=1&&!n.splashed){n.splashed=true;n.done=true;laps++;const p=pass[lane];p.splash=1.4;p.mood='shock';p.moodT=1.2;splashSnd();const c=P(X,E-.4,G.dPass);for(let i=0;i<16;i++)drops.push({x:c[0],y:c[1],vx:(R()-.5)*G.k*2.4,vy:-R()*G.k*2.2,t:0});texts.push({x:c[0],y:c[1]-G.k*.7,s:pick(['Splosh!','Oops! Lap!','Sploosh!','Whoops!']),t:0,col:'#ffd0c0'})}}}
        else{y=n.stopY;const since=T-n.hitT;if(since>.12){const p=pass[lane];if(!p.drink){p.drink={t:0,cream:n.state==='perfect'};n.done=true;show=false}else if(since>1.4){n.done=true;show=false}}}
        if(!show||n.done&&n.state!=='miss')continue;if(n.done)continue;
        const d=G.dAt(y),sc=f/d*G.MW/G.ms*G.ms;const x=G.vx+X*f/d;ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#3a1a0a';ctx.beginPath();ctx.ellipse(x,y,sc*.32,sc*.08,0,0,TAU);ctx.fill();ctx.restore();
        ctx.save();ctx.translate(x,y-lift);ctx.rotate(rot);const cream=n.state==='perfect';ctx.drawImage(cream?G.mugCream:G.mugC,-sc*.6,-sc*1.45,sc*1.3,sc*1.5);
        if(!cream){ctx.globalAlpha=.35;ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,sc*.04);for(let s2=-1;s2<=1;s2+=2){ctx.beginPath();for(let q=0;q<8;q++){const yy=-sc*.85-q*sc*.06;ctx.lineTo(s2*sc*.08+Math.sin(now*5+q*.9+s2)*sc*.05,yy)}ctx.stroke()}}ctx.restore();}}
    /* splashes, sparkles, words */
    for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;d.vy+=G.k*6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.t>.9){drops.splice(i,1);continue}dot(ctx,d.x,d.y,Math.max(1.5,G.k*.025*(1-d.t)),'#6a321a')}
    for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.t+=dt;p.vy+=G.ms*8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t>.8){fx.splice(i,1);continue}ctx.globalAlpha=1-p.t/.8;dot(ctx,p.x,p.y,Math.max(1.5,G.ms*.05),p.col);ctx.globalAlpha=1}
    ctx.restore();
    for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.t+=dt;if(t.t>1){texts.splice(i,1);continue}letter(ctx,t.s,t.x,t.y-t.t*G.ms*.6,Math.max(16,Math.min(w,h)*.04),t.col,{alpha:1-Math.max(0,t.t-.6)/.4,font:'Fredoka, sans-serif',weight:600})}
    /* round banners and the count-in */
    if(started){for(const b of chart.banners){const a=T-b.t;if(a>0&&a<2.6){const al=a<.3?a/.3:a>2.1?(2.6-a)/.5:1;const fs=Math.min(w*.1,h*.11);letter(ctx,b.text,w/2,h*.2,fs,'#fff3c4',{alpha:al,lw:fs*.14});letter(ctx,b.sub,w/2,h*.2+fs*.85,fs*.48,'#fff3c4',{alpha:al,lw:fs*.08})}}
      const cnt=chart.music.filter(e=>e.kind==='count'&&T>=e.t&&T<e.t+.5).pop();if(cnt){const fs=Math.min(w*.14,h*.16);letter(ctx,cnt.last?'Serve!':String(cnt.k+1),w/2,h*.47,fs*(1.2-(T-cnt.t)*.4),'#ffe27a',{alpha:1-(T-cnt.t)*1.6,lw:fs*.12})}
      if(banner){banner.t+=dt;const fs=Math.min(w*.08,h*.09);letter(ctx,banner.text,w/2,h*.33,fs*(1+Math.max(0,.3-banner.t)),'#ffe27a',{alpha:clamp(2-banner.t,0,1),lw:fs*.14});if(banner.t>2)banner=null}
      /* key hints during the first round */
      if(!assist&&NL===2){KINDS.forEach((_,i)=>{const p=P(LX(i),E,G.dn*1.03);const ks=Math.max(30,Math.min(w,h)*.075),x=p[0],y=Math.min(h-ks*1.0,p[1]+ks*.15);const pressed=keyFlash[i]>0;keyFlash[i]=Math.max(0,keyFlash[i]-dt);
        ctx.save();ctx.translate(x,y+(pressed?3:0));ctx.fillStyle='#1c0f06';ctx.beginPath();ctx.roundRect(-ks*.6,-ks*.5+(pressed?0:5),ks*1.2,ks,ks*.22);ctx.fill();ctx.fillStyle=pressed?'#6b4a2a':'#3b2414';ctx.beginPath();ctx.roundRect(-ks*.6,-ks*.5,ks*1.2,ks,ks*.22);ctx.fill();ctx.strokeStyle='rgba(255,243,214,.5)';ctx.lineWidth=2;ctx.stroke();
        letter(ctx,i?'→':'←',0,-ks*.02,ks*.62,'#fff3d6',{stroke:false,font:'Fredoka, sans-serif',weight:700});ctx.restore();
        letter(ctx,G.port?`P${i+1}: ${ls[i]}`:`Player ${i+1}: ${ls[i]}`,G.port?x:x+(i?-1:1)*ks*.8,G.port?y-ks*.85:y,Math.max(13,ks*.34),'#fff3c4',{font:'Fredoka, sans-serif',weight:600,align:G.port?'center':i?'right':'left'})})}}
    paperOverlay(ctx,w,h,.16);vignette(ctx,w,h,.28);
    if(started)api.score(!assist&&NL===2?(G.port?`P1 ${ls[0]} · P2 ${ls[1]}`:`Player 1: ${ls[0]} · Player 2: ${ls[1]}`):`Score ${score}${combo>2?` · ${combo} in a row`:''}`);
    if(started&&!ended&&T>chart.end-1.6){ended=true;const acc=(perfect+good*.8+ok*.5)/Math.max(1,total);const stars=acc>=.75?3:acc>=.45?2:1;
      api.later(()=>{snd&&snd.stop&&snd.stop();api.end({stars,title:stars===3?'Best waiters on the Snowbright Express!':stars===2?'Cocoa for everyone!':'Lots of happy passengers!',
        text:(!assist&&NL===2?`<b>Player 1</b> (Willow’s table): ${ls[0]} points, ${lserved[0]} of ${ltotal[0]} mugs. <b>Player 2</b> (Fiero’s table): ${ls[1]} points, ${lserved[1]} of ${ltotal[1]} mugs. ${ls[0]===ls[1]?'A perfect tie!':`<b>Player ${ls[0]>ls[1]?1:2} wins!</b>`}<br>`:'')+`You served <b>${perfect+good+ok}</b> of ${total} mugs, with <b>${perfect}</b> perfect stops and a best run of <b>${best}</b> in a row.${laps?` Laps soaked: <b>${laps}</b>.`:' Not a single lap soaked!'} Score: <b>${score}</b>.<br>Now make a real mug with the Snowy Hot Chocolate recipe behind door 1.`})},600)}
  });
 }};
const pick=a=>a[(R()*a.length)|0];

/* ---- install: these win over any other file that also fills doors 5 and 8 ---- */
window.SPARE_GAMES=window.SPARE_GAMES||{};
const MINE={5:G5,8:G8};window.__d58=MINE;
[5,8].forEach(d=>{const g=GAMES[d];if(g&&g!==MINE[d]&&g.title)SPARE_GAMES[g.title]=g;
  if(!MINE[d])return;try{Object.defineProperty(GAMES,d,{configurable:true,enumerable:true,get:()=>MINE[d],set:v=>{if(v&&v!==MINE[d]&&v.title)SPARE_GAMES[v.title]=v}})}catch(e){GAMES[d]=MINE[d]}});
window.__d58install=(d,g)=>{MINE[d]=g;const old=GAMES[d];if(old&&old!==g&&old.title)SPARE_GAMES[old.title]=old;try{Object.defineProperty(GAMES,d,{configurable:true,enumerable:true,get:()=>MINE[d],set:v=>{if(v&&v!==MINE[d]&&v.title)SPARE_GAMES[v.title]=v}})}catch(e){GAMES[d]=g}};
window.__d58kit={rng,shade,rgba,off,paint,ink,line,limb,dot,glow,letter,paperOverlay,vignette,ellP,polyP,rectP,curlyP,toPath,bbox,scenery,sceneryName,Sound,mf,drawMug,clamp,lerp,ease,easeIO,TAU,INK,grainPat};
}
boot();
})();
