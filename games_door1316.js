/* Door games 13 to 16: Zip Line Escape (13), Letter Sorting Chute (14), Memory Match (15), Twin-Knob Sketch (16).
   Loaded by a small loader at the end of doors.js. The games these replace are kept in window.SPARE_GAMES. */
(function(){
if(!window.GAMES||!window.GKIT||window.__games1316)return;window.__games1316=1;
const {rnd,pick,shuffle,el,sfx,star5}=GKIT;const R=Math.random;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeOut=t=>1-Math.pow(1-t,3);
const beep=(f,t,d,v,ty)=>{try{if(typeof tone==='function')tone(f,t,d,v,ty)}catch(e){}};
const FAM_NAMES=['Kevin','Cali','Hudson','Sterling','Jasper','Bowen','Mattia'];
const INK='#3b2414';
const ok=i=>i&&i.complete&&i.naturalWidth;
const hold=k=>k===' '||k==='Enter';
/* shared drawing helpers in the village's ink-and-watercolour style */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}
function wash(ctx,p,col,o={}){ // flat wash + light-to-shade gradient + pooled rim + ink line
  ctx.fillStyle=col;ctx.fill(p);ctx.save();ctx.clip(p);
  if(o.g){const[x0,y0,x1,y1]=o.g;const gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,o.light||'rgba(255,248,235,.42)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,o.dark||'rgba(40,30,70,.32)');ctx.fillStyle=gr;ctx.fillRect(-1e4,-1e4,2e4,2e4)}
  if(o.tex)o.tex();
  ctx.strokeStyle=col.startsWith('#')?shade(col,-.4):'rgba(0,0,0,.3)';ctx.globalAlpha=.32;ctx.lineWidth=(o.lw||1.4)*2;ctx.stroke(p);ctx.globalAlpha=1;ctx.restore();
  if(o.ink!==false){ctx.strokeStyle=o.inkCol||INK;ctx.lineWidth=o.lw||1.4;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}}
let grainPat=null;
function grain(ctx,w,h,a=.16){ // watercolour paper grain, multiplied over the scene
  if(!grainPat){const g=document.createElement('canvas');g.width=g.height=180;const x=g.getContext('2d'),id=x.createImageData(180,180);
    for(let i=0;i<id.data.length;i+=4){const v=200+R()*55;id.data[i]=v;id.data[i+1]=v*.96;id.data[i+2]=v*.88;id.data[i+3]=255}x.putImageData(id,0,0);grainPat=ctx.createPattern(g,'repeat')}
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a;ctx.fillStyle=grainPat;ctx.fillRect(0,0,w,h);ctx.restore()}
function vignette(ctx,w,h,a=.45){const g=ctx.createRadialGradient(w/2,h*.48,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.62);g.addColorStop(0,'rgba(20,14,30,0)');g.addColorStop(1,`rgba(20,14,30,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
function label(ctx,t,x,y,size,fill='#fff3c4',stroke='#3b2414',font='"IM Fell English SC", Georgia, serif',align='center'){ctx.save();ctx.font=`400 ${size}px ${font}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size*.14);ctx.strokeStyle=stroke;ctx.strokeText(t,x,y);ctx.fillStyle=fill;ctx.fillText(t,x,y);ctx.restore()}
function uiText(ctx,t,x,y,size,fill='#fff8e6',stroke='#3b2414',align='center'){label(ctx,t,x,y,size,fill,stroke,'Fredoka, "Trebuchet MS", sans-serif',align)}
function Snow(n){const f=[];for(let i=0;i<n;i++)f.push({x:R(),y:R(),r:rnd(.5,1.8),s:rnd(.03,.09),ph:R()*6});
  return{draw(ctx,w,h,dt,t,wind=0,a=.85){ctx.fillStyle=`rgba(255,255,255,${a})`;const u=Math.min(w,h)/400;for(const p of f){p.y+=p.s*dt*(1+p.r*.4);p.x+=(wind*.25+Math.sin(t*.7+p.ph)*.01)*dt*p.r;if(p.y>1.02){p.y=-.02;p.x=R()}p.x=(p.x+1)%1;ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.r*u*1.6,0,6.283);ctx.fill()}}}}
function sparks(){const a=[];return{burst(x,y,n=10,col='255,226,120',sp=1){for(let i=0;i<n;i++){const ang=R()*6.283,v=rnd(.4,1)*sp;a.push({x,y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v-.3,t:0,col,r:rnd(.6,1.2)})}},
  draw(ctx,dt,u){for(let i=a.length-1;i>=0;i--){const p=a[i];p.t+=dt;p.x+=p.vx*u*60*dt;p.y+=p.vy*u*60*dt;p.vy+=dt*1.2;const k=1-p.t/.8;if(k<=0){a.splice(i,1);continue}ctx.fillStyle=`rgba(${p.col},${k})`;star5(ctx,p.x,p.y,u*1.4*p.r);ctx.fill()}}}}
function popText(){const a=[];return{add(x,y,t,col){a.push({x,y,t:0,s:t,col})},draw(ctx,dt,u){for(let i=a.length-1;i>=0;i--){const p=a[i];p.t+=dt;if(p.t>1){a.splice(i,1);continue}ctx.globalAlpha=Math.min(1,(1-p.t)*2);uiText(ctx,p.s,p.x,p.y-p.t*u*7,u*4.6*(p.t<.15?.6+p.t/.15*.4:1),p.col||'#fff3c4');ctx.globalAlpha=1}}}}
function banner(ctx,t,w,h,k,y=.5){if(k<=0)return;ctx.save();ctx.globalAlpha=clamp(k,0,1);const s=Math.min(w*.11,h*.14);label(ctx,t,w/2,h*y,s);ctx.restore()}
const NEW={};
/* ---- coded scenery, in the same clean storybook style as the Thin Ice Express world ---- */
const seeded=s=>{s=(Math.abs(s|0)%2147483646)+1;const f=()=>(s=(s*16807)%2147483647)/2147483647;f();f();f();return f};
function nightSky(ctx,x,y,w,h,t,o={}){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.top||'#0b1434');g.addColorStop(.6,o.mid||'#24305e');g.addColorStop(1,o.low||'#5a5f8e');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  const r=seeded(o.seed||42);for(let i=0;i<(o.stars||90);i++){const sx=x+r()*w,sy=y+r()*h*.8,tw=.5+.5*Math.sin(t*2+i),big=r()<.15;ctx.fillStyle=`rgba(255,250,230,${.25+tw*.5*r()})`;ctx.fillRect(sx,sy,big?2:1.2,big?2:1.2)}
  if(o.moon!==false){const mx=x+w*(o.mx||.8),my=y+h*(o.my||.25),mr=o.mr||Math.min(w,h)*.07;const mg=ctx.createRadialGradient(mx,my,0,mx,my,mr*4);mg.addColorStop(0,'rgba(255,248,220,.35)');mg.addColorStop(1,'rgba(255,248,220,0)');ctx.fillStyle=mg;ctx.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);
    ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(mx,my,mr,0,6.283);ctx.fill();ctx.fillStyle='rgba(220,210,180,.35)';ctx.beginPath();ctx.arc(mx-mr*.3,my-mr*.15,mr*.22,0,6.283);ctx.arc(mx+mr*.25,my+mr*.3,mr*.15,0,6.283);ctx.fill()}}
function hill(ctx,x,y,w,h,base,amp,seed,c0,c1,off=0){const r=seeded(seed);const ph=[r()*6,r()*6,r()*6],fr=[r()*2+1,r()*3+2,r()*5+4];
  const yAt=xx=>{const k=(xx-x)/w+off;return base-amp*(Math.sin(k*fr[0]*3+ph[0])*.5+Math.sin(k*fr[1]*3+ph[1])*.3+Math.sin(k*fr[2]*3+ph[2])*.2)};
  const g=ctx.createLinearGradient(0,base-amp,0,y+h);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y+h);for(let i=0;i<=48;i++){const xx=x+w*i/48;ctx.lineTo(xx,yAt(xx))}ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();return yAt}
function pine(ctx,cx,base,H,o={}){const W=H*(o.wide||.42),tiers=o.tiers||4,dark=o.dark||'#1d4a36',lite=o.lite||'#2f6b4c';
  ctx.fillStyle=o.trunk||'#4a2e1c';ctx.fillRect(cx-H*.035,base-H*.12,H*.07,H*.12);
  for(let i=0;i<tiers;i++){const k=i/tiers,y0=base-H*.12-H*.88*(1-k),y1=base-H*.12-H*.88*(1-k-1/tiers)*.92+H*.05,hw=W*(.35+.65*(i+1)/tiers)/2;
    const g=ctx.createLinearGradient(cx-hw,0,cx+hw,0);g.addColorStop(0,lite);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx,y0-H*.03);ctx.lineTo(cx+hw,y1);ctx.quadraticCurveTo(cx,y1+H*.04,cx-hw,y1);ctx.closePath();ctx.fill();
    if(o.snow!==false){ctx.fillStyle=o.snowCol||'rgba(244,248,255,.95)';ctx.beginPath();ctx.moveTo(cx,y0-H*.03);ctx.lineTo(cx+hw*.55,y0+(y1-y0)*.5);ctx.quadraticCurveTo(cx+hw*.2,y0+(y1-y0)*.42,cx,y0+(y1-y0)*.5);ctx.quadraticCurveTo(cx-hw*.2,y0+(y1-y0)*.42,cx-hw*.55,y0+(y1-y0)*.5);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.moveTo(cx+hw,y1);ctx.quadraticCurveTo(cx,y1+H*.04,cx-hw,y1);ctx.quadraticCurveTo(cx,y1+H*.015,cx+hw,y1);ctx.fill()}}}
function cottage(ctx,x,base,s,seed,t,o={}){const r=seeded(seed);const w=s*(1+r()*.5),h=s*(.6+r()*.3),rh=s*(.45+r()*.2),wall=o.wall||['#8a5a3c','#a8743e','#7a6a5c','#9b3b34','#c9a46a'][(r()*5)|0];
  ctx.fillStyle='rgba(20,30,60,.25)';ctx.beginPath();ctx.ellipse(x,base,w*.62,s*.08,0,0,6.283);ctx.fill();
  const wg=ctx.createLinearGradient(x-w/2,0,x+w/2,0);wg.addColorStop(0,shade(wall,.1));wg.addColorStop(1,shade(wall,-.3));ctx.fillStyle=wg;ctx.fillRect(x-w/2,base-h,w,h);
  // chimney + smoke
  const chx=x+w*(r()<.5?-.25:.25);ctx.fillStyle='#6b4a3a';ctx.fillRect(chx-s*.06,base-h-rh*.9,s*.12,rh*.6);
  if(o.smoke!==false){ctx.fillStyle='rgba(230,236,250,.18)';for(let i=0;i<5;i++){const k=((t*.25+i/5+r())%1);ctx.beginPath();ctx.arc(chx+Math.sin(k*5+seed)*s*.12*k,base-h-rh*.9-k*s*1.2,s*(.05+k*.1),0,6.283);ctx.fill()}}
  // roof with snow
  ctx.fillStyle='#4a3040';ctx.beginPath();ctx.moveTo(x-w/2-s*.08,base-h);ctx.lineTo(x,base-h-rh);ctx.lineTo(x+w/2+s*.08,base-h);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(x-w/2-s*.1,base-h+s*.02);ctx.lineTo(x,base-h-rh-s*.04);ctx.lineTo(x+w/2+s*.1,base-h+s*.02);ctx.quadraticCurveTo(x+w*.25,base-h-s*.06,x,base-h-s*.02);ctx.quadraticCurveTo(x-w*.25,base-h-s*.08,x-w/2-s*.1,base-h+s*.02);ctx.fill();
  // glowing windows + door
  const n=w>s*1.25?2:1;for(let i=0;i<n;i++){const wx=x+(n===1?-w*.18:(i?w*.22:-w*.22)),wy=base-h*.62,ws=s*.16;const gl=ctx.createRadialGradient(wx,wy,0,wx,wy,ws*2.6);gl.addColorStop(0,'rgba(255,200,110,.45)');gl.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gl;ctx.fillRect(wx-ws*2.6,wy-ws*2.6,ws*5.2,ws*5.2);
    ctx.fillStyle=`rgb(255,${205+Math.sin(t*3+seed+i)*10|0},120)`;ctx.fillRect(wx-ws/2,wy-ws/2,ws,ws);ctx.fillStyle='rgba(80,40,20,.7)';ctx.fillRect(wx-ws*.04,wy-ws/2,ws*.08,ws);ctx.fillRect(wx-ws/2,wy-ws*.04,ws,ws*.08)}
  if(n===1){ctx.fillStyle='#3a2416';ctx.fillRect(x+w*.12,base-h*.55,s*.18,h*.55);ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.arc(x+w*.12+s*.09,base-h*.4,s*.05,0,6.283);ctx.fill()}
  ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.ellipse(x,base,w*.62,s*.06,0,Math.PI,0);ctx.fill()}
function cached(key,w,h,draw){const c=cached.m||(cached.m={});let o=c[key];const d=Math.min(2,devicePixelRatio||1);if(!o||o.w!==w||o.h!==h){const cv=document.createElement('canvas');cv.width=Math.max(1,w*d|0);cv.height=Math.max(1,h*d|0);const x=cv.getContext('2d');x.scale(d,d);draw(x,w,h);o=c[key]={cv,w,h}}return o.cv}

/* ===================== Door 13: Zip Line Escape ===================== */
// the shared family characters live in family.js; load it if the page hasn't
if(!window.FAMILY&&!document.querySelector('script[src*="family.js"]')){const s=document.createElement('script');s.src='family.js';s.charset='utf-8';document.head.append(s)}
const RIDERS=[['kevin','Kevin'],['cali','Cali'],['hudson','Hudson'],['sterling','Sterling'],['jasper','Jasper'],['bowen','Bowen'],['mattia','Mattia']];
const zipCss=`.zpick{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2vmin,18px);padding:12px;z-index:2;background:radial-gradient(ellipse at 50% 50%,rgba(10,12,32,.72) 0,rgba(10,12,32,.45) 55%,rgba(10,12,32,.15) 100%)}
.zpick h3{margin:0;font:400 clamp(24px,5vmin,46px)/1 var(--tag);color:#fff3c4;text-shadow:0 2px 0 #1a1030,0 0 14px rgba(0,0,0,.6);text-align:center}
.zpick .row{display:flex;flex-wrap:wrap;gap:clamp(6px,1.4vmin,14px);justify-content:center;max-width:980px}
.zpick button{border:0;cursor:pointer;border-radius:16px;background:linear-gradient(#fbf3dc,#ead7ac);box-shadow:0 4px 0 #a5762a,0 8px 16px rgba(0,0,0,.35);padding:6px 6px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 clamp(13px,2vmin,18px)/1 var(--ui);color:#3b2414}
.zpick button canvas{width:clamp(56px,11vmin,104px);height:clamp(70px,14vmin,130px)}
.zpick button:focus-visible{outline:4px solid #ffe27a;outline-offset:3px}
.zpads{position:absolute;inset:auto 0 0 0;display:flex;justify-content:space-between;padding:0 clamp(10px,2.5vmin,28px) clamp(10px,2.5vmin,28px);pointer-events:none;z-index:3}
.zpads[hidden]{display:none}
.zpad{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;border:0;cursor:pointer;width:clamp(76px,15vmin,130px);height:clamp(76px,15vmin,130px);border-radius:50%;background:radial-gradient(circle at 40% 30%,#fff6dc,#e9c98a 70%,#b98a3e);box-shadow:0 5px 0 #7a5420,0 10px 20px rgba(0,0,0,.4);color:#3b2414;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;opacity:.9;transition:transform .08s}
.zpad span{font-size:clamp(26px,5.5vmin,46px);line-height:1}.zpad b{font:600 clamp(11px,1.9vmin,16px)/1 var(--ui)}
.zpad.on{transform:translateY(4px);box-shadow:0 1px 0 #7a5420,0 4px 10px rgba(0,0,0,.4);background:radial-gradient(circle at 40% 30%,#fffbe8,#ffd970 70%,#d39a2e)}`;{const st=document.createElement('style');st.textContent=zipCss;document.head.append(st)}
function snowmanDraw(ctx,x,base,H,sc,t){ // a big friendly snowman, base on the ground
  const r1=H*.21,r2=H*.15,r3=H*.11,y1=base-r1,y2=y1-r1-r2*.75,y3=y2-r2-r3*.7;
  ctx.fillStyle='rgba(30,40,80,.25)';ctx.beginPath();ctx.ellipse(x,base,r1*1.2,r1*.22,0,0,6.283);ctx.fill();
  for(const[yy,rr]of[[y1,r1],[y2,r2],[y3,r3]]){const g=ctx.createRadialGradient(x-rr*.35,yy-rr*.4,rr*.1,x,yy,rr);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#b9c9e4');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,yy,rr,0,6.283);ctx.fill()}
  ctx.strokeStyle='#5a3a20';ctx.lineWidth=H*.016;ctx.lineCap='round';const wv=Math.sin(t*3+x)*.15;
  ctx.beginPath();ctx.moveTo(x-r2*.8,y2);ctx.lineTo(x-r2*1.9,y2-r2*(.6+wv));ctx.moveTo(x-r2*1.55,y2-r2*.4);ctx.lineTo(x-r2*1.8,y2-r2*.05);ctx.moveTo(x+r2*.8,y2);ctx.lineTo(x+r2*1.9,y2-r2*(.7-wv));ctx.stroke();
  ctx.fillStyle=sc;ctx.beginPath();ctx.ellipse(x,y2-r2*.8,r2*.9,r2*.22,0,0,6.283);ctx.fill();ctx.fillRect(x+r2*.2,y2-r2*.8,r2*.3,r2*.9);
  ctx.fillStyle='#2a2430';for(const s of[-1,1]){ctx.beginPath();ctx.arc(x+s*r3*.35,y3-r3*.15,r3*.1,0,6.283);ctx.fill()}for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x,y2-r2*.3+i*r2*.35+(i?0:0),r2*.08,0,6.283);ctx.fill()}
  ctx.fillStyle='#ef8a2c';ctx.beginPath();ctx.moveTo(x,y3);ctx.lineTo(x-r3*.9,y3+r3*.12);ctx.lineTo(x,y3+r3*.22);ctx.fill();
  ctx.fillStyle='#22202a';ctx.fillRect(x-r3*.75,y3-r3*.95,r3*1.5,r3*.18);ctx.fillRect(x-r3*.5,y3-r3*1.75,r3,r3*.85);ctx.fillStyle='#c62f3a';ctx.fillRect(x-r3*.5,y3-r3*1.1,r3,r3*.16);
  return y3-r3*1.75}
function fenceDraw(ctx,x,base,top,w){ // a snowy mound with a fence on top
  const mh=(base-top)*.45;const g=ctx.createLinearGradient(0,base-mh,0,base);g.addColorStop(0,'#f4f8ff');g.addColorStop(1,'#bccbe6');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w*.9,base);ctx.quadraticCurveTo(x,base-mh*2,x+w*.9,base);ctx.closePath();ctx.fill();
  const ft=base-mh;ctx.fillStyle='#7a4a26';ctx.strokeStyle='#3b2414';ctx.lineWidth=1.5;for(let i=-2;i<=2;i++){const px=x+i*w*.22,ph=(ft-top)+mh*(1-Math.pow(i/3,2))*.2;ctx.beginPath();ctx.moveTo(px-w*.05,ft+mh*.3);ctx.lineTo(px-w*.05,top+((i+2)%2)*w*.02);ctx.lineTo(px,top-w*.04+((i+2)%2)*w*.02);ctx.lineTo(px+w*.05,top+((i+2)%2)*w*.02);ctx.lineTo(px+w*.05,ft+mh*.3);ctx.closePath();ctx.fill();ctx.stroke()}
  ctx.fillStyle='#8a5a30';for(const yy of[top+(ft-top)*.3,top+(ft-top)*.7]){ctx.fillRect(x-w*.5,yy,w,w*.06);ctx.strokeRect(x-w*.5,yy,w,w*.06)}
  ctx.fillStyle='#f4f8ff';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.ellipse(x+i*w*.22,top-w*.03+((i+2)%2)*w*.02,w*.07,w*.03,0,0,6.283);ctx.fill()}ctx.fillRect(x-w*.5,top+(ft-top)*.3-w*.02,w,w*.025)}
function fortDraw(ctx,x,base,s,t,throwK){ // a snow fort with a kid popping up to throw
  const pop=Math.sin(clamp(throwK,0,1)*Math.PI);ctx.fillStyle='#3a5a8a';ctx.beginPath();ctx.arc(x,base-s*.55-pop*s*.35,s*.18,0,6.283);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(x,base-s*.62-pop*s*.35,s*.19,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,base-s*.82-pop*s*.35,s*.06,0,6.283);ctx.fill();
  ctx.fillStyle='#f0c7a0';ctx.beginPath();ctx.arc(x,base-s*.55-pop*s*.35,s*.13,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.arc(x-s*.05,base-s*.56-pop*s*.35,s*.02,0,6.283);ctx.arc(x-s*.12,base-s*.56-pop*s*.35,s*.02,0,6.283);ctx.fill();
  const g=ctx.createLinearGradient(0,base-s*.5,0,base);g.addColorStop(0,'#f4f8ff');g.addColorStop(1,'#b4c4e2');ctx.fillStyle=g;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.roundRect(x+i*s*.2-s*.1,base-s*.42-(i%2?0:s*.08),s*.2,s*.18,s*.04);ctx.fill()}ctx.fillRect(x-s*.7,base-s*.28,s*1.4,s*.28);
  ctx.strokeStyle='rgba(120,140,180,.6)';ctx.lineWidth=1;for(let i=-3;i<=3;i++)ctx.strokeRect(x+i*s*.2-s*.1,base-s*.28,s*.2,s*.14)}
function birdDraw(ctx,x,y,s,t,ph){const f=Math.sin(t*16+ph);ctx.save();ctx.translate(x,y);ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.ellipse(0,0,s*.5,s*.32,0,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(-s*.25,-s*.2);ctx.lineTo(-s*.1,-s*.55);ctx.lineTo(s*.05,-s*.2);ctx.fill();
  ctx.fillStyle='#a8232f';ctx.beginPath();ctx.moveTo(0,-s*.05);ctx.quadraticCurveTo(s*.2,-s*.9*f,s*.55,-s*.6*f);ctx.quadraticCurveTo(s*.3,-s*.1,0,s*.05);ctx.fill();ctx.beginPath();ctx.moveTo(s*.4,0);ctx.lineTo(s*.85,-s*.12);ctx.lineTo(s*.85,s*.18);ctx.fill();
  ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.ellipse(-s*.32,-s*.02,s*.12,s*.1,0,0,6.283);ctx.fill();ctx.fillStyle='#ef9a2c';ctx.beginPath();ctx.moveTo(-s*.48,-s*.05);ctx.lineTo(-s*.68,0);ctx.lineTo(-s*.48,s*.06);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-s*.36,-s*.08,s*.035,0,6.283);ctx.fill();ctx.restore()}
function bellDraw(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*6)*.25);const g=ctx.createRadialGradient(-s*.2,-s*.2,0,0,0,s*.7);g.addColorStop(0,'#fff2b0');g.addColorStop(1,'#c7851b');
  const gl=ctx.createRadialGradient(0,0,0,0,0,s*1.4);gl.addColorStop(0,'rgba(255,226,120,.35)');gl.addColorStop(1,'rgba(255,226,120,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,s*1.4,0,6.283);ctx.fill();
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-s*.55);ctx.bezierCurveTo(-s*.45,-s*.55,-s*.4,0,-s*.55,s*.35);ctx.lineTo(s*.55,s*.35);ctx.bezierCurveTo(s*.4,0,s*.45,-s*.55,0,-s*.55);ctx.fill();ctx.strokeStyle='#8d5a10';ctx.lineWidth=Math.max(1,s*.06);ctx.stroke();
  ctx.fillStyle='#b07614';ctx.beginPath();ctx.arc(0,s*.45,s*.13,0,6.283);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.ellipse(-s*.15,-s*.62,s*.16,s*.09,-.5,0,6.283);ctx.ellipse(s*.15,-s*.62,s*.16,s*.09,.5,0,6.283);ctx.fill();ctx.restore()}
function treehouseDraw(ctx,x,ground,platY,s,t){ // giant pine trunk, a cosy hut on a platform, warm windows, string lights
  const tw=s*.22;const tg=ctx.createLinearGradient(x-tw,0,x+tw,0);tg.addColorStop(0,'#3a2416');tg.addColorStop(.4,'#7a5236');tg.addColorStop(1,'#2e1c10');ctx.fillStyle=tg;ctx.beginPath();ctx.moveTo(x-tw*1.4,ground);ctx.quadraticCurveTo(x-tw,ground-s*.3,x-tw*.8,-s);ctx.lineTo(x+tw*.8,-s);ctx.quadraticCurveTo(x+tw,ground-s*.3,x+tw*1.4,ground);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(20,10,4,.4)';ctx.lineWidth=2;for(let yy=ground-s*.1;yy>0;yy-=s*.13){ctx.beginPath();ctx.moveTo(x-tw*.6,yy);ctx.quadraticCurveTo(x,yy+s*.03,x+tw*.5,yy-s*.01);ctx.stroke()}
  for(const[yy,L,sd]of[[platY-s*1.1,s*.9,-1],[platY-s*1.3,s*.8,1],[platY+s*.5,s*.7,1],[platY-s*.5,s*1,1]]){ctx.save();ctx.translate(x,yy);ctx.scale(sd,1);pine(ctx,L*.5,s*.18,L*.42,{wide:2.2,tiers:2,dark:'#1d3f34',lite:'#2c5a48'});ctx.restore()}
  const pw=s*1.3,ph=s*.08;ctx.fillStyle='#6b4022';ctx.fillRect(x-pw*.55,platY,pw,ph);ctx.fillStyle='#8a5a30';for(let i=0;i<9;i++)ctx.fillRect(x-pw*.55+i*pw/9,platY,pw/9-2,ph*.6);
  ctx.strokeStyle='#5a3418';ctx.lineWidth=s*.03;for(const k of[-.45,.4]){ctx.beginPath();ctx.moveTo(x+pw*k,platY+ph);ctx.lineTo(x+tw*Math.sign(k)*.5,platY+s*.45);ctx.stroke()}
  ctx.strokeStyle='#e0c890';ctx.lineWidth=s*.012;for(const k of[-.53,.43]){ctx.beginPath();ctx.moveTo(x+pw*k,platY);ctx.lineTo(x+pw*k,platY-s*.2);ctx.stroke()}ctx.beginPath();ctx.moveTo(x-pw*.53,platY-s*.2);ctx.lineTo(x+pw*.43,platY-s*.2);ctx.stroke();
  const hx=x+s*.05,hw=s*.75,hh=s*.55;const wg=ctx.createLinearGradient(hx-hw/2,0,hx+hw/2,0);wg.addColorStop(0,'#b07a44');wg.addColorStop(1,'#6b4022');ctx.fillStyle=wg;ctx.fillRect(hx-hw/2,platY-hh,hw,hh);
  ctx.strokeStyle='rgba(40,18,4,.35)';ctx.lineWidth=1.5;for(let yy=platY-hh;yy<platY;yy+=hh/6){ctx.beginPath();ctx.moveTo(hx-hw/2,yy);ctx.lineTo(hx+hw/2,yy);ctx.stroke()}
  const gl=ctx.createRadialGradient(hx+hw*.18,platY-hh*.55,0,hx+hw*.18,platY-hh*.55,s*.6);gl.addColorStop(0,'rgba(255,200,110,.5)');gl.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gl;ctx.fillRect(hx-s,platY-s*1.2,s*2,s*1.2);
  ctx.fillStyle='#ffd27a';ctx.fillRect(hx+hw*.05,platY-hh*.75,hw*.28,hh*.35);ctx.fillStyle='#3a2416';ctx.fillRect(hx-hw*.38,platY-hh*.7,hw*.26,hh*.7);
  ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.arc(hx-hw*.25,platY-hh*.5,s*.045,0,6.283);ctx.fill();
  ctx.fillStyle='#5a2e2e';ctx.beginPath();ctx.moveTo(hx-hw*.62,platY-hh);ctx.lineTo(hx,platY-hh-s*.35);ctx.lineTo(hx+hw*.62,platY-hh);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(hx-hw*.66,platY-hh+s*.02);ctx.lineTo(hx,platY-hh-s*.38);ctx.lineTo(hx+hw*.66,platY-hh+s*.02);ctx.quadraticCurveTo(hx,platY-hh-s*.08,hx-hw*.66,platY-hh+s*.02);ctx.fill();
  for(let i=0;i<9;i++){const k=i/8,lx=hx-hw*.62+hw*1.24*k,ly=platY-hh+s*.03+Math.sin(k*Math.PI)*s*.05;const c=['255,90,90','255,210,90','120,200,255'][i%3],on=Math.sin(t*3+i)>-.4;ctx.fillStyle=on?`rgb(${c})`:'#555';ctx.beginPath();ctx.arc(lx,ly,s*.018,0,6.283);ctx.fill()}
  // flag
  ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx,platY-hh-s*.36);ctx.lineTo(hx,platY-hh-s*.6);ctx.stroke();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(hx,platY-hh-s*.6);ctx.quadraticCurveTo(hx+s*.12,platY-hh-s*.56+Math.sin(t*5)*s*.02,hx+s*.2,platY-hh-s*.53);ctx.lineTo(hx,platY-hh-s*.47);ctx.fill()}
NEW[13]={title:'Zip Line Escape',type:'Action',icon:'bell',startLabel:'Choose your rider',againLabel:'Zip again',
 how:'Zip from the house all the way to the treehouse! Press UP to lift your legs over snowmen and fences. Press DOWN to drop low under snowballs and birds. Three bumps and you fall off into the snow! On a phone or tablet, use the big arrow buttons. Grab the golden bells on the way. Take turns: everyone can have a go!',
 start(api){const C=api.canvas(),ctx=C.ctx,sp=sparks(),pt=popText();C.c.style.cursor='default';let rider=null,pickT=0;
  // the world, in units of the screen height
  const LEN=30,END=LEN+1.2;let T=0,st='pick',x=-.15,v=0,hits=0,bells=0,inv=0,spin=0,spinV=0,tuck=0,tuckT=0,duck=0,press=null,holdK=false,downAt=0,doneT=0,swing=0,swingV=0,flash=0;
  const obs=[],fly=[],bl=[];const r=seeded((Math.random()*1e6)|0);
  { let wx=2.2,i=0;while(wx<LEN-1.4){const pr=wx/LEN;const k=r();const gap=lerp(1.5,1.05,pr)*rnd(.9,1.15);
      if(k<.32)obs.push({k:'snowman',x:wx,sc:pick(['#c62f3a','#2f6fd0','#2f8a4f','#e0a030'])});else if(k<.52)obs.push({k:'fence',x:wx});else if(k<.68)obs.push({k:'pine',x:wx});
      else if(k<.86)obs.push({k:'fort',x:wx+.4,thrown:false});else obs.push({k:'birds',x:wx+.6,sent:false,n:2+((r()*2)|0)});
      const last=obs[obs.length-1];
      if(last.k==='fort'||last.k==='birds'){for(let j=0;j<3;j++)bl.push({x:wx+.5+j*.16,y:.63})}else{bl.push({x:wx,y:.44});if(r()<.5)bl.push({x:wx+gap*.5,y:.4})}
      wx+=gap+(last.k==='fort'||last.k==='birds'?.5:0);i++}}
  // controls: UP lifts the legs, DOWN ducks (keys, or the two big arrow pads on screen)
  let upH=false,dnH=false;
  const setUp=d=>{if(d&&!upH&&st==='go'){tuckT=.4;if(!(window.SFXB&&SFXB.play('10D')))beep(700,0,.06,.03,'triangle')}upH=d;if(d)dnH=false};
  const setDn=d=>{if(d&&!dnH&&st==='go'){beep(420,0,.06,.03,'triangle')}dnH=d;if(d){upH=false;tuckT=0}};
  const pads=el('div','zpads');const mk=(cls,lab,fn)=>{const b=el('button','zpad '+cls,lab);b.type='button';b.tabIndex=-1;
    const on=e=>{e.preventDefault();fn(true);b.classList.add('on')},off=()=>{fn(false);b.classList.remove('on')};
    b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);b.addEventListener('contextmenu',e=>e.preventDefault());pads.append(b)};
  mk('up','<span>▲</span><b>Legs up</b>',setUp);mk('dn','<span>▼</span><b>Duck</b>',setDn);pads.hidden=true;api.stage.append(pads);
  api.key((e,d)=>{const k=e.key;if(k==='ArrowUp'||k==='w'||k==='W'||k===' '||k==='Enter'){if(!e.repeat)setUp(d);return true}if(k==='ArrowDown'||k==='s'||k==='S'){if(!e.repeat)setDn(d);return true}return false});
  // pick a rider
  const pk=el('div','zpick','<h3>Who’s riding the zip line?</h3>');const row=el('div','row');pk.append(row);api.stage.append(pk);
  const fam=()=>window.FAMILY;
  RIDERS.forEach(([id,name],i)=>{const b=el('button','',`<canvas></canvas>${name}`);b.type='button';row.append(b);const cv=b.querySelector('canvas');
    const paint=()=>{const F=fam();if(!F||!F.byId[id])return false;const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth||80,H=cv.clientHeight||100;cv.width=W*d;cv.height=H*d;const x=cv.getContext('2d');x.scale(d,d);F.use(x);try{F.drawPerson(F.byId[id],W/2,H*.96,H*.9,1+i,{pose:'stand'})}catch(e){}return true};
    if(!paint()){const iv=setInterval(()=>{if(paint())clearInterval(iv)},200);api.later(()=>clearInterval(iv),8000)}
    b.onclick=()=>{rider={id,name};pk.remove();st='ready';T=0;sfx.good()}});
  setTimeout(()=>row.children[2]&&row.children[2].focus({preventScroll:true}),80);
  let G={};
  api.loop((dt,now)=>{const w=C.w,h=Math.min(C.h,C.w*1.1),H=h,oy=C.h-h;pickT+=dt;T+=dt;
   // speed: whoosh down the line, slow into the treehouse
   if(st==='ready'&&T>1.6){st='go';if(!(window.SFXB&&SFXB.play('10A'))){beep(520,0,.2,.05,'triangle');beep(780,.1,.3,.05,'triangle')}}
   if(st==='go'){const pr=clamp(x/LEN,0,1);let target=lerp(.5,.78,pr);if(x>END-2)target=Math.max(.12,(END-x)*.4);if(inv>.8)target*=.6;v=lerp(v,target,dt*1.5);x+=v*dt;
     if(x>=END-.01){x=END;st='land';doneT=T;if(!(window.SFXB&&SFXB.play('10E')))sfx.win();sp.burst(w*.3,h*.3,30,'255,226,120',2)}}
   if(st==='land'&&T-doneT>2.4&&!G.ended){G.ended=1;const s=hits<=1&&bells>=12?3:hits<=2?2:1;api.end({stars:s,title:`${rider.name} made it to the treehouse!`,text:`<b>${bells}</b> bells grabbed and <b>${hits}</b> bump${hits===1?'':'s'} on the way. Who’s next on the zip line?`})}
   // tuck and duck
   tuckT=Math.max(0,tuckT-dt);const ducking=dnH&&st==='go';pads.hidden=st!=='go';
   tuck=lerp(tuck,(upH||tuckT>0)&&!ducking?1:0,dt*16);duck=lerp(duck,ducking?1:0,dt*10);inv=Math.max(0,inv-dt);flash=Math.max(0,flash-dt);
   spinV+=(-spin*30-spinV*5)*dt;spin+=spinV*dt;swingV+=(-swing*12-swingV*2.2)*dt;swing+=swingV*dt;
   const camX=x-(.3*w)/H;const SX=wx=>(wx-camX)*H;
   // --- far to near layers ---
   ctx.drawImage(cached('zipSky',Math.round(w),Math.round(C.h),(c,W,Hh)=>nightSky(c,0,0,W,Hh,0,{mx:.82,my:.18,mr:Math.min(W,Hh)*.06,stars:140,low:'#6a6fa0'})),0,0,w,C.h);ctx.save();ctx.translate(0,oy);
   const lay=(par,seed,base,amp,c0,c1)=>hill(ctx,0,0,w,h,h*base,h*amp,seed,c0,c1,camX*par*H/w);
   lay(.05,2,.5,.1,'#7f8fc0','#5d6c9e');
   // distant pines
   {const par=.15,sp=.09;const off=camX*par;const i0=Math.floor(off/sp)-1;for(let i=i0;i<i0+w/H/sp+3;i++){const rr=seeded(i*7+3);const px=(i*sp-off)*H;pine(ctx,px,h*(.6+rr()*.03),h*(.1+rr()*.08),{dark:'#2a3f66',lite:'#3c5580',snowCol:'rgba(200,215,240,.8)'})}}
   lay(.3,5,.66,.05,'#a9bbdf','#8095c4');
   {const par=.45,sp=.55;const off=camX*par;const i0=Math.floor(off/sp)-1;for(let i=i0;i<i0+w/H/sp+3;i++){const rr=seeded(i*13+5);const px=(i*sp-off)*H;if(rr()<.45)cottage(ctx,px,h*.72,h*.09,i,T);else for(let j=0;j<3;j++)pine(ctx,px+j*h*.07,h*(.74+rr()*.02),h*(.16+rr()*.08),{dark:'#1d4038',lite:'#2c5a4c'})}}
   lay(.7,12,.8,.03,'#c6d4ee','#a4b6dc');
   {const par=.75,sp=.32;const off=camX*par;const i0=Math.floor(off/sp)-1;for(let i=i0;i<i0+w/H/sp+3;i++){const rr=seeded(i*17+11);if(rr()<.35)continue;const px=(i*sp-off)*H;const n=1+(rr()*3|0);for(let j=0;j<n;j++)pine(ctx,px+j*h*.06,h*(.82+rr()*.02),h*(.17+rr()*.1),{dark:'#2c4a66',lite:'#3e6482',snowCol:'rgba(225,235,250,.95)'})}}
   const gy=lay(1,9,.88,.02,'#f4f8ff','#c8d6ee');
   // the start house and the treehouse
   const hx=SX(0);if(hx>-H&&hx<w+H){cottage(ctx,hx-H*.12,h*.88,H*.42,6,T,{wall:'#9b3b34'});ctx.fillStyle='#6b4022';ctx.fillRect(hx-H*.1,h*.2,H*.16,H*.03);ctx.fillStyle='#4a2e1c';ctx.fillRect(hx+H*.04,h*.1,H*.03,h*.78)}
   const tx=SX(END+.08),platY=h*.5;if(tx<w+H*1.2)treehouseDraw(ctx,tx,h*.9,platY,H*.55,T);
   // cable
   const cy=xx=>h*.11+(xx/w)*h*.035;const cx0=SX(0)+H*.055,cx1=SX(END+.08)-H*.02;ctx.strokeStyle='#2a2430';ctx.lineWidth=Math.max(2,H*.006);ctx.beginPath();ctx.moveTo(Math.max(-10,cx0),cy(Math.max(-10,cx0)));ctx.lineTo(Math.min(w+10,cx1),cy(Math.min(w+10,cx1)));ctx.stroke();
   // obstacles on the ground
   const RX=w*.3,bw=H*.045;
   const strap=H*(.14+duck*.12)+(st==='land'?H*.0:0);let barY=cy(RX)+strap;if(st==='land'){barY=lerp(barY,platY-H*.31,clamp((T-doneT)/.6,0,1))}
   const RH=H*.27,gyR=barY+RH*1.07;const feet=gyR-tuck*RH*.3,head=gyR-RH*1.0;
   const hit=(what)=>{if(inv>0||st!=='go')return;hits++;inv=1.3;if(hits>=3){st='fall';G.fallT=T;flash=.3;if(!(window.SFXB&&SFXB.play('10B')))sfx.bad();pt.add(RX,head-H*.05,'Whoaaa!','#ffd0d0');return}spinV+=14*(R()<.5?-1:1);flash=.25;if(!(window.SFXB&&SFXB.play('10B')))sfx.bad();pt.add(RX,head-H*.05,pick(['Bonk!','Oof!','Whoops!']),'#ffd0d0');if(!window.SFXB)beep(180,0,.2,.06,'square')};
   for(const o of obs){const ox=SX(o.x);if(ox<-H*.6||ox>w+H*.8)continue;
     if(o.k==='snowman'){const top=snowmanDraw(ctx,ox,gy(ox)+H*.01,H*.4,o.sc,T);if(Math.abs(ox-RX)<bw+H*.08&&feet>top+H*.012)hit(o)}
     if(o.k==='fence'){const top=h*.5;fenceDraw(ctx,ox,gy(ox)+H*.01,top,H*.3);if(Math.abs(ox-RX)<bw+H*.14&&feet>top+H*.01)hit(o)}
     if(o.k==='pine'){const top=h*.49;pine(ctx,ox,gy(ox)+H*.02,gy(ox)+H*.02-top,{wide:.5,tiers:5,dark:'#1b4632',lite:'#2f7050'});if(Math.abs(ox-RX)<bw+H*.035&&feet>top+H*.03)hit(o)}
     if(o.k==='fort'){const tk=o.thrown?clamp((T-o.tt)/.5,0,1):0;fortDraw(ctx,ox,gy(ox)+H*.01,H*.24,T,tk);if(!o.thrown&&ox<w*1.0&&st==='go'){o.thrown=true;o.tt=T;fly.push({k:'ball',x:o.x,y:.3,vx:-.32});beep(400,0,.1,.04,'triangle')}}
     if(o.k==='birds'&&!o.sent&&ox<w*1.15&&st==='go'){o.sent=true;for(let j=0;j<o.n;j++)fly.push({k:'bird',x:o.x+j*.12,y:.28+j*.04*(j%2?1:-1)+.02,vx:-.28,ph:j*2})}}
   // flyers at head height, with a warning arrow at the edge
   for(let i=fly.length-1;i>=0;i--){const f=fly[i];if(st==='go')f.x+=f.vx*dt;const fx=SX(f.x),fy=f.y*h;if(fx<-H*.2){fly.splice(i,1);continue}
     if(fx>w-H*.02){ctx.fillStyle=`rgba(255,90,80,${.6+.4*Math.sin(T*14)})`;ctx.beginPath();ctx.moveTo(w-H*.02,fy);ctx.lineTo(w-H*.07,fy-H*.035);ctx.lineTo(w-H*.07,fy+H*.035);ctx.fill();uiText(ctx,'!',w-H*.1,fy,H*.05,'#fff','#a8232f');continue}
     if(f.k==='ball'){ctx.fillStyle='rgba(255,255,255,.35)';for(let j=1;j<4;j++){ctx.beginPath();ctx.arc(fx+j*H*.025,fy,H*.022*(1-j*.2),0,6.283);ctx.fill()}const g=ctx.createRadialGradient(fx-H*.01,fy-H*.01,0,fx,fy,H*.03);g.addColorStop(0,'#fff');g.addColorStop(1,'#b9c9e4');ctx.fillStyle=g;ctx.beginPath();ctx.arc(fx,fy,H*.03,0,6.283);ctx.fill()}
     else birdDraw(ctx,fx,fy+Math.sin(T*4+f.ph)*H*.01,H*.06,T,f.ph);
     if(!f.hit&&Math.abs(fx-RX)<bw+H*.02&&fy+H*.025>head&&fy-H*.025<feet){f.hit=true;hit(f);if(f.k==='ball'){sp.burst(fx,fy,10,'255,255,255',1)}}}
   // bells
   for(const b of bl){if(b.got)continue;const bx=SX(b.x),by=b.y*h;if(bx<-H*.1||bx>w+H*.1)continue;bellDraw(ctx,bx,by,H*.03,T+b.x);if(st==='go'&&Math.abs(bx-RX)<bw+H*.025&&by>head-H*.02&&by<feet+H*.02){b.got=true;bells++;sp.burst(bx,by,10);pt.add(bx,by-H*.05,'+1');if(!(window.SFXB&&SFXB.play('10C'))){beep(1320,0,.12,.05,'triangle');beep(1760,.05,.15,.04,'triangle')}}}
   // trolley, strap, bar, rider
   const trX=RX,trY=cy(RX);swing+=(-v*.0)*dt;const ang=clamp(-v*.12+spin*.1+swing,-.6,.6);
   ctx.save();ctx.translate(trX,trY);ctx.fillStyle='#8a8a96';ctx.beginPath();ctx.roundRect(-H*.03,-H*.012,H*.06,H*.03,H*.008);ctx.fill();ctx.fillStyle='#c99a3e';ctx.beginPath();ctx.arc(-H*.014,-H*.004,H*.011,0,6.283);ctx.arc(H*.014,-H*.004,H*.011,0,6.283);ctx.fill();
   ctx.rotate(ang);ctx.strokeStyle='#c62f3a';ctx.lineWidth=H*.007;ctx.beginPath();ctx.moveTo(-H*.006,H*.015);ctx.lineTo(-H*.02,barY-trY);ctx.moveTo(H*.006,H*.015);ctx.lineTo(H*.02,barY-trY);ctx.stroke();
   ctx.fillStyle='#7a4a26';ctx.beginPath();ctx.roundRect(-H*.05,barY-trY-H*.006,H*.1,H*.014,H*.006);ctx.fill();
   ctx.translate(0,barY-trY);ctx.rotate(spin*.15);
   if(st==='go'||st==='ready'){const M=ctx.getTransform(),dd=C.c.width/C.w;G.rp=[M.e/dd,M.f/dd]}
   const F=fam();if(st!=='fall'&&rider&&F&&F.byId[rider.id]&&!(inv>0&&Math.floor(T*12)%2&&st==='go')){F.use(ctx);if(G.off==null){const rr=F.drawPerson(F.byId[rider.id],-9999,0,RH,0,{pose:'hang',k:0});G.off=rr&&rr.grip?0-rr.grip[1]:RH*1.07}
     F.drawPerson(F.byId[rider.id],0,G.off,RH,T,{pose:'hang',k:tuck})}
   else if(!F){ctx.fillStyle='#c62f3a';ctx.fillRect(-RH*.08,RH*.1,RH*.16,RH*.5)}
   if(inv>.6){for(let i=0;i<3;i++){const a=T*6+i*2.1;ctx.fillStyle='#ffe27a';star5(ctx,Math.cos(a)*RH*.2,RH*.05+Math.sin(a)*RH*.06,RH*.04);ctx.fill()}}
   ctx.restore();
   // foreground: big dark pines rushing past, and falling snow
   {const par=1.7,sp2=1.3;const off=camX*par;const i0=Math.floor(off/sp2)-1;for(let i=i0;i<i0+w/H/sp2+3;i++){const rr=seeded(i*31+7);if(rr()<.5)continue;const px=(i*sp2-off)*H;pine(ctx,px,h*1.12,h*(.4+rr()*.15),{dark:'#0c1c18',lite:'#142a24',snowCol:'rgba(170,185,215,.6)'})}}
   if(!G.snow)G.snow=Snow(110);ctx.save();ctx.translate(0,-oy);G.snow.draw(ctx,w,C.h,dt,T,-v*2,.8);if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash})`;ctx.fillRect(0,0,w,C.h)}ctx.restore();
   sp.draw(ctx,dt,H/100);pt.draw(ctx,dt,H/100);ctx.restore();vignette(ctx,w,C.h,.35);
   // HUD
   if(st!=='pick'){const pk2=clamp(x/END,0,1);const bx=w*.25,bw2=w*.5,by=H*.03;ctx.fillStyle='rgba(10,16,40,.45)';ctx.beginPath();ctx.roundRect(bx,by,bw2,H*.018,H*.01);ctx.fill();ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.roundRect(bx,by,bw2*pk2,H*.018,H*.01);ctx.fill();uiText(ctx,'Treehouse',bx+bw2+H*.01,by+H*.009,H*.025,'#fff3c4','#1a1030','left')}
   if(st==='ready')banner(ctx,T<1?'Ready…':'Go!',w,C.h,T<1?1:1-(T-1)/.6,.62);
   if(st==='go'&&x<3.2){ctx.globalAlpha=clamp(3.2-x,0,1);uiText(ctx,'▲ lift your legs  ·  ▼ duck under',w/2,C.h*.95,clamp(H*.035,13,28));ctx.globalAlpha=1}
   if(st==='fall'&&G.rp){const ft=T-G.fallT,dd=C.c.width/C.w,F2=fam(),gyS=C.h*.9,k=clamp(ft/.7,0,1),fy=lerp(G.rp[1]+G.off*.5,gyS-RH*.48,k*k),fx=G.rp[0]+ft*H*.06;ctx.save();ctx.setTransform(dd,0,0,dd,0,0);
     if(F2&&rider){F2.use(ctx);ctx.save();ctx.translate(fx,fy);ctx.rotate(k<1?ft*7:Math.PI*.9);ctx.translate(-fx,-fy);F2.drawPerson(F2.byId[rider.id],fx,fy+RH*.45,RH,T,{pose:'hit',k:Math.min(.9,ft)});ctx.restore()}
     if(k>=1){if(!G.splat){G.splat=1;sp.burst(fx,gyS-RH*.4,26,'255,255,255',2.2);beep(160,0,.25,.06,'sine')}const mw=RH*.8,mh=RH*.55;const g=ctx.createLinearGradient(0,gyS-mh,0,gyS+mh*.3);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d8ef');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(fx-mw,gyS+mh*.3);ctx.bezierCurveTo(fx-mw*.7,gyS-mh*1.1,fx+mw*.6,gyS-mh*1.2,fx+mw,gyS+mh*.3);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(120,150,200,.5)';ctx.lineWidth=2;ctx.stroke()}
     ctx.restore();if(ft>.9)banner(ctx,'Into the snowdrift!',w,C.h,Math.min(1,(ft-.9)*2),.3)}
   if(st==='fall'&&T-G.fallT>3&&!G.ended){G.ended=1;api.end({stars:Math.min(1,bells),title:`${rider.name} fell into a snowdrift!`,text:`Three bumps and down they went, <b>${Math.round(clamp(x/END,0,1)*100)}%</b> of the way to the treehouse, with <b>${bells}</b> bells. Who’s next on the zip line?`})}
   if(st==='land')banner(ctx,'Made it!',w,C.h,Math.min(1,(T-doneT)*2),.3);
   api.score(st==='pick'?'':`Bells ${bells} · Bumps ${hits}`)});
 }};

/* ===================== Door 14: Letter Sorting Chute ===================== */
const SACKS=[{col:'#c62f3a',dk:'#7d1720',icon:'star',name:'red'},{col:'#2f8a4f',dk:'#173f27',icon:'tree',name:'green'},{col:'#2f6fd0',dk:'#173c78',icon:'snowman',name:'blue'}];
function envelope(ctx,x,y,w,rot,L,glow){const h=w*.64;ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  if(glow){ctx.shadowColor=L.gold?'rgba(255,214,90,.95)':'rgba(255,240,200,.8)';ctx.shadowBlur=w*.25}
  const p=new Path2D();p.roundRect(-w/2,-h/2,w,h,w*.04);ctx.fillStyle=L.gold?'#f6d77a':'#fbf3dc';ctx.fill(p);ctx.shadowBlur=0;
  ctx.save();ctx.clip(p);const g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(150,110,60,.25)');ctx.fillStyle=g;ctx.fillRect(-w/2,-h/2,w,h);
  ctx.strokeStyle='rgba(120,80,40,.35)';ctx.lineWidth=Math.max(1,w*.012);ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(0,h*.08);ctx.lineTo(w/2,-h/2);ctx.stroke();ctx.restore();
  ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1,w*.016);ctx.stroke(p);
  // handwriting
  ctx.fillStyle='#3b2a6a';ctx.font=`italic 600 ${w*.11}px Georgia, serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Dear Santa,',-w*.42,h*.1);
  ctx.font=`italic ${w*.1}px Georgia, serif`;ctx.fillText('love, '+L.from,-w*.34,h*.27);
  // wax seal or stamp
  const sx=w*.28,sy=-h*.16,ss=w*.3;const S=SACKS[L.c];
  if(L.gold){ctx.fillStyle='#a8232f';ctx.beginPath();ctx.arc(sx,sy,ss*.45,0,6.283);ctx.fill();ctx.strokeStyle='#5a0a10';ctx.stroke();ctx.fillStyle='#f7d98a';star5(ctx,sx,sy,ss*.28);ctx.fill()}
  else{ctx.save();ctx.translate(sx,sy);ctx.rotate(-.06);const sp=new Path2D();const n=6,r=ss*.06;// perforated edge
    sp.rect(-ss/2,-ss/2,ss,ss);ctx.fillStyle='#fffdf6';ctx.fill(sp);ctx.fillStyle='#fbf3dc';for(let i=0;i<=n;i++){const k=-ss/2+ss*i/n;for(const[a,b]of[[k,-ss/2],[k,ss/2],[-ss/2,k],[ss/2,k]]){ctx.beginPath();ctx.arc(a,b,r,0,6.283);ctx.fill()}}
    ctx.fillStyle=S.col;ctx.fillRect(-ss*.4,-ss*.4,ss*.8,ss*.8);ctx.strokeStyle=S.dk;ctx.lineWidth=Math.max(1,ss*.04);ctx.strokeRect(-ss*.4,-ss*.4,ss*.8,ss*.8);
    ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(0,0,ss*.3,0,6.283);ctx.fill();const im=ICON_IMG(S.icon);if(ok(im))ctx.drawImage(im,-ss*.3,-ss*.3,ss*.6,ss*.6);
    ctx.restore();
    ctx.strokeStyle='rgba(60,40,90,.5)';ctx.lineWidth=Math.max(1,w*.01);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(sx-ss*.95,sy-ss*.25+i*ss*.18);ctx.bezierCurveTo(sx-ss*.8,sy-ss*.35+i*ss*.18,sx-ss*.7,sy-ss*.15+i*ss*.18,sx-ss*.55,sy-ss*.25+i*ss*.18);ctx.stroke()}}
  ctx.restore()}
function sackDraw(ctx,x,y,s,S,fill,bulge,t,lit){ // y = bottom of the sack
  const w=s*(1+bulge*.12),h=s*1.05*(1-bulge*.05);ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(30,30,60,.3)';ctx.beginPath();ctx.ellipse(0,0,w*.55,s*.1,0,0,6.283);ctx.fill();
  const body=new Path2D();body.moveTo(-w*.3,-h*.78);body.bezierCurveTo(-w*.62,-h*.6,-w*.6,-h*.05,-w*.42,-h*.02);body.quadraticCurveTo(0,h*.04,w*.42,-h*.02);body.bezierCurveTo(w*.6,-h*.05,w*.62,-h*.6,w*.3,-h*.78);body.closePath();
  wash(ctx,body,'#b98d55',{g:[-w*.4,-h,w*.4,0],lw:Math.max(1.4,s*.02),tex:()=>{ctx.strokeStyle='rgba(90,60,25,.28)';ctx.lineWidth=1;for(let i=-10;i<=10;i++){ctx.beginPath();ctx.moveTo(i*w*.06,-h);ctx.lineTo(i*w*.06+w*.03,0);ctx.stroke()}for(let j=1;j<14;j++){ctx.beginPath();ctx.moveTo(-w,-h*j/14);ctx.lineTo(w,-h*j/14+h*.02);ctx.stroke()}}});
  // letters peeking out of the open mouth
  const n=Math.min(7,fill);for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.22;ctx.save();ctx.translate(Math.sin(a)*w*.25,-h*.8-s*.08);ctx.rotate(a);ctx.fillStyle='#fbf3dc';ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.beginPath();ctx.rect(-s*.13,-s*.2,s*.26,s*.24);ctx.fill();ctx.stroke();ctx.restore()}
  const mouth=new Path2D();mouth.ellipse(0,-h*.8,w*.33,s*.09,0,0,6.283);wash(ctx,mouth,'#8a6234',{lw:Math.max(1.4,s*.02)});
  // rope tie
  ctx.strokeStyle='#e9d29c';ctx.lineWidth=s*.035;ctx.beginPath();ctx.moveTo(-w*.32,-h*.66);ctx.quadraticCurveTo(0,-h*.6,w*.32,-h*.66);ctx.stroke();
  // big coloured tag with the stamp picture
  const tx=0,ty=-h*.38,tr=s*.26+(lit?s*.02*Math.sin(t*10):0);ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.sin(t*1.3+x)*.04);
  if(lit){ctx.shadowColor='rgba(255,230,140,.95)';ctx.shadowBlur=s*.25}
  const tg=new Path2D();tg.arc(0,0,tr,0,6.283);wash(ctx,tg,S.col,{g:[-tr,-tr,tr,tr],lw:Math.max(1.6,s*.025)});ctx.shadowBlur=0;
  ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.arc(0,0,tr*.72,0,6.283);ctx.fill();ctx.strokeStyle=S.dk;ctx.lineWidth=Math.max(1.5,s*.02);ctx.stroke();
  const im=ICON_IMG(S.icon);if(ok(im))ctx.drawImage(im,-tr*.62,-tr*.62,tr*1.24,tr*1.24);ctx.restore();
  ctx.restore()}
function chuteDraw(ctx,A,B,cw,t){ // a wooden mail chute from A (top) to B (bottom end)
  const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),a=Math.atan2(dy,dx);ctx.save();ctx.translate(A[0],A[1]);ctx.rotate(a);
  if(Math.cos(a)<0)ctx.scale(1,-1); // keep the snowy rail on top
  const side=new Path2D();side.moveTo(0,cw/2);side.lineTo(L+cw*.25,cw/2);side.lineTo(L+cw*.25,cw*.86);side.lineTo(0,cw*.86);side.closePath();
  wash(ctx,side,'#5e3519',{g:[0,cw/2,0,cw*.9],lw:2,tex:()=>{ctx.strokeStyle='rgba(30,15,5,.35)';ctx.lineWidth=1.2;for(let x=cw*.3;x<L;x+=cw*1.1){ctx.beginPath();ctx.moveTo(x,cw/2);ctx.lineTo(x,cw*.86);ctx.stroke()}}});
  const bed=new Path2D();bed.rect(0,-cw/2,L+cw*.1,cw);wash(ctx,bed,'#a8743e',{g:[0,-cw/2,0,cw/2],lw:2,tex:()=>{ctx.strokeStyle='rgba(70,40,15,.4)';ctx.lineWidth=1.2;for(let x=cw*.6;x<L;x+=cw*.55){ctx.beginPath();ctx.moveTo(x,-cw/2);ctx.lineTo(x,cw/2);ctx.stroke()}
    ctx.strokeStyle='rgba(70,40,15,.18)';for(let j=-3;j<=3;j++){ctx.beginPath();ctx.moveTo(0,j*cw*.13);ctx.bezierCurveTo(L*.3,j*cw*.13+3,L*.6,j*cw*.13-3,L,j*cw*.13);ctx.stroke()}}});
  // rails with snow on top
  for(const s of[-1,1]){const r=new Path2D();r.roundRect(-cw*.05,s*cw/2-cw*.09,L+cw*.18,cw*.18,cw*.05);wash(ctx,r,'#7a4a24',{g:[0,s*cw/2-cw*.1,0,s*cw/2+cw*.1],lw:2})}
  ctx.strokeStyle='#e0b04a';ctx.lineWidth=Math.max(1.5,cw*.03);ctx.beginPath();ctx.moveTo(0,-cw/2);ctx.lineTo(L+cw*.1,-cw/2);ctx.stroke();
  // end stop
  const st=new Path2D();st.roundRect(L+cw*.05,-cw*.62,cw*.2,cw*1.24,cw*.06);wash(ctx,st,'#6b3f22',{lw:2});
  ctx.restore()}
function postOffice(x,W,H){ // the North Pole post office: wallpaper, wainscot, a big window, pigeonholes and a plank floor
  const land=W>H,fl=H*.7;
  const wg=x.createLinearGradient(0,0,0,fl);wg.addColorStop(0,'#1e3a2e');wg.addColorStop(1,'#2f5242');x.fillStyle=wg;x.fillRect(0,0,W,fl);
  x.fillStyle='rgba(255,230,170,.06)';for(let i=0;i<W/18;i++)x.fillRect(i*18,0,6,fl);
  const r=seeded(5);x.fillStyle='rgba(240,200,120,.12)';for(let yy=H*.04;yy<fl*.75;yy+=H*.07)for(let xx=(yy/H*7%2)*W*.03;xx<W;xx+=W*.06){x.beginPath();x.arc(xx,yy,H*.006,0,6.283);x.fill()}
  // wainscot
  const wt=fl-H*.17;const pg=x.createLinearGradient(0,wt,0,fl);pg.addColorStop(0,'#7a4a28');pg.addColorStop(1,'#4e2c16');x.fillStyle=pg;x.fillRect(0,wt,W,fl-wt);
  x.fillStyle='#9a6a3a';x.fillRect(0,wt-H*.012,W,H*.016);x.strokeStyle='rgba(30,12,0,.45)';x.lineWidth=2;for(let xx=W*.02;xx<W;xx+=W*.12){x.strokeRect(xx,wt+H*.025,W*.1,fl-wt-H*.05)}
  // floor
  const fg=x.createLinearGradient(0,fl,0,H);fg.addColorStop(0,'#6b4022');fg.addColorStop(1,'#8e5a30');x.fillStyle=fg;x.fillRect(0,fl,W,H-fl);
  x.strokeStyle='rgba(40,18,4,.35)';x.lineWidth=1.5;for(let i=-12;i<=12;i++){x.beginPath();x.moveTo(W/2+i*W*.03,fl);x.lineTo(W/2+i*W*.16,H);x.stroke()}
  for(let k=1;k<6;k++){const yy=fl+(H-fl)*Math.pow(k/6,1.6);x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke()}
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,fl,W,H*.012);
  // rug under the sacks
  x.fillStyle='#7d1f28';x.beginPath();x.ellipse(W/2,H*.93,W*.46,H*.07,0,0,6.283);x.fill();x.strokeStyle='#e0b04a';x.lineWidth=H*.006;x.beginPath();x.ellipse(W/2,H*.93,W*.43,H*.055,0,0,6.283);x.stroke();
  // the window
  const wx=W*(land?.1:.06),ww=W*(land?.3:.5),wy=H*.1,wh=fl*(land?.62:.48);const win=new Path2D();win.moveTo(wx,wy+wh);win.lineTo(wx,wy+ww/2);win.arc(wx+ww/2,wy+ww/2,ww/2,Math.PI,0);win.lineTo(wx+ww,wy+wh);win.closePath();
  x.save();x.clip(win);nightSky(x,wx,wy,ww,wh,0,{mx:.7,my:.3,mr:ww*.08,stars:40});hill(x,wx,wy,ww,wh,wy+wh*.7,wh*.06,4,'#8fa6d0','#5a6f9e');
  for(let i=0;i<5;i++)pine(x,wx+ww*(.1+i*.2),wy+wh*.78,wh*.22,{dark:'#1d3a40',lite:'#2c5458'});cottage(x,wx+ww*.62,wy+wh*.83,ww*.16,3,0,{smoke:false});hill(x,wx,wy,ww,wh,wy+wh*.9,wh*.03,8,'#dfe9f7','#b4c6e4');x.restore();
  x.strokeStyle='#5a3418';x.lineWidth=Math.max(6,ww*.045);x.stroke(win);x.lineWidth=Math.max(3,ww*.02);x.beginPath();x.moveTo(wx+ww/2,wy);x.lineTo(wx+ww/2,wy+wh);x.moveTo(wx,wy+wh*.55);x.lineTo(wx+ww,wy+wh*.55);x.stroke();
  x.fillStyle='#7a4a24';x.fillRect(wx-ww*.06,wy+wh,ww*1.12,H*.025);x.fillStyle='#f4f8ff';x.beginPath();x.ellipse(wx+ww/2,wy+wh,ww*.5,H*.012,0,Math.PI,0);x.fill();
  // pigeonhole cabinet
  if(land){const cx=W*.6,cw=W*.34,cy=H*.12,ch=wt-cy-H*.02;x.fillStyle='#5a3418';x.fillRect(cx,cy,cw,ch);const cols=7,rows=5;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const bx=cx+cw*.03+i*(cw*.94/cols),by=cy+ch*.04+j*(ch*.92/rows),bw=cw*.94/cols-4,bh=ch*.92/rows-4;
     x.fillStyle='#2a1508';x.fillRect(bx,by,bw,bh);if(r()<.7){x.fillStyle=['#fbf3dc','#f2e2c0','#fff8ec'][(r()*3)|0];const n=1+(r()*3|0);for(let k=0;k<n;k++){x.save();x.translate(bx+bw*.5,by+bh*.75-k*bh*.12);x.rotate(rnd(-.15,.15));x.fillRect(-bw*.38,-bh*.18,bw*.76,bh*.36);x.restore()}}}
    x.strokeStyle='rgba(255,220,160,.25)';x.lineWidth=2;x.strokeRect(cx,cy,cw,ch)}
  // garland with lights along the top
  x.strokeStyle='#1f5236';x.lineWidth=H*.022;x.lineCap='round';x.beginPath();for(let i=0;i<=6;i++){const xx=W*i/6;x.moveTo(xx,H*.01);x.quadraticCurveTo(xx+W/12,H*.07,xx+W/6,H*.01)}x.stroke()}
function postOfficeLive(ctx,W,H,t,wind){ // lamps and twinkling garland lights
  for(let i=0;i<=6;i++)for(let k=1;k<4;k++){const xx=W*i/6+W/6*k/4,yy=H*.01+H*.06*(1-Math.pow(2*k/4-1,2));const on=Math.sin(t*2+i*1.7+k)>-.3;const c=['255,90,90','255,210,90','120,200,255'][(i+k)%3];
    if(on){const g=ctx.createRadialGradient(xx,yy,0,xx,yy,H*.03);g.addColorStop(0,`rgba(${c},.6)`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(xx-H*.03,yy-H*.03,H*.06,H*.06)}ctx.fillStyle=on?`rgb(${c})`:'#444';ctx.beginPath();ctx.arc(xx,yy,H*.007,0,6.283);ctx.fill()}
  [W>H?.52:.6,.86].forEach((k,i)=>{const sw=Math.sin(t*(1.3+i*.2))*(.02+wind*.08),L=H*.16,ax=W*k,ex=ax+Math.sin(sw)*L,ey=Math.cos(sw)*L;
    ctx.strokeStyle='#1a1008';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,0);ctx.lineTo(ex,ey);ctx.stroke();
    const fl=1+Math.sin(t*13+i)*.03;const g=ctx.createRadialGradient(ex,ey+H*.03,0,ex,ey+H*.03,H*.45*fl);g.addColorStop(0,'rgba(255,214,140,.4)');g.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=g;ctx.fillRect(ex-H*.5,ey-H*.4,H,H);
    ctx.save();ctx.translate(ex,ey);ctx.rotate(-sw);const sh=new Path2D();sh.moveTo(-H*.05,H*.05);sh.quadraticCurveTo(-H*.04,0,0,-H*.005);sh.quadraticCurveTo(H*.04,0,H*.05,H*.05);sh.closePath();
    const bg=ctx.createLinearGradient(-H*.05,0,H*.05,0);bg.addColorStop(0,'#f0c860');bg.addColorStop(1,'#8a5a14');ctx.fillStyle=bg;ctx.fill(sh);ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.ellipse(0,H*.05,H*.045,H*.01,0,0,6.283);ctx.fill();ctx.restore()})}
NEW[14]={title:'Letter Sorting Chute',type:'Sorting',icon:'star',startLabel:'Open the mail room',againLabel:'Sort again',
 how:'Letters to Santa are whooshing down the chute! Send each one to the sack with the same stamp: swipe it towards the sack, or tap the sack (arrow keys work too). Little ones can match the pictures. It gets faster and faster until it’s a blizzard of mail!',
 start(api){const C=api.canvas(),ctx=C.ctx,snow=Snow(60),blizz=Snow(160),sp=sparks(),pt=popText();
  const LEN=60;let T=0,letters=[],flying=[],nextIn=1.2,sorted=0,oops=0,spilled=0,streak=0,best=0,done=false,shake=[0,0,0],bulge=[0,0,0],fills=[0,0,0],wind=0,lastC=-1,phase=0,goldDue=12;
  const G={};const geo=()=>{const w=C.w,h=C.h,land=w>h;const s=land?Math.min(h*.24,w*.15):Math.min(w*.25,h*.17);
    G.s=s;G.sack=[0,1,2].map(i=>[w*(.5+(i-1)*(land?.3:.32)),h*.96]);G.A=[w*(land?.98:1.05),h*(land?-.05:.02)];G.B=[w*.5+s*.15,h*(land?.42:.46)];G.cw=s*.66;G.lw=s*.66;G.slot=[G.B[0]-G.cw*.75,G.B[1]+G.cw*.55];return G};
  const chuteAt=k=>{const g=geo();return[lerp(g.A[0],g.B[0],k),lerp(g.A[1],g.B[1],k)]};
  function spawn(){const gold=T>goldDue&&R()<.5;if(gold)goldDue=T+rnd(10,16);let c=(R()*3)|0;if(c===lastC&&R()<.5)c=(c+1+((R()*2)|0))%3;lastC=c;letters.push({c,gold,k:-.08,v:0,from:pick(FAM_NAMES),rot:rnd(-.1,.1),wob:R()*6})}
  function sortTo(i){const L=letters[0];if(!L||L.k<.97||done||T<1.6)return;letters.shift();const g=geo();const[x,y]=chuteAt(L.k);
    flying.push({L,i,x0:g.slot[0],y0:g.slot[1],t:0,dur:.42,ok:L.gold||L.c===i});if(!(window.SFXB&&SFXB.play('5A',1,.92+Math.random()*.16)))sfx.tick()}
  function land(f){const g=geo(),[sx,sy]=g.sack[f.i];if(f.ok){sorted++;streak++;best=Math.max(best,streak);fills[f.i]++;bulge[f.i]=1;const bonus=f.L.gold?3:streak>0&&streak%5===0?1:0;sorted+=bonus;
      sp.burst(sx,sy-g.s*.9,f.L.gold?18:9,f.L.gold?'255,214,90':'255,240,190');pt.add(sx,sy-g.s*1.2,f.L.gold?'Golden! +4':bonus?`${streak} in a row! +1`:'+1');if(!(window.SFXB&&SFXB.play('5B',1,1+fills[f.i]%5*.04))){beep(660+fills[f.i]%5*80,0,.15,.06,'triangle');beep(990,.05,.2,.04,'triangle')}}
    else{oops++;streak=0;shake[f.i]=1;sfx.bad();pt.add(sx,sy-g.s*1.2,'Wrong sack!','#ffd0d0');
      // the sack spits it back onto the chute
      f.L.k=.6;f.L.v=0;f.L.spit=1;letters.unshift(f.L)}}
  // input: swipe from the letter towards a sack, tap a sack, or arrows
  let down=null;
  api.on(C.c,'pointerdown',e=>{down={p:C.pos(e),t:T}});
  api.on(C.c,'pointerup',e=>{if(!down)return;const p=C.pos(e),dx=p[0]-down.p[0],dy=p[1]-down.p[1],g=geo();down&&(down=null);
    if(Math.hypot(dx,dy)>Math.max(24,g.s*.15)){let bi=0,bd=-2;const n=Math.hypot(dx,dy);g.sack.forEach(([sx,sy],i)=>{const vx=sx-g.slot[0],vy=sy-g.s*.6-g.slot[1],vn=Math.hypot(vx,vy);const d=(dx*vx+dy*vy)/(n*vn);if(d>bd){bd=d;bi=i}});sortTo(bi)}
    else{g.sack.forEach(([sx,sy],i)=>{if(Math.abs(p[0]-sx)<g.s*.7&&p[1]>sy-g.s*1.3&&p[1]<sy+g.s*.1)sortTo(i)})}});
  api.key((e,d)=>{if(!d)return e.key.startsWith('Arrow')||hold(e.key);const m={ArrowLeft:0,ArrowDown:1,ArrowUp:1,Enter:1,' ':1,ArrowRight:2,'1':0,'2':1,'3':2}[e.key];if(m==null)return false;sortTo(m);return true});
  api.loop((dt,now)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100,g=geo();T+=dt;const prog=clamp((T-1.6)/LEN,0,1);phase=prog<.33?0:prog<.72?1:2;
   wind=lerp(wind,phase===2?1:0,dt*.8);
   // backdrop: the North Pole painting, a little dimmed, with a gentle camera shake in the blizzard
   const sh=phase===2?Math.sin(T*23)*u*.15:0;
   ctx.save();ctx.translate(sh,0);ctx.drawImage(cached('postOffice',Math.round(w),Math.round(h),postOffice),0,0,w,h);ctx.restore();
   {const land=w>h,wx=w*(land?.1:.06),ww=w*(land?.3:.5),wy=h*.1,wh=h*.7*(land?.62:.48);ctx.save();ctx.beginPath();ctx.rect(wx,wy,ww,wh);ctx.clip();ctx.translate(wx,wy);snow.draw(ctx,ww,wh,dt,T,wind*3,.8);ctx.restore()}
   postOfficeLive(ctx,w,h,T,wind);
   // spawn letters, faster over time
   if(!done&&T>1.2&&prog<1){nextIn-=dt;if(nextIn<=0){spawn();if(phase===2&&R()<.25)api.later(spawn,250);nextIn=lerp(2.3,.9,Math.pow(prog,.8))*rnd(.85,1.15)}}
   chuteDraw(ctx,g.A,g.B,g.cw,T);
   {const sx=g.slot[0],sy=g.slot[1]+g.lw*.42,sw=g.lw*1.5;const sh=new Path2D();sh.roundRect(sx-sw/2,sy,sw,g.lw*.14,g.lw*.04);wash(ctx,sh,'#7a4a24',{g:[0,sy,0,sy+g.lw*.14],lw:2});
    ctx.fillStyle='#f6f9ff';ctx.beginPath();ctx.ellipse(sx,sy,sw*.48,g.lw*.05,0,Math.PI,0);ctx.fill();ctx.strokeStyle='#5a3a1c';ctx.lineWidth=2;for(const k of[-.38,.38]){ctx.beginPath();ctx.moveTo(sx+sw*k,sy+g.lw*.14);ctx.lineTo(sx+sw*k*.9,sy+g.lw*.5);ctx.stroke()}}
   // letters slide down and queue against the stop
   const gap=g.lw*.72/Math.hypot(g.B[0]-g.A[0],g.B[1]-g.A[1]);
   for(let i=letters.length-1;i>=0;i--){const L=letters[i],tgt=1-i*gap;L.v+=dt*(2.2+wind*1.5);L.k=Math.min(tgt,L.k+L.v*dt*.6);if(L.k>=tgt)L.v=0;
     if(tgt<-.05&&L.k<=tgt+.001){ // the chute is full: the top letter flutters away
       letters.splice(i,1);spilled++;streak=0;const[x,y]=chuteAt(Math.max(0,L.k));flying.push({L,spill:1,x0:x,y0:y,t:0,dur:1.4,vx:rnd(-1,1)});continue}
     let[x,y]=chuteAt(L.k);const a=Math.atan2(g.B[1]-g.A[1],g.B[0]-g.A[0]);const front=i===0&&L.k>=.97;
     if(front){L.hop=Math.min(1,(L.hop||0)+dt*5);const e=easeOut(L.hop);x=lerp(x,g.slot[0],e);y=lerp(y,g.slot[1],e)-Math.sin(e*Math.PI)*g.cw*.4}else L.hop=0;
     envelope(ctx,x,y,g.lw*(front?lerp(1,1.15,L.hop)+Math.sin(T*6)*.015:1),front?lerp(a-Math.PI,Math.sin(T*3)*.03,L.hop):a-Math.PI+L.rot*.3,L,front&&L.hop>.8)}
   // flights into sacks
   for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.t+=dt;const k=clamp(f.t/f.dur,0,1);
     if(f.spill){const x=f.x0+f.vx*k*w*.2+Math.sin(k*9)*u*3,y=f.y0-Math.sin(k*3)*h*.1+k*k*h*.2;ctx.globalAlpha=1-k;envelope(ctx,x,y,g.lw*.9,Math.sin(k*12)*.8,f.L);ctx.globalAlpha=1;if(k>=1)flying.splice(i,1);continue}
     const[sx,sy]=g.sack[f.i];const tx=sx,ty=sy-g.s*.85;const x=lerp(f.x0,tx,easeOut(k)),y=lerp(f.y0,ty,k)-Math.sin(k*Math.PI)*g.s*.6;
     envelope(ctx,x,y,g.lw*lerp(1.1,.55,k),k*6.283*(f.i-1||.6),f.L);if(k>=1){flying.splice(i,1);land(f)}}
   // sacks in front
   const front=letters[0]&&letters[0].k>=.97;
   g.sack.forEach(([sx,sy],i)=>{bulge[i]=Math.max(0,bulge[i]-dt*3);shake[i]=Math.max(0,shake[i]-dt*2.5);const jig=Math.sin(shake[i]*30)*shake[i]*g.s*.08;
     sackDraw(ctx,sx+jig,sy,g.s,SACKS[i],fills[i],Math.sin(bulge[i]*Math.PI),T,false)});
   // blizzard
   if(wind>.05){blizz.draw(ctx,w,h,dt*1.6,T,wind*4,.5*wind);ctx.strokeStyle=`rgba(255,255,255,${.25*wind})`;ctx.lineWidth=u*.25;for(let i=0;i<6;i++){const y=((i*.17+T*.31)%1)*h,x=((i*.37+T*1.3)%1.4-.2)*w;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+u*8,y-u*2,x+u*16,y);ctx.stroke()}}
   sp.draw(ctx,dt,u);pt.draw(ctx,dt,u);grain(ctx,w,h,.12);vignette(ctx,w,h,.4);
   // phase banners and hints
   if(T<1.6)banner(ctx,T<1?'Ready…':'Here comes the mail!',w,h,T<1?1:1-(T-1)/.6,.3);
   const p1=1.6+LEN*.33,p2=1.6+LEN*.72;if(T>p1&&T<p1+1.6)banner(ctx,'Faster!',w,h,1-(T-p1)/1.6,.3);if(T>p2&&T<p2+2)banner(ctx,'Blizzard of mail!',w,h,1-(T-p2)/2,.3);
   if(T>1.6&&T<7&&sorted<2){ctx.globalAlpha=Math.min(1,(7-T));uiText(ctx,'Swipe the letter to the sack with the same stamp',w/2,g.sack[0][1]-g.s*1.32,clamp(u*3,13,26));ctx.globalAlpha=1}
   // timer ribbon
   ctx.fillStyle='rgba(255,248,230,.55)';ctx.beginPath();ctx.roundRect(w*.06,u*2,w*.32,u*2.2,u);ctx.fill();ctx.fillStyle=phase===2?'#e05a5a':'#f2c14e';ctx.beginPath();ctx.roundRect(w*.06,u*2,w*.32*(1-prog),u*2.2,u);ctx.fill();
   api.score(`Sorted ${sorted}${spilled?` · Dropped ${spilled}`:''}`);
   if(prog>=1&&!done&&flying.length===0&&(letters.length===0||T>1.6+LEN+5)){letters.length=0;done=true;const s=sorted>=34&&spilled<=2?3:sorted>=20?2:1;sfx.win();
     api.later(()=>api.end({stars:s,title:s===3?'Santa’s best sorters!':'The mail is sorted!',text:`Your family sorted <b>${sorted}</b> letters${spilled?` (and ${spilled} blew away)`:''}. Longest streak: <b>${best}</b> in a row.`}),900)}
  });
 }};
/* ===================== Door 15: Memory Match (coded storybook card pictures) ===================== */
// Each card picture is drawn in a 100x100 box: [label, background inner, background outer, draw(ctx)]
const LW=1.8,TAU=6.283;
const pth=f=>{const p=new Path2D();f(p);return p};
const ell=(x,y,rx,ry,r=0)=>pth(p=>p.ellipse(x,y,rx,ry,r,0,TAU));
const rr=(x,y,w,h,r)=>pth(p=>{p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()});
const W=(x,p,c,o={})=>wash(x,p,c,Object.assign({g:[20,8,80,92],lw:LW},o));
const dot=(x,cx,cy,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()};
const eye=(x,cx,cy,r)=>{dot(x,cx,cy,r,INK);dot(x,cx-r*.35,cy-r*.4,r*.38,'#fff')};
const inkLine=(x,p,w,c)=>{x.lineCap=x.lineJoin='round';x.strokeStyle=INK;x.lineWidth=w+LW*2;x.stroke(p);x.strokeStyle=c;x.lineWidth=w;x.stroke(p)};
const starP=(cx,cy,R,r,n=5)=>pth(p=>{for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,d=i%2?r:R;i?p.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d):p.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}p.closePath()});
const snowBank=(x,y)=>{W(x,pth(p=>{p.moveTo(-2,y+4);p.quadraticCurveTo(25,y-4,50,y+1);p.quadraticCurveTo(75,y+6,102,y-1);p.lineTo(102,102);p.lineTo(-2,102);p.closePath()}),'#eef4fb',{g:[0,y,0,100],dark:'rgba(110,140,190,.35)',lw:1.2})};
const holly=(x,cx,cy,s=1,rot=0)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.scale(s,s);
  [[-1,-.35],[1,.35]].forEach(([d,r])=>W(x,pth(p=>{p.moveTo(0,0);p.quadraticCurveTo(d*6,-7,d*15,-5);p.quadraticCurveTo(d*13,-1,d*15,3);p.quadraticCurveTo(d*7,5,0,0)}),'#2f7a4c',{lw:1.4}));
  [[-2,2],[2,2.5],[0,-1.5]].forEach(([a,b])=>{W(x,ell(a,b,2.6,2.6),'#c9232f',{lw:1.2});dot(x,a-.8,b-.9,.7,'#fff')});x.restore()};
const CARDS={
 owl:['The owl','#3f5a8f','#141f40',x=>{dot(x,78,20,9,'#fff6d8');dot(x,74,17,8,'rgba(30,45,90,.0)');
   W(x,pth(p=>{p.moveTo(4,80);p.quadraticCurveTo(50,72,96,80);p.lineTo(96,87);p.quadraticCurveTo(50,80,4,88);p.closePath()}),'#6b4226');
   x.fillStyle='#f4f8ff';x.beginPath();x.moveTo(6,80);x.quadraticCurveTo(50,70,95,79);x.quadraticCurveTo(50,75,6,82);x.fill();
   W(x,pth(p=>{p.moveTo(30,30);p.lineTo(34,16);p.lineTo(42,26);p.lineTo(58,26);p.lineTo(66,16);p.lineTo(70,30);p.quadraticCurveTo(80,60,62,80);p.lineTo(38,80);p.quadraticCurveTo(20,60,30,30);p.closePath()}),'#8a5a34');
   W(x,ell(50,62,14,16),'#e3c597',{lw:1.2});x.strokeStyle='#a0774a';x.lineWidth=1.2;for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){x.beginPath();x.arc(50+j*7,54+i*7,2.4,0,Math.PI);x.stroke()}
   W(x,ell(30,58,6,16,.25),'#6e4428');W(x,ell(70,58,6,16,-.25),'#6e4428');
   [40,60].forEach(cx=>{W(x,ell(cx,40,10,10),'#f3e3c0',{lw:1.4});W(x,ell(cx,40,6.5,6.5),'#f2b33a',{lw:1.2});eye(x,cx,40,3.6)});
   W(x,pth(p=>{p.moveTo(47,47);p.lineTo(53,47);p.lineTo(50,54);p.closePath()}),'#e0962b',{lw:1.2});
   [44,56].forEach(cx=>W(x,ell(cx,81,3.5,2.2),'#e0962b',{lw:1.1}))}],
 fox:['The fox','#cfe3f2','#7fa6c9',x=>{snowBank(x,84);
   const tail=pth(p=>{p.moveTo(60,82);p.bezierCurveTo(94,90,98,58,82,46);p.bezierCurveTo(84,64,76,74,60,72);p.closePath()});W(x,tail,'#d9692a');
   x.save();x.clip(tail);W(x,ell(84,50,8,9,-.5),'#fbf3e6',{ink:false});x.restore();x.strokeStyle=INK;x.lineWidth=LW;x.stroke(tail);
   W(x,pth(p=>{p.moveTo(36,86);p.quadraticCurveTo(26,60,40,46);p.lineTo(60,46);p.quadraticCurveTo(74,60,64,86);p.closePath()}),'#d9692a');
   W(x,pth(p=>{p.moveTo(43,86);p.quadraticCurveTo(38,62,50,50);p.quadraticCurveTo(62,62,57,86);p.closePath()}),'#fbf3e6',{lw:1.2});
   [[38,30,33,12,46,24],[62,30,67,12,54,24]].forEach(([a,b,c,d,e,f])=>{W(x,pth(p=>{p.moveTo(a,b);p.lineTo(c,d);p.lineTo(e,f);p.closePath()}),'#c45a22');W(x,pth(p=>{p.moveTo((a+e)/2,(b+f)/2+1);p.lineTo(c+(a<50?2:-2),d+5);p.lineTo(e+(a<50?-2:2),f+1);p.closePath()}),'#3b2414',{ink:false})});
   W(x,pth(p=>{p.moveTo(31,30);p.quadraticCurveTo(50,18,69,30);p.quadraticCurveTo(70,44,50,54);p.quadraticCurveTo(30,44,31,30);p.closePath()}),'#d9692a');
   W(x,pth(p=>{p.moveTo(33,38);p.quadraticCurveTo(42,40,50,40);p.quadraticCurveTo(58,40,67,38);p.quadraticCurveTo(62,50,50,54);p.quadraticCurveTo(38,50,33,38);p.closePath()}),'#fbf3e6',{lw:1.2});
   eye(x,43,35,2.4);eye(x,57,35,2.4);dot(x,50,45,2.6,INK);[44,56].forEach(cx=>W(x,ell(cx,86,5,2.6),'#3b2414',{lw:1}))}],
 deer:['The reindeer','#f6e2c6','#c79a6a',x=>{
   const ant=pth(p=>{[[-1],[1]].forEach(([d])=>{p.moveTo(50+d*10,26);p.quadraticCurveTo(50+d*16,14,50+d*26,8);p.moveTo(50+d*15,17);p.quadraticCurveTo(50+d*12,8,50+d*14,2);p.moveTo(50+d*21,11);p.quadraticCurveTo(50+d*30,12,50+d*34,18)})});inkLine(x,ant,3.4,'#8a6a45');
   [[-1],[1]].forEach(([d])=>{W(x,ell(50+d*22,34,10,4.5,d*.5),'#9a6236');W(x,ell(50+d*22,34,6,2,d*.5),'#e7b3a0',{ink:false})});
   W(x,pth(p=>{p.moveTo(34,32);p.quadraticCurveTo(50,18,66,32);p.quadraticCurveTo(70,52,62,70);p.quadraticCurveTo(50,80,38,70);p.quadraticCurveTo(30,52,34,32);p.closePath()}),'#9a6236');
   W(x,ell(50,70,12,9),'#c89466',{lw:1.4});
   const gl=x.createRadialGradient(50,63,0,50,63,14);gl.addColorStop(0,'rgba(255,90,80,.6)');gl.addColorStop(1,'rgba(255,90,80,0)');x.fillStyle=gl;x.fillRect(30,45,40,40);
   W(x,ell(50,63,6,5),'#d8242f',{lw:1.4});dot(x,48,61.5,1.5,'#ffd0c8');eye(x,42,45,2.8);eye(x,58,45,2.8);
   x.strokeStyle=INK;x.lineWidth=1.3;x.beginPath();x.arc(50,72,4,.3,Math.PI-.3);x.stroke();
   W(x,pth(p=>{p.moveTo(30,84);p.quadraticCurveTo(50,94,70,84);p.lineTo(72,100);p.lineTo(28,100);p.closePath()}),'#2f7a4c');W(x,ell(50,90,4,4),'#e2ad3b',{lw:1.2})}],
 snowman:['The snowman','#bcd6ee','#5f86b8',x=>{snowBank(x,86);
   W(x,ell(50,76,22,15),'#f6f9fd',{dark:'rgba(90,120,180,.4)'});W(x,ell(50,54,16,12),'#f6f9fd',{dark:'rgba(90,120,180,.4)'});W(x,ell(50,34,12,11),'#f6f9fd',{dark:'rgba(90,120,180,.4)'});
   inkLine(x,pth(p=>{p.moveTo(35,52);p.lineTo(18,40);p.moveTo(24,44);p.lineTo(20,36);p.moveTo(65,52);p.lineTo(82,40);p.moveTo(76,44);p.lineTo(80,35)}),1.8,'#6b4226');
   W(x,pth(p=>{p.moveTo(37,43);p.quadraticCurveTo(50,48,63,43);p.lineTo(63,47);p.quadraticCurveTo(50,52,37,47);p.closePath()}),'#c9232f',{lw:1.3});W(x,rr(56,45,6,16,2),'#c9232f',{lw:1.3});
   W(x,rr(41,8,18,17,2),'#2a2a35');W(x,rr(35,23,30,4,2),'#2a2a35');W(x,rr(41,19,18,4,0),'#c9232f',{lw:1.2});
   eye(x,45,32,1.6);eye(x,55,32,1.6);W(x,pth(p=>{p.moveTo(50,35);p.lineTo(60,38);p.lineTo(50,38);p.closePath()}),'#ec8a2c',{lw:1.1});
   [[45,40],[48,41.5],[52,41.5],[55,40]].forEach(([a,b])=>dot(x,a,b,.9,INK));[56,63,71].forEach(y=>dot(x,50,y,1.7,INK))}],
 train:['The train','#ffe0b8','#d98c5c',x=>{
   [[72,24,5],[63,15,7],[50,9,8]].forEach(([a,b,r])=>W(x,ell(a,b,r,r*.8),'#fbf8f2',{lw:1.2}));
   x.fillStyle='#6b4226';x.fillRect(4,88,92,3);for(let i=0;i<9;i++)x.fillRect(6+i*11,86,4,7);
   W(x,rr(42,48,42,24,6),'#24563d');[52,64].forEach(a=>W(x,rr(a,48,3,24,0),'#e2ad3b',{lw:1}));
   W(x,pth(p=>{p.moveTo(66,49);p.lineTo(64,32);p.lineTo(78,32);p.lineTo(76,49);p.closePath()}),'#2a2a35');W(x,rr(62,28,18,5,1.5),'#2a2a35');
   W(x,ell(54,46,5,4),'#e2ad3b',{lw:1.2});
   W(x,rr(14,36,30,40,2),'#b3202c');W(x,rr(10,30,38,7,2),'#3a2a2a');W(x,rr(20,42,16,13,2),'#ffd76a',{light:'rgba(255,255,255,.7)'});
   W(x,pth(p=>{p.moveTo(84,66);p.lineTo(96,86);p.lineTo(82,86);p.closePath()}),'#e2ad3b');
   const gl=x.createRadialGradient(87,56,0,87,56,12);gl.addColorStop(0,'rgba(255,230,140,.8)');gl.addColorStop(1,'rgba(255,230,140,0)');x.fillStyle=gl;x.fillRect(74,44,26,26);W(x,ell(86,56,3.5,4),'#fff2b0',{lw:1.2});
   W(x,rr(12,72,74,6,2),'#3a2a2a');
   [[29,78,11],[57,81,7.5],[75,81,7.5]].forEach(([a,b,r])=>{W(x,ell(a,b,r,r),'#8e1b26');W(x,ell(a,b,r*.35,r*.35),'#e2ad3b',{lw:1})});
   inkLine(x,pth(p=>{p.moveTo(29,78);p.lineTo(75,81)}),1.6,'#c9c3b5')}],
 tree:['The Christmas tree','#28406e','#0f1a36',x=>{
   const gl=x.createRadialGradient(50,55,0,50,55,45);gl.addColorStop(0,'rgba(255,214,120,.35)');gl.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=gl;x.fillRect(0,0,100,100);
   snowBank(x,88);pine(x,50,90,80,{wide:.72,tiers:4});
   x.strokeStyle='#f2c14e';x.lineWidth=1.3;[[36,40,64,34],[30,56,70,50],[26,72,74,66]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(50,b+8,c,d);x.stroke()});
   [[42,32,'#c9232f'],[58,42,'#f2c14e'],[40,52,'#2f6fd0'],[62,58,'#c9232f'],[34,66,'#f2c14e'],[52,70,'#e05fa0'],[68,72,'#2f6fd0'],[48,46,'#e05fa0']].forEach(([a,b,c])=>{W(x,ell(a,b,3,3),c,{lw:1});dot(x,a-1,b-1,.8,'#fff')});
   W(x,starP(50,12,8,3.5),'#f2c14e',{lw:1.4});W(x,rr(56,80,12,9,1),'#c9232f',{lw:1.2});W(x,rr(61,80,2,9,0),'#f2c14e',{ink:false})}],
 present:['The present','#e8f2e0','#96bf86',x=>{
   W(x,rr(20,48,60,40,2),'#2f6fd0');[[30,60],[44,74],[62,58],[70,78],[34,82],[56,84]].forEach(([a,b])=>dot(x,a,b,2.2,'rgba(255,255,255,.55)'));
   W(x,rr(15,37,70,13,2),'#3e7fe0');W(x,rr(45,37,10,51,0),'#c9232f',{lw:1.2});
   W(x,ell(38,30,11,6,-.35),'#c9232f');W(x,ell(62,30,11,6,.35),'#c9232f');
   W(x,pth(p=>{p.moveTo(48,34);p.lineTo(40,48);p.lineTo(45,46);p.lineTo(47,50);p.lineTo(52,35);p.closePath()}),'#a81a26',{lw:1.1});W(x,ell(50,33,5,4.5),'#d8323d')}],
 stocking:['The stocking','#f3e7d0','#c9a27a',x=>{
   inkLine(x,pth(p=>{p.moveTo(46,18);p.quadraticCurveTo(50,4,56,18)}),1.6,'#e2ad3b');
   const s=pth(p=>{p.moveTo(36,26);p.lineTo(66,26);p.lineTo(66,62);p.quadraticCurveTo(66,74,54,82);p.lineTo(36,90);p.quadraticCurveTo(20,95,17,84);p.quadraticCurveTo(15,75,28,71);p.lineTo(36,66);p.closePath()});
   W(x,s,'#c0242f');x.save();x.clip(s);W(x,ell(20,86,12,10),'#2f7a4c',{ink:false});W(x,ell(68,74,10,10),'#2f7a4c',{ink:false});
   x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<5;i++)x.fill(starP(42+(i%2)*12,38+i*8,2.6,1.1));x.restore();x.strokeStyle=INK;x.lineWidth=LW;x.stroke(s);
   W(x,rr(31,16,40,14,6),'#f8f6f0',{dark:'rgba(120,120,160,.35)'})}],
 cane:['The candy cane','#fbe3e6','#d58e9a',x=>{
   const c=pth(p=>{p.moveTo(58,92);p.lineTo(58,34);p.arc(44,34,14,0,Math.PI,true);p.lineTo(30,44)});
   x.lineCap='round';x.strokeStyle=INK;x.lineWidth=17;x.stroke(c);x.strokeStyle='#fffaf4';x.lineWidth=13.4;x.stroke(c);
   x.setLineDash([6,7]);x.lineCap='butt';x.strokeStyle='#d01e2e';x.lineWidth=13.4;x.stroke(c);x.setLineDash([]);
   x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(54,88);x.lineTo(54,36);x.stroke();
   holly(x,58,72,1.1,-.2)}],
 ginger:['The gingerbread man','#e0f0ec','#8fc0b4',x=>{
   const limbs=pth(p=>{p.moveTo(50,34);p.lineTo(50,62);p.moveTo(28,48);p.lineTo(72,48);p.moveTo(50,60);p.lineTo(36,86);p.moveTo(50,60);p.lineTo(64,86)});
   x.lineCap='round';x.strokeStyle=INK;x.lineWidth=19+LW*2;x.stroke(limbs);dot(x,50,25,14+LW,INK);x.strokeStyle='#b8692f';x.lineWidth=19;x.stroke(limbs);
   W(x,ell(50,25,14,14),'#b8692f',{ink:false});
   x.strokeStyle='#fffaf0';x.lineWidth=1.6;[[24,44,24,52],[76,44,76,52],[32,82,40,88],[60,88,68,82]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,b);for(let i=1;i<=4;i++)x.lineTo(lerp(a,c,i/4)+(i%2?1.6:-1.6),lerp(b,d,i/4));x.stroke()});
   eye(x,45,22,2.2);eye(x,55,22,2.2);x.strokeStyle='#fffaf0';x.lineWidth=1.6;x.beginPath();x.arc(50,27,5,.4,Math.PI-.4);x.stroke();
   [[46,'#c9232f'],[54,'#2f7a4c'],[62,'#c9232f']].forEach(([y,c])=>W(x,ell(50,y,2.4,2.4),c,{lw:1}));
   W(x,ell(43,34,3,2,.6),'#c9232f',{lw:1});W(x,ell(57,34,3,2,-.6),'#c9232f',{lw:1})}],
 bells:['The bells','#e6e0f5','#9a8cc8',x=>{
   const bell=pth(p=>{p.moveTo(-4,-20);p.quadraticCurveTo(-15,-18,-15,0);p.lineTo(-19,11);p.quadraticCurveTo(0,17,19,11);p.lineTo(15,0);p.quadraticCurveTo(15,-18,4,-20);p.closePath()});
   [[37,58,-.35],[63,58,.35]].forEach(([a,b,r])=>{x.save();x.translate(a,b);x.rotate(r);W(x,ell(0,15,4.5,4.5),'#a87a22');W(x,bell,'#e2ad3b',{g:[-15,-20,15,15],light:'rgba(255,255,230,.7)'});inkLine(x,pth(p=>{p.moveTo(-17,6);p.quadraticCurveTo(0,11,17,6)}),1.6,'#b5862a');x.restore()});
   holly(x,50,34,1);W(x,ell(42,32,9,5,-.4),'#c9232f');W(x,ell(58,32,9,5,.4),'#c9232f');W(x,ell(50,33,4,4),'#d8323d')}],
 cocoa:['The hot cocoa','#f5e6d6','#c09676',x=>{
   x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=2.4;x.lineCap='round';[40,50,60].forEach((a,i)=>{x.beginPath();x.moveTo(a,30);x.bezierCurveTo(a-6,22,a+6,16,a,8+i*2);x.stroke()});
   W(x,ell(50,88,36,7),'#f3ead6');
   inkLine(x,pth(p=>{p.moveTo(72,50);p.bezierCurveTo(88,48,88,74,70,72)}),5,'#b8323a');
   W(x,pth(p=>{p.moveTo(24,40);p.lineTo(76,40);p.lineTo(72,80);p.quadraticCurveTo(50,90,28,80);p.closePath()}),'#b8323a');
   x.fillStyle='rgba(255,255,255,.8)';[[36,58],[52,66],[64,54],[44,74]].forEach(([a,b])=>x.fill(starP(a,b,3.4,1.3,6)));
   W(x,ell(50,40,26,6),'#6b3a1e',{lw:1.4});[[42,38],[52,40],[58,37],[47,41]].forEach(([a,b],i)=>W(x,rr(a-3,b-3,6,5,1.5),i%2?'#ffe1ea':'#fffaf4',{lw:1}))}],
 cardinal:['The cardinal','#dfe9f3','#93aac6',x=>{
   W(x,pth(p=>{p.moveTo(2,74);p.quadraticCurveTo(50,64,98,72);p.lineTo(98,78);p.quadraticCurveTo(50,71,2,81);p.closePath()}),'#6b4226');
   x.fillStyle='#f4f8ff';x.beginPath();x.moveTo(4,74);x.quadraticCurveTo(50,62,96,71);x.quadraticCurveTo(50,67,4,77);x.fill();
   W(x,pth(p=>{p.moveTo(30,60);p.lineTo(8,74);p.lineTo(12,80);p.lineTo(34,66);p.closePath()}),'#9e1622');
   W(x,pth(p=>{p.moveTo(28,58);p.quadraticCurveTo(34,34,54,30);p.lineTo(56,16);p.lineTo(64,28);p.quadraticCurveTo(76,34,72,46);p.quadraticCurveTo(70,66,48,70);p.quadraticCurveTo(34,70,28,58);p.closePath()}),'#d0202e');
   W(x,pth(p=>{p.moveTo(34,56);p.quadraticCurveTo(44,42,58,48);p.quadraticCurveTo(54,62,36,64);p.closePath()}),'#a81a26',{lw:1.3});
   W(x,pth(p=>{p.moveTo(60,36);p.quadraticCurveTo(70,32,74,44);p.quadraticCurveTo(66,50,60,44);p.closePath()}),'#2a1d14',{ink:false});
   W(x,pth(p=>{p.moveTo(70,38);p.lineTo(80,42);p.lineTo(70,46);p.closePath()}),'#f0a23a',{lw:1.2});eye(x,64,38,1.8);
   [[46,71],[54,70]].forEach(([a,b])=>inkLine(x,pth(p=>{p.moveTo(a,b-2);p.lineTo(a,b+2)}),1.2,'#6b4226'))}],
 cottage:['The cottage','#33507f','#121c3a',x=>{dot(x,22,18,7,'#fff6d8');snowBank(x,84);
   W(x,rr(62,20,8,20,0),'#7a4a34');[[66,12,4],[72,6,5]].forEach(([a,b,r])=>W(x,ell(a,b,r,r*.8),'rgba(240,240,250,.85)',{ink:false}));
   W(x,rr(24,48,52,38,0),'#9b3b34');x.strokeStyle='rgba(60,20,20,.35)';x.lineWidth=.8;for(let y=54;y<86;y+=6){x.beginPath();x.moveTo(24,y);x.lineTo(76,y);x.stroke()}
   W(x,pth(p=>{p.moveTo(16,50);p.lineTo(50,22);p.lineTo(84,50);p.closePath()}),'#5a3a2a');
   W(x,pth(p=>{p.moveTo(14,51);p.lineTo(50,20);p.lineTo(86,51);p.quadraticCurveTo(80,56,74,50);p.quadraticCurveTo(66,56,58,50);p.quadraticCurveTo(50,57,42,50);p.quadraticCurveTo(34,56,26,50);p.quadraticCurveTo(20,56,14,51);p.closePath()}),'#f6f9fd',{dark:'rgba(90,120,180,.4)',lw:1.4});
   const gl=x.createRadialGradient(50,66,0,50,66,40);gl.addColorStop(0,'rgba(255,200,100,.35)');gl.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=gl;x.fillRect(0,20,100,80);
   [[28,58],[60,58]].forEach(([a,b])=>{W(x,rr(a,b,12,12,1),'#ffd76a',{light:'rgba(255,255,255,.6)'});x.strokeStyle=INK;x.lineWidth=1.2;x.beginPath();x.moveTo(a+6,b);x.lineTo(a+6,b+12);x.moveTo(a,b+6);x.lineTo(a+12,b+6);x.stroke()});
   W(x,rr(44,64,12,22,5),'#2f7a4c');x.strokeStyle='#3d8a52';x.lineWidth=2.4;x.beginPath();x.arc(50,70,3.2,0,TAU);x.stroke();dot(x,50,73,1,'#c9232f')}],
 sled:['The sled','#ddecf7','#87abd0',x=>{snowBank(x,72);
   inkLine(x,pth(p=>{p.moveTo(84,56);p.quadraticCurveTo(98,40,88,34)}),1.4,'#d8c9a0');
   const run=pth(p=>{p.moveTo(12,78);p.lineTo(78,70);p.quadraticCurveTo(92,68,88,56)});
   [[28,60,30,77],[50,58,52,75],[70,55,72,72]].forEach(([a,b,c,d])=>inkLine(x,pth(p=>{p.moveTo(a,b);p.lineTo(c,d)}),2,'#8e1b26'));inkLine(x,run,3,'#c9232f');
   W(x,pth(p=>{p.moveTo(14,60);p.lineTo(78,52);p.quadraticCurveTo(86,51,84,58);p.lineTo(20,66);p.quadraticCurveTo(12,66,14,60);p.closePath()}),'#b0703a');
   x.strokeStyle='rgba(60,30,10,.5)';x.lineWidth=1;[30,46,62].forEach(a=>{x.beginPath();x.moveTo(a,58.5-(a-14)*.125);x.lineTo(a+2,64-(a-14)*.125);x.stroke()});
   W(x,rr(30,38,22,17,2),'#2f7a4c');W(x,rr(39,38,4,17,0),'#f2c14e',{lw:1});W(x,ell(36,36,5,3,-.4),'#f2c14e',{lw:1.1});W(x,ell(46,36,5,3,.4),'#f2c14e',{lw:1.1})}],
 bauble:['The ornament','#fdeccd','#d7a75e',x=>{
   inkLine(x,pth(p=>{p.moveTo(50,22);p.quadraticCurveTo(50,4,58,6)}),1.4,'#a0a0a8');
   W(x,ell(50,58,30,30),'#2f6fd0',{g:[30,30,76,90],light:'rgba(255,255,255,.55)',dark:'rgba(10,20,60,.45)'});
   x.save();x.clip(ell(50,58,30,30));x.fillStyle='#e2ad3b';x.fillRect(18,50,64,4);x.fillRect(18,64,64,4);x.fillStyle='rgba(255,255,255,.85)';[[30,58],[50,59],[70,58]].forEach(([a,b])=>x.fill(starP(a,b,3.2,1.3,6)));x.restore();
   W(x,ell(40,44,7,4,-.6),'rgba(255,255,255,.75)',{ink:false});W(x,rr(42,22,16,9,2),'#e2ad3b');holly(x,50,22,.7)}],
 wreath:['The wreath','#f8efe0','#cfb48e',x=>{
   const ring=pth(p=>p.arc(50,48,26,0,TAU));x.strokeStyle=INK;x.lineWidth=19;x.stroke(ring);x.strokeStyle='#2f6b45';x.lineWidth=15.6;x.stroke(ring);
   for(let i=0;i<42;i++){const a=i/42*TAU,r=26+((i*7)%5-2)*1.8;x.fillStyle=i%2?'#3d8a52':'#24563d';x.beginPath();x.ellipse(50+Math.cos(a)*r,48+Math.sin(a)*r,4.4,1.8,a+(i%3-1),0,TAU);x.fill()}
   [[22,40],[34,24],[62,22],[78,42],[72,64],[30,66]].forEach(([a,b])=>{W(x,ell(a,b,2.4,2.4),'#c9232f',{lw:1});dot(x,a-.7,b-.8,.7,'#fff')});
   W(x,pth(p=>{p.moveTo(48,76);p.lineTo(40,94);p.lineTo(45,92);p.lineTo(47,96);p.lineTo(52,77);p.closePath()}),'#a81a26',{lw:1.1});W(x,pth(p=>{p.moveTo(52,76);p.lineTo(60,94);p.lineTo(55,92);p.lineTo(53,96);p.lineTo(48,77);p.closePath()}),'#a81a26',{lw:1.1});
   W(x,ell(40,74,10,6,-.3),'#c9232f');W(x,ell(60,74,10,6,.3),'#c9232f');W(x,ell(50,75,4.5,4.5),'#d8323d')}],
 hat:['The Santa hat','#dff0e6','#7fb394',x=>{
   W(x,pth(p=>{p.moveTo(20,70);p.quadraticCurveTo(26,30,58,20);p.quadraticCurveTo(80,15,84,42);p.quadraticCurveTo(76,30,66,32);p.quadraticCurveTo(76,50,80,70);p.closePath()}),'#c0242f',{g:[20,20,80,80]});
   W(x,ell(84,44,8,8),'#f8f6f0',{dark:'rgba(120,120,160,.35)'});W(x,rr(14,66,72,16,8),'#f8f6f0',{dark:'rgba(120,120,160,.35)'});
   x.fillStyle='rgba(180,180,200,.5)';for(let i=0;i<9;i++)dot(x,20+i*7.5,74+(i%2?2:-2),1.2,'rgba(170,170,200,.6)')}]};
const LITTLE=['owl','fox','deer','snowman','train','tree'];
const mmCss=`
.mm{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.4vmin,14px);padding:clamp(6px,1.6vmin,16px)}
.mm .msg{position:relative;z-index:3;font:400 clamp(20px,4.2vmin,40px)/1.1 var(--tag);color:#fff3c4;text-shadow:0 2px 0 #3b2414,0 0 12px rgba(0,0,0,.6);min-height:1.15em;text-align:center;transition:transform .3s}
.mm .msg.pop{animation:mmpop .5s}
@keyframes mmpop{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:none}}
.mm .grid{position:relative;z-index:2;display:grid;gap:var(--gap)}
.mc{position:relative;border:0;padding:0;background:none;cursor:pointer;perspective:900px;border-radius:12px;transition:transform .5s cubic-bezier(.2,.9,.3,1.2),opacity .4s}
.mc.deal{transform:translate(var(--dx),var(--dy)) rotate(var(--dr)) scale(.5);opacity:0}
.mc .in{position:absolute;inset:0;transition:transform .5s cubic-bezier(.3,.7,.3,1.15);transform-style:preserve-3d}
.mc.up .in,.mc.done .in{transform:rotateY(180deg)}
.mc .f{position:absolute;inset:0;border-radius:inherit;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 4px 0 rgba(50,22,6,.55),0 8px 16px rgba(0,0,0,.4)}
.mc .back{background:#8e1b26 center/cover no-repeat}
.mc .front{transform:rotateY(180deg);background:#fbf3dc;padding:6%;box-shadow:inset 0 0 0 2px #d9b46a,0 4px 0 rgba(50,22,6,.55),0 8px 16px rgba(0,0,0,.4)}
.mc .front canvas{display:block;width:100%;height:100%;border-radius:7px;box-shadow:0 0 0 1.5px #3b2414}
.mc.done .front{box-shadow:inset 0 0 0 3px #f2c14e,0 0 0 3px #f2c14e,0 0 22px 6px rgba(255,214,90,.75),0 8px 16px rgba(0,0,0,.4)}
.mc.done{transform:translateY(-4px)}
.mc.wave{animation:mmwave .8s ease-in-out both}
@keyframes mmwave{40%{transform:translateY(-14px) rotate(-4deg)}}
.mc.no .in{animation:mmno .4s}
@keyframes mmno{25%{transform:rotateY(180deg) translateX(-5px)}75%{transform:rotateY(180deg) translateX(5px)}}
.mc:focus-visible{outline:4px solid #ffe27a;outline-offset:4px}
.mm .modes{display:flex;flex-wrap:wrap;gap:clamp(10px,2.4vmin,24px);justify-content:center;position:relative;z-index:2}
.mm .mode{border:0;cursor:pointer;border-radius:20px;background:#fbf3dc;padding:clamp(10px,2vmin,18px) clamp(14px,2.6vmin,26px);box-shadow:0 5px 0 #a5762a,0 10px 20px rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;gap:6px;color:#3b2414;min-width:min(200px,40vw)}
.mm .mode b{font:400 clamp(20px,3.6vmin,32px)/1 var(--tag);color:#a8232f}.mm .mode span{font:500 clamp(13px,2vmin,17px)/1.2 var(--ui)}
.mm .mode .fan{display:flex;height:clamp(44px,8vmin,70px);margin-bottom:4px}.mm canvas{position:static;inset:auto}.mm .mode .fan canvas{width:auto;height:100%;aspect-ratio:1;border-radius:6px;box-shadow:0 0 0 2px #fbf3dc,0 0 0 3px #3b2414;margin:0 -6px;background:#ddd}
.mm .mode:focus-visible{outline:4px solid #2f6fd0;outline-offset:4px}
.mm h3{position:relative;z-index:2;margin:0;font:400 clamp(26px,5.4vmin,50px)/1 var(--tag);color:#fff3c4;text-shadow:0 2px 0 #3b2414,0 0 14px rgba(0,0,0,.6);text-align:center}
`;{const st=document.createElement('style');st.textContent=mmCss;document.head.append(st)}
let backURL=null;
function cardBack(){if(backURL)return backURL;const N=320,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');
  const g=x.createRadialGradient(N*.45,N*.38,N*.05,N/2,N/2,N*.75);g.addColorStop(0,'#cf4650');g.addColorStop(.55,'#9c1f2b');g.addColorStop(1,'#5e0d16');x.fillStyle=g;x.fillRect(0,0,N,N);
  for(let i=0;i<70;i++){x.fillStyle=R()<.5?`rgba(255,190,170,${rnd(.02,.06)})`:`rgba(60,0,10,${rnd(.03,.08)})`;x.beginPath();x.ellipse(R()*N,R()*N,rnd(10,60),rnd(8,40),R()*3,0,6.283);x.fill()}
  // gold frame with corner curls
  const gold=x.createLinearGradient(0,0,N,N);gold.addColorStop(0,'#fff0b0');gold.addColorStop(.35,'#e2b04a');gold.addColorStop(.6,'#f7d98a');gold.addColorStop(1,'#a8741e');
  x.strokeStyle=gold;x.lineWidth=N*.022;x.strokeRect(N*.07,N*.07,N*.86,N*.86);x.lineWidth=N*.008;x.strokeRect(N*.11,N*.11,N*.78,N*.78);
  x.strokeStyle='rgba(60,10,10,.55)';x.lineWidth=1.5;x.strokeRect(N*.058,N*.058,N*.884,N*.884);
  for(const[cx,cy,a]of[[.11,.11,0],[.89,.11,Math.PI/2],[.89,.89,Math.PI],[.11,.89,-Math.PI/2]]){x.save();x.translate(cx*N,cy*N);x.rotate(a);x.strokeStyle=gold;x.lineWidth=N*.012;x.lineCap='round';
    x.beginPath();x.moveTo(N*.02,N*.02);x.bezierCurveTo(N*.16,N*.0,N*.16,N*.1,N*.1,N*.1);x.bezierCurveTo(N*.06,N*.1,N*.06,N*.05,N*.1,N*.055);x.stroke();
    x.beginPath();x.moveTo(N*.02,N*.02);x.bezierCurveTo(N*.0,N*.16,N*.1,N*.16,N*.1,N*.1);x.stroke();
    // holly
    for(const s of[-1,1]){x.save();x.rotate(Math.PI/4+s*.5);x.fillStyle='#2f6b45';x.strokeStyle='#173f27';x.lineWidth=1.5;x.beginPath();x.moveTo(N*.03,0);x.quadraticCurveTo(N*.07,-N*.03,N*.11,0);x.quadraticCurveTo(N*.07,N*.03,N*.03,0);x.fill();x.stroke();x.restore()}
    x.fillStyle='#e8303a';x.strokeStyle='#5a0a10';for(const[bx,by]of[[.035,.04],[.05,.03],[.04,.055]]){x.beginPath();x.arc(bx*N,by*N,N*.014,0,6.283);x.fill();x.stroke()}x.restore()}
  // medallion with a snowflake
  const cx=N/2,cy=N/2;x.fillStyle='rgba(40,0,8,.35)';x.beginPath();x.arc(cx+3,cy+5,N*.24,0,6.283);x.fill();
  const m=x.createRadialGradient(cx-N*.06,cy-N*.07,0,cx,cy,N*.24);m.addColorStop(0,'#fff6d0');m.addColorStop(.6,'#e6b650');m.addColorStop(1,'#9a6a18');x.fillStyle=m;x.beginPath();x.arc(cx,cy,N*.22,0,6.283);x.fill();
  x.strokeStyle='#5a3a0c';x.lineWidth=2;x.stroke();x.fillStyle='#a8232f';x.beginPath();x.arc(cx,cy,N*.17,0,6.283);x.fill();x.strokeStyle='#f7d98a';x.lineWidth=N*.01;x.stroke();
  x.strokeStyle='#fff8ec';x.lineCap='round';for(let i=0;i<6;i++){x.save();x.translate(cx,cy);x.rotate(i*Math.PI/3);x.lineWidth=N*.016;x.beginPath();x.moveTo(0,0);x.lineTo(0,-N*.13);x.stroke();
    x.lineWidth=N*.011;for(const d of[.06,.095]){x.beginPath();x.moveTo(0,-N*d);x.lineTo(-N*.03,-N*(d+.03));x.moveTo(0,-N*d);x.lineTo(N*.03,-N*(d+.03));x.stroke()}x.restore()}
  x.fillStyle='#fff8ec';x.beginPath();x.arc(cx,cy,N*.02,0,6.283);x.fill();
  // paper grain
  const id=x.getImageData(0,0,N,N);for(let i=0;i<id.data.length;i+=4){const v=(R()-.5)*22;id.data[i]+=v;id.data[i+1]+=v;id.data[i+2]+=v}x.putImageData(id,0,0);
  try{backURL=cv.toDataURL('image/jpeg',.85)}catch(e){backURL=''}return backURL}
function cropTo(api,cv,key,px){const c=CARDS[key];const d=Math.min(2,devicePixelRatio||1);cv.width=cv.height=Math.max(8,Math.round(px*d));
  const x=cv.getContext('2d');x.save();x.scale(cv.width/100,cv.height/100);
  const g=x.createRadialGradient(50,42,4,50,50,72);g.addColorStop(0,c[1]);g.addColorStop(1,c[2]);x.fillStyle=g;x.fillRect(0,0,100,100);
  const r=seeded(key.length*97+key.charCodeAt(0));x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<22;i++){x.beginPath();x.arc(r()*100,r()*100,.5+r()*1.1,0,TAU);x.fill()}
  try{c[3](x)}catch(e){console.error('card '+key,e)}
  const v=x.createRadialGradient(50,50,40,50,50,74);v.addColorStop(0,'rgba(30,15,5,0)');v.addColorStop(1,'rgba(30,15,5,.28)');x.fillStyle=v;x.fillRect(0,0,100,100);x.restore()}
function tableTop(x,W,H){ // a warm wooden table seen from above, with a lace runner and a few festive things around the edge
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#5a3218');g.addColorStop(1,'#3a1e0c');x.fillStyle=g;x.fillRect(0,0,W,H);
  const r=seeded(21),pw=Math.max(90,Math.min(W,H)*.22);for(let xx=0;xx<W;xx+=pw){x.fillStyle=`rgba(${r()<.5?'255,200,140':'20,8,0'},${rnd(.03,.08)})`;x.fillRect(xx,0,pw,H);x.fillStyle='rgba(20,8,0,.5)';x.fillRect(xx,0,2,H);
    x.strokeStyle='rgba(20,8,0,.18)';x.lineWidth=1;for(let k=0;k<9;k++){const ox=xx+pw*(k+.5)/9;x.beginPath();x.moveTo(ox,0);for(let yy=0;yy<=H;yy+=H/12)x.lineTo(ox+Math.sin(yy*.02+k+xx)*pw*.04,yy);x.stroke()}
    const kn=xx+r()*pw,ky=r()*H;x.strokeStyle='rgba(20,8,0,.25)';for(let k=1;k<4;k++){x.beginPath();x.ellipse(kn,ky,k*pw*.04,k*pw*.1,0,0,6.283);x.stroke()}}
  // lamp light pooling in the middle
  const lg=x.createRadialGradient(W/2,H*.45,0,W/2,H/2,Math.hypot(W,H)*.6);lg.addColorStop(0,'rgba(255,200,120,.28)');lg.addColorStop(.5,'rgba(255,170,90,.08)');lg.addColorStop(1,'rgba(10,4,0,.6)');x.fillStyle=lg;x.fillRect(0,0,W,H);
  const u=Math.min(W,H)/100;
  // holly sprig top-right
  const holly=(cx,cy,s,a)=>{x.save();x.translate(cx,cy);x.rotate(a);for(const[lx,la]of[[-1,-.4],[1,.4],[0,1.6]]){x.save();x.rotate(la);const lf=new Path2D();lf.moveTo(0,0);for(let i=0;i<=6;i++){const k=i/6;lf.lineTo(s*k*1.6,-s*.35*Math.sin(k*Math.PI)+(i%2?-s*.08:s*.06))}for(let i=6;i>=0;i--){const k=i/6;lf.lineTo(s*k*1.6,s*.35*Math.sin(k*Math.PI)+(i%2?s*.08:-s*.06))}
      const gg=x.createLinearGradient(0,-s*.3,0,s*.3);gg.addColorStop(0,'#3f8a55');gg.addColorStop(1,'#1d5233');x.fillStyle=gg;x.fill(lf);x.strokeStyle='#173f27';x.lineWidth=1.5;x.stroke(lf);x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(s*.1,0);x.lineTo(s*1.4,0);x.stroke();x.restore()}
    for(const[bx,by]of[[-s*.1,-s*.15],[s*.15,-s*.05],[0,s*.15]]){const bg=x.createRadialGradient(bx-s*.05,by-s*.05,0,bx,by,s*.18);bg.addColorStop(0,'#ff7a7a');bg.addColorStop(1,'#a8121c');x.fillStyle=bg;x.beginPath();x.arc(bx,by,s*.17,0,6.283);x.fill()}x.restore()};
  holly(W-u*9,u*9,u*7,2.4);holly(u*7,H-u*8,u*6,-.6);
  // pine cones and needles
  for(let i=0;i<40;i++){const ex=r()<.5?r()*W*.15:W-r()*W*.15,ey=r()*H;x.strokeStyle='rgba(40,90,50,.6)';x.lineWidth=1.4;x.beginPath();x.moveTo(ex,ey);const a=r()*6;x.lineTo(ex+Math.cos(a)*u*2.4,ey+Math.sin(a)*u*2.4);x.stroke()}
  // mug of cocoa, top-left
  const mx=u*10,my=u*11,mr=u*6.5;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(mx+u,my+u*1.5,mr*1.05,mr*1.05,0,0,6.283);x.fill();
  x.strokeStyle='#b8262f';x.lineWidth=mr*.28;x.beginPath();x.arc(mx+mr*1.05,my+mr*.2,mr*.38,-1.2,1.4);x.stroke();
  const mg=x.createRadialGradient(mx-mr*.3,my-mr*.3,0,mx,my,mr);mg.addColorStop(0,'#e64a52');mg.addColorStop(1,'#8e1520');x.fillStyle=mg;x.beginPath();x.arc(mx,my,mr,0,6.283);x.fill();
  x.fillStyle='#5a2e14';x.beginPath();x.arc(mx,my,mr*.78,0,6.283);x.fill();x.fillStyle='#fbf3e6';for(const[a,b]of[[-.3,-.2],[.25,-.25],[0,.25],[.3,.2]]){x.beginPath();x.roundRect(mx+a*mr-mr*.13,my+b*mr-mr*.13,mr*.26,mr*.26,mr*.06);x.fill()}
  // candle holder bottom-right (flame drawn live)
  const cx=W-u*10,cy=H-u*10;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(cx+u,cy+u*1.5,u*7,0,6.283);x.fill();const cg=x.createRadialGradient(cx-u*2,cy-u*2,0,cx,cy,u*7);cg.addColorStop(0,'#f7d98a');cg.addColorStop(1,'#8a5a14');x.fillStyle=cg;x.beginPath();x.arc(cx,cy,u*6.5,0,6.283);x.fill();
  x.fillStyle='#fbf4e6';x.beginPath();x.arc(cx,cy,u*3,0,6.283);x.fill();x.strokeStyle='#d9c9a6';x.lineWidth=1.5;x.stroke()}
function sceneBg(api){const C=api.canvas(),ctx=C.ctx;C.c.style.cursor='default';
  api.loop((dt,t)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;ctx.drawImage(cached('tableTop',Math.round(w),Math.round(h),tableTop),0,0,w,h);
    const cx=w-u*10,cy=h-u*10,f=1+Math.sin(t*11)*.06+Math.sin(t*17)*.04;const gl=ctx.createRadialGradient(cx,cy,0,cx,cy,u*26*f);gl.addColorStop(0,'rgba(255,190,90,.35)');gl.addColorStop(1,'rgba(255,190,90,0)');ctx.fillStyle=gl;ctx.fillRect(cx-u*30,cy-u*30,u*60,u*60);
    const fg=ctx.createRadialGradient(cx,cy-u*.3,0,cx,cy,u*1.8*f);fg.addColorStop(0,'#fffbe0');fg.addColorStop(.5,'#ffc34a');fg.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=fg;ctx.beginPath();ctx.arc(cx,cy,u*1.8*f,0,6.283);ctx.fill();
    const mx=u*10,my=u*11;ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=u*.8;ctx.lineCap='round';for(let i=0;i<3;i++){const k=(t*.4+i/3)%1;ctx.globalAlpha=Math.sin(k*Math.PI);ctx.beginPath();ctx.moveTo(mx+(i-1)*u*2,my-k*u*10);ctx.quadraticCurveTo(mx+(i-1)*u*2+Math.sin(t*2+i)*u*2,my-k*u*10-u*3,mx+(i-1)*u*2,my-k*u*10-u*6);ctx.stroke()}ctx.globalAlpha=1});return C}
NEW[15]={title:'Memory Match',type:'Memory',icon:'stocking',startLabel:'Deal the cards',againLabel:'Play again',
 how:'Every card hides a little Christmas picture. Turn over two at a time to find the matching pairs. You get a quick peek at the start, so look hard! Take turns choosing. How few turns does your family need?',
 start(api){sceneBg(api);const wrap=el('div','mm');api.stage.append(wrap);
  wrap.append(el('h3','','How tricky?'));const modes=el('div','modes');wrap.append(modes);
  [['Little ones',6,'6 pairs · big pictures',LITTLE],['Everyone',8,'8 pairs',null],['Tricky',12,'12 pairs',null]].forEach(([n,p,sub,set],i)=>{
   const b=el('button','mode',`<div class="fan"></div><b>${n}</b><span>${sub}</span>`);b.type='button';const fan=b.querySelector('.fan');
   (set||['present','fox','train','bells','cocoa','owl']).slice(0,i+2).forEach(k=>{const cv=document.createElement('canvas');fan.append(cv);cropTo(api,cv,k,70)});
   b.onclick=()=>{sfx.tick();deal(p,set)};modes.append(b)});
  setTimeout(()=>modes.children[1].focus({preventScroll:true}),80);
  function deal(pairs,set){wrap.innerHTML='';const bu=cardBack();const msg=el('div','msg','');const grid=el('div','grid');wrap.append(msg,grid);
   const keys=set?shuffle(set).slice(0,pairs):shuffle(Object.keys(CARDS)).slice(0,pairs);const deck=shuffle([...keys,...keys]);
   let cols,rows;const layout=()=>{const r=api.stage.getBoundingClientRect(),land=r.width>=r.height*1.05;const n=deck.length;
     const opts=n===12?(land?[4,3]:[3,4]):n===16?[4,4]:(land?[6,4]:[4,6]);[cols,rows]=opts;const gap=Math.max(6,Math.min(r.width,r.height)*.018);
     const cell=Math.floor(Math.min((r.width*.96-(cols-1)*gap)/cols,(r.height-msg.offsetHeight-56-(rows-1)*gap)/rows,220));
     grid.style.setProperty('--gap',gap+'px');grid.style.gridTemplateColumns=`repeat(${cols},${cell}px)`;grid.style.gridAutoRows=cell+'px';return cell};
   let cell=layout();api.on(window,'resize',()=>{cell=layout()});
   const btns=deck.map((k,i)=>{const b=el('button','mc deal',`<div class="in"><div class="f back"></div><div class="f front"><canvas></canvas></div></div>`);b.type='button';
     b.dataset.k=k;b.setAttribute('aria-label','Card '+(i+1));b.style.setProperty('--dx',rnd(-40,40)+'vw');b.style.setProperty('--dy','60vh');b.style.setProperty('--dr',rnd(-90,90)+'deg');
     cropTo(api,b.querySelector('canvas'),k,Math.max(cell,120));if(bu)b.querySelector('.back').style.backgroundImage=`url(${bu})`;grid.append(b);return b});
   let lock=true,up=[],turns=0,found=0,streak=0;api.score('Turns 0');
   btns.forEach((b,i)=>api.later(()=>{b.classList.remove('deal');if(window.SFXB){if(i===0)SFXB.play('16A')}else beep(500+i*30,0,.05,.03,'triangle')},120+i*55));
   const tDeal=200+btns.length*55+400,peek=pairs<=6?3800:pairs<=8?3200:3600;
   const say=(s,pop=true)=>{msg.textContent=s;if(pop){msg.classList.remove('pop');void msg.offsetWidth;msg.classList.add('pop')}};
   api.later(()=>{say('Quick, have a peek…');btns.forEach((b,i)=>api.later(()=>{b.classList.add('up');sfx.tick()},i*25))},tDeal);
   api.later(()=>{btns.forEach(b=>b.classList.remove('up'));say('Find the pairs!');lock=false;btns[0].focus({preventScroll:true})},tDeal+peek);
   btns.forEach(b=>{b.onclick=()=>{if(lock||b.classList.contains('up')||b.classList.contains('done'))return;b.classList.add('up');if(!(window.SFXB&&SFXB.play('16B'))){beep(900,0,.08,.05,'triangle');beep(1200,.04,.06,.03,'triangle')}up.push(b);
     if(up.length<2)return;turns++;api.score('Turns '+turns);const[a,c]=up;up=[];
     if(a.dataset.k===c.dataset.k){found++;streak++;lock=true;api.later(()=>{a.classList.add('done');c.classList.add('done');if(!(window.SFXB&&SFXB.play('16C')))sfx.good();GKIT.sparkleOn&&(GKIT.sparkleOn(a),GKIT.sparkleOn(c));
        say(CARDS[a.dataset.k][0]+'!'+(streak>=3?`  ${streak} in a row!`:streak===2?'  Two in a row!':''));lock=false;
        if(found===pairs){lock=true;api.later(()=>{say('All matched!');btns.forEach((x,i)=>api.later(()=>x.classList.add('wave'),i*40));sfx.win()},500);
          const g=turns<=pairs*1.6?3:turns<=pairs*2.3?2:1;api.later(()=>api.end({stars:g,title:g===3?'What memories!':'All matched!',text:`Your family matched all ${pairs} pairs in <b>${turns}</b> turns.${g<3?' Can you do it in fewer?':''}`}),2400)}},420)}
     else{streak=0;lock=true;api.later(()=>{a.classList.add('no');c.classList.add('no');if(!(window.SFXB&&SFXB.play('16D')))beep(260,0,.15,.04,'triangle')},450);api.later(()=>{a.classList.remove('up','no');c.classList.remove('up','no');lock=false},1150)}}})}
 }};

/* ===================== Door 16: Twin-Knob Sketch (scrape a picture into a frosted window) ===================== */
const PICS=[
 {n:'a house',p:[[-.3,.36],[-.08,.36],[-.08,.12],[.08,.12],[.08,.36],[.3,.36],[.3,-.04],[0,-.34],[-.3,-.04],[-.3,.36]]},
 {n:'a present',p:[[0,.36],[.3,.36],[.3,-.06],[0,-.06],[.17,-.26],[.22,-.1],[0,-.06],[-.22,-.1],[-.17,-.26],[0,-.06],[-.3,-.06],[-.3,.36],[0,.36],[0,-.06]]},
 {n:'a Christmas tree',p:[[-.05,.38],[-.05,.27],[-.32,.27],[-.13,.07],[-.25,.07],[-.08,-.13],[-.17,-.13],[0,-.37],[.17,-.13],[.08,-.13],[.25,.07],[.13,.07],[.32,.27],[.05,.27],[.05,.38],[-.05,.38]]},
 {n:'a candy cane',p:(()=>{const a=[[.12,.38],[.12,-.1]];for(let i=1;i<=12;i++){const t=i/12*Math.PI;a.push([.0+Math.cos(t)*.12,-.1-Math.sin(t)*.12])}a.push([-.12,.0]);return a})()},
 {n:'a star',p:(()=>{const a=[];for(let i=0;i<=10;i++){const t=-Math.PI/2+i*Math.PI/5,r=i%2?.15:.38;a.push([Math.cos(t)*r,Math.sin(t)*r+.03])}return a})()},
];
function keyCaps(ctx,ks,cx,cy,s,who,lit){ // little keyboard keys under each knob, so two people know which keys are theirs
  const gap=s*.25,tw=ks.length*s+(ks.length-1)*gap;ctx.save();ctx.font=`400 ${s*.62}px Fredoka, "Trebuchet MS", sans-serif`;const ww=ctx.measureText(who).width+s*.55;
  const x0=cx-(ww+tw)/2;uiText(ctx,who,x0+ww/2-s*.15,cy,s*.62,'#fff3c4','#2a1608');
  ks.forEach((k,j)=>{const x=x0+ww+j*(s+gap),y=cy-s/2;const p=new Path2D();p.roundRect(x,y,s,s,s*.2);
    ctx.fillStyle='rgba(20,10,0,.55)';ctx.fillRect(x+1,y+s*.12,s,s);ctx.fillStyle=lit?'#ffe9a8':'#f4ecd8';ctx.fill(p);ctx.strokeStyle='#3b2414';ctx.lineWidth=1.5;ctx.stroke(p);
    ctx.fillStyle='#3b2414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${s*.56}px Fredoka, "Trebuchet MS", sans-serif`;ctx.fillText(k,x+s/2,y+s*.53)});ctx.restore()}
function frostLayer(W,H,dpr){const cv=document.createElement('canvas');cv.width=Math.max(2,W*dpr|0);cv.height=Math.max(2,H*dpr|0);const x=cv.getContext('2d');x.scale(dpr,dpr);
  const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.hypot(W,H)*.6);g.addColorStop(0,'rgba(236,243,252,.95)');g.addColorStop(1,'rgba(214,228,246,.98)');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<W*H/60;i++){x.fillStyle=`rgba(255,255,255,${rnd(.15,.6)})`;x.fillRect(R()*W,R()*H,rnd(.6,1.8),rnd(.6,1.8))}
  x.strokeStyle='rgba(255,255,255,.55)';x.lineCap='round';
  const fern=(px,py,a,len,d)=>{if(d>5||len<3)return;const ex=px+Math.cos(a)*len,ey=py+Math.sin(a)*len;x.lineWidth=Math.max(.5,2.2-d*.4);x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();
    const n=3;for(let i=1;i<=n;i++){const k=i/(n+1),bx=px+(ex-px)*k,by=py+(ey-py)*k;fern(bx,by,a+.9,len*.42,d+1);fern(bx,by,a-.9,len*.42,d+1)}fern(ex,ey,a+rnd(-.3,.3),len*.6,d+1)};
  const s=Math.min(W,H);for(let i=0;i<26;i++){const e=i%4;const px=e===0?R()*W:e===1?W:e===2?R()*W:0,py=e===0?0:e===1?R()*H:e===2?H:R()*H;const a=Math.atan2(H/2-py,W/2-px)+rnd(-.6,.6);fern(px,py,a,s*rnd(.08,.16),0)}
  return{cv,x}}
function knobDraw(ctx,x,y,r,ang,lit,t){ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(20,10,0,.45)';ctx.beginPath();ctx.ellipse(r*.08,r*.18,r*1.02,r*.98,0,0,6.283);ctx.fill();
  const g=ctx.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);g.addColorStop(0,'#fff3c0');g.addColorStop(.45,'#e0ad48');g.addColorStop(1,'#7e5414');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();
  ctx.strokeStyle='#4a2e08';ctx.lineWidth=Math.max(1.5,r*.04);ctx.stroke();
  ctx.save();ctx.rotate(ang);ctx.strokeStyle='rgba(80,50,10,.55)';ctx.lineWidth=Math.max(1,r*.035);for(let i=0;i<28;i++){const a=i/28*6.283;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);ctx.lineTo(Math.cos(a)*r*.98,Math.sin(a)*r*.98);ctx.stroke()}
  ctx.fillStyle='#a8232f';ctx.beginPath();ctx.arc(0,-r*.66,r*.09,0,6.283);ctx.fill();ctx.restore();
  const c2=ctx.createRadialGradient(-r*.15,-r*.18,0,0,0,r*.55);c2.addColorStop(0,'#fff6d8');c2.addColorStop(1,'#b8862c');ctx.fillStyle=c2;ctx.beginPath();ctx.arc(0,0,r*.52,0,6.283);ctx.fill();ctx.strokeStyle='rgba(74,46,8,.7)';ctx.lineWidth=Math.max(1,r*.025);ctx.stroke();
  if(lit){ctx.strokeStyle=`rgba(255,240,170,${.5+.3*Math.sin(t*10)})`;ctx.lineWidth=r*.1;ctx.beginPath();ctx.arc(0,0,r*1.1,0,6.283);ctx.stroke()}
  ctx.restore()}
function woodRail(ctx,p,x0,y0,x1,y1){wash(ctx,p,'#7a4a26',{g:[x0,y0,x1,y1],light:'rgba(255,220,170,.35)',dark:'rgba(30,12,0,.45)',lw:2,tex:()=>{ctx.strokeStyle='rgba(40,18,4,.25)';ctx.lineWidth=1;const hz=Math.abs(x1-x0)<Math.abs(y1-y0);for(let i=0;i<40;i++){ctx.beginPath();if(hz){const yy=y0+(y1-y0)*i/40;ctx.moveTo(-1e4,yy);ctx.bezierCurveTo(0,yy+3,2e3,yy-3,1e4,yy)}else{const xx=x0+(x1-x0)*i/40;ctx.moveTo(xx,-1e4);ctx.bezierCurveTo(xx+3,0,xx-3,2e3,xx,1e4)}ctx.stroke()}}})}
NEW[16]={title:'Twin-Knob Sketch',type:'2 players',icon:'candle',startLabel:'Frost the window',againLabel:'Draw again',
 how:'Two players, one picture! Scrape a drawing into the frosty window to let the village shine through. The LEFT knob only goes left and right, the RIGHT knob only goes up and down, so you have to work together. Turn a knob in circles or hold one side of it. On a keyboard, two people can share: Player 1 uses A and D for left and right, Player 2 uses the up and down arrows (W, S and the other arrows work too). Press Done when your picture is finished to see how accurate it was.',
 start(api){const C=api.canvas(),ctx=C.ctx,sp=sparks(),flakes=Snow(80);C.c.style.cursor='default';
  const order=[pick([0,1]),pick([2,3]),4];let shaken=false,round=0,state='intro',stT=0,T=0,scores=[],frost=null,pen=[0,0],trail=[],keys={},kang=[0,0],kLit=[0,0],tick=0,shk=0,res=null;
  const G={};function geo(){const w=C.w,h=C.h;let fw=w*.97,fh=h*.97;fw=Math.min(fw,fh*1.8);fh=Math.min(fh,fw*1.55);const fx=(w-fw)/2,fy=(h-fh)/2;const r=Math.min(fw*(fw<fh?.12:.075),fh*.1),t=Math.min(fw,fh)*.035,tb=r*2.5;
    Object.assign(G,{w,h,fx,fy,fw,fh,r,t,tb,px:fx+t,py:fy+t,pw:fw-2*t,ph:fh-t-tb,k:[[fx+t+r*1.4,fy+fh-tb/2],[fx+fw-t-r*1.4,fy+fh-tb/2]]});G.u=Math.min(G.pw,G.ph);return G}
  geo();const dpr=()=>Math.min(2,devicePixelRatio||1);
  const toPane=([a,b])=>[G.px+G.pw/2+a*G.u,G.py+G.ph/2+b*G.u];
  function newFrost(){geo();frost=frostLayer(G.pw,G.ph,dpr());frost.w=G.pw;frost.h=G.ph}
  function beginRound(){newFrost();const P=PICS[order[round]];const s=toPane(P.p[0]);pen=[s[0]-G.px,s[1]-G.py];trail=[[pen[0]/G.u,pen[1]/G.u]];state='intro';stT=0;res=null;doneBtn.hidden=true;nextBtn.hidden=true}
  C.onfit=()=>{if(!frost)return;const old=frost;geo();if(Math.abs(old.w-G.pw)>2||Math.abs(old.h-G.ph)>2){ // keep the drawing when the window changes size
      frost=frostLayer(G.pw,G.ph,dpr());frost.w=G.pw;frost.h=G.ph;const sc=G.pw/old.w;pen=[pen[0]*sc,pen[1]*G.ph/old.h];replay()}};
  function scrape(a,b){const x=frost.x,lw=G.u*.024;x.save();x.lineCap='round';x.lineJoin='round';x.globalCompositeOperation='destination-out';x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=lw*1.6;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.strokeStyle='rgba(0,0,0,1)';x.lineWidth=lw;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.restore()}
  function replay(){for(let i=1;i<trail.length;i++)scrape([trail[i-1][0]*G.u,trail[i-1][1]*G.u],[trail[i][0]*G.u,trail[i][1]*G.u])}
  function movePen(dx,dy){if(state!=='draw')return;const o=pen.slice();pen[0]=clamp(pen[0]+dx,G.u*.02,G.pw-G.u*.02);pen[1]=clamp(pen[1]+dy,G.u*.02,G.ph-G.u*.02);
    if(Math.hypot(pen[0]-o[0],pen[1]-o[1])>.01){scrape(o,pen);const L=trail[trail.length-1];if(Math.hypot(pen[0]/G.u-L[0],pen[1]/G.u-L[1])>.004)trail.push([pen[0]/G.u,pen[1]/G.u]);
      tick+=Math.hypot(pen[0]-o[0],pen[1]-o[1]);if(tick>G.u*.03){tick=0;if(!(window.SFXB&&SFXB.every('13A',.5,.55,.9+Math.random()*.2)))beep(rnd(1700,2100),0,.025,.012,'square')}}}
  // knobs: turn in circles, or hold one side
  const grabs=new Map();
  api.on(C.c,'pointerdown',e=>{const p=C.pos(e);G.k.forEach(([kx,ky],i)=>{if(Math.hypot(p[0]-kx,p[1]-ky)<G.r*1.6){grabs.set(e.pointerId,{i,last:Math.atan2(p[1]-ky,p[0]-kx),p,rot:-1});try{C.c.setPointerCapture(e.pointerId)}catch(_){}}})});
  api.on(C.c,'pointermove',e=>{const g=grabs.get(e.pointerId);if(!g)return;const p=C.pos(e),[kx,ky]=G.k[g.i];g.p=p;if(Math.hypot(p[0]-kx,p[1]-ky)<G.r*.35)return;
    const a=Math.atan2(p[1]-ky,p[0]-kx);let d=a-g.last;if(d>Math.PI)d-=6.283;if(d<-Math.PI)d+=6.283;g.last=a;if(Math.abs(d)>.02)g.rot=T;
    const mv=d*G.u*.07;kang[g.i]+=d;kLit[g.i]=.3;if(g.i===0)movePen(mv,0);else movePen(0,-mv)});
  const up=e=>{grabs.delete(e.pointerId)};api.on(C.c,'pointerup',up);api.on(C.c,'pointercancel',up);
  api.key((e,d)=>{const k=e.key;const m={ArrowLeft:1,ArrowRight:1,ArrowUp:1,ArrowDown:1,a:1,d:1,w:1,s:1,A:1,D:1,W:1,S:1};if(m[k]){keys[k.length===1?k.toLowerCase():k]=d;return true}
    if(d&&(k==='Enter'||k===' ')){if(state==='draw'){judge();return true}if(state==='judge'){nextBtn.click();return true}}return false});
  // buttons
  const doneBtn=api.btn('Done!','green small',()=>judge());doneBtn.style.cssText='position:absolute;z-index:3';doneBtn.hidden=true;
  const nextBtn=api.btn('Next picture','',()=>{if(round<2){round++;state='shake';stT=0;shaken=false;nextBtn.hidden=true;if(!(window.SFXB&&SFXB.play('13B'))){beep(300,0,.3,.05,'triangle');beep(240,.08,.3,.04,'triangle')}}else finish()});nextBtn.style.cssText='position:absolute;z-index:3';nextBtn.hidden=true;
  api.stage.append(doneBtn,nextBtn);
  const placeBtns=()=>{doneBtn.style.right=(G.w-G.px-G.pw+G.u*.03)+'px';doneBtn.style.top=(G.py+G.u*.03)+'px';nextBtn.style.left='50%';nextBtn.style.transform='translateX(-50%)';const bh=nextBtn.offsetHeight||48;nextBtn.style.top=(G.fw>G.fh*1.05?G.fy+G.fh-G.tb/2-bh/2:G.py+G.ph-bh-G.u*.03)+'px'};
  function judge(){if(state!=='draw')return;state='judge';stT=0;doneBtn.hidden=true;const P=PICS[order[round]].p;
    const tp=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.008));for(let j=0;j<n;j++)tp.push([lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)])}
    const cx=G.pw/2/G.u,cy=G.ph/2/G.u;const dp=[];for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.006));for(let j=0;j<n;j++)dp.push([lerp(a[0],b[0],j/n)-cx,lerp(a[1],b[1],j/n)-cy])}
    const tol=.022;let cov=0,prec=0;for(const q of tp){for(const d of dp){if(Math.abs(q[0]-d[0])<tol&&Math.hypot(q[0]-d[0],q[1]-d[1])<tol){cov++;break}}}
    for(const d of dp){for(const q of tp){if(Math.abs(q[0]-d[0])<tol*1.4&&Math.hypot(q[0]-d[0],q[1]-d[1])<tol*1.4){prec++;break}}}
    cov/=tp.length;prec=dp.length?prec/dp.length:0;const sc=Math.round(100*Math.pow(clamp(cov*.6+prec*.4,0,1),1.4));scores.push(sc);
    const verdict=sc>=85?'A masterpiece!':sc>=70?'Beautiful!':sc>=50?'Pretty good!':sc>=30?'Very… artistic!':'Modern art!';res={sc,verdict,n:PICS[order[round]].n};
    if(sc>=50){sfx.win();sp.burst(G.w/2,G.py+G.ph*.4,26,'255,226,120',1.6)}else sfx.good();
    api.later(()=>{if(state==='judge'){nextBtn.textContent=round<2?'Shake it clear, next picture':'See how you did';nextBtn.hidden=false;placeBtns();nextBtn.focus({preventScroll:true})}},900)}
  function finish(){const avg=Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);api.end({stars:avg>=70?3:avg>=45?2:1,title:avg>=70?'True artists!':'What a team!',
    text:`Your drawings matched <b>${scores.join('%</b>, <b>')}%</b>. Average: <b>${avg}%</b>. Swap knobs and try again!`})}
  beginRound();
  api.loop((dt)=>{T+=dt;stT+=dt;geo();placeBtns();const{w,h,fx,fy,fw,fh,r,t,tb,px,py,pw,ph,u}=G;const S=u*.26;
   if(state==='intro'&&stT>2.2){state='draw';stT=0;doneBtn.hidden=false}
   if(state==='shake'){shk=Math.max(0,1-stT/.9);if(stT>.45&&!shaken){shaken=true;beginRound();state='shake'}if(stT>.9){state='intro';stT=0}}
   if(state==='draw'){let dx=0,dy=0;if(keys.ArrowLeft||keys.a)dx--;if(keys.ArrowRight||keys.d)dx++;if(keys.ArrowUp||keys.w)dy--;if(keys.ArrowDown||keys.s)dy++;
     for(const g of grabs.values()){if(T-g.rot>.15&&g.rot!==-2){const[kx,ky]=G.k[g.i];if(g.i===0){const s=Math.sign(g.p[0]-kx);if(Math.abs(g.p[0]-kx)>r*.25)dx+=s}else{const s=Math.sign(g.p[1]-ky);if(Math.abs(g.p[1]-ky)>r*.25)dy+=s}}}
     dx=clamp(dx,-1,1);dy=clamp(dy,-1,1);if(dx){kang[0]+=dx*dt*3;kLit[0]=.3}if(dy){kang[1]-=dy*dt*3;kLit[1]=.3}movePen(dx*S*dt,dy*S*dt)}
   kLit=kLit.map(v=>Math.max(0,v-dt));
   const jx=Math.sin(T*60)*shk*u*.03,jy=Math.cos(T*47)*shk*u*.02;
   // room behind: dark wallpaper glow
   ctx.fillStyle='#2a1a14';ctx.fillRect(0,0,w,h);const rg=ctx.createRadialGradient(w/2,h*.45,0,w/2,h/2,Math.hypot(w,h)*.6);rg.addColorStop(0,'#5a3a26');rg.addColorStop(1,'#1a0e08');ctx.fillStyle=rg;ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(jx,jy);
   // a snowy night outside the window
   ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();
   ctx.drawImage(cached('sketchView',Math.round(pw),Math.round(ph),(x,W,H)=>{nightSky(x,0,0,W,H*.7,0,{mx:.78,my:.2,mr:Math.min(W,H)*.07,stars:120});
     hill(x,0,0,W,H,H*.52,H*.06,3,'#3d4f80','#2a3866');const r=seeded(9);for(let i=0;i<9;i++)pine(x,W*(i/8)+r()*W*.05,H*.56,H*rnd(.12,.2),{dark:'#24405a',lite:'#3a5f7a',snowCol:'rgba(220,232,250,.9)'});
     hill(x,0,0,W,H,H*.68,H*.05,7,'#4f6396','#33427a');const S=Math.min(W,H)*.13;[[.16,1],[.34,4],[.55,2],[.74,8],[.9,5]].forEach(([k,sd],i)=>cottage(x,W*k,H*(.7+(i%2)*.04),S*(.85+(i%3)*.12),sd,0,{smoke:false}));
     const yA=hill(x,0,0,W,H,H*.88,H*.04,11,'#5d72a6','#3a4a82');for(let i=0;i<5;i++)pine(x,W*(.05+i*.24),H*.97,H*rnd(.25,.33),{dark:'#163028',lite:'#24483a',snowCol:'rgba(190,205,235,.9)'});}),px,py,pw,ph);
   flakes.draw(ctx,pw,ph,dt,T,.2,.0);ctx.save();ctx.translate(px,py);flakes.draw(ctx,pw,ph,0,T,.2,.75);ctx.restore();
   if(frost)ctx.drawImage(frost.cv,px,py,pw,ph);
   // the faint picture to follow
   const P=PICS[order[round]].p;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([u*.012,u*.022]);
   ctx.strokeStyle=state==='judge'?'rgba(214,150,30,.95)':'rgba(190,130,30,.75)';ctx.lineWidth=state==='judge'?u*.008:u*.006;if(state==='judge')ctx.setLineDash([]);
   ctx.beginPath();P.forEach((q,i)=>{const[a,b]=toPane(q);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke();ctx.restore();
   if(state==='intro'||state==='draw'){const[sx,sy]=toPane(P[0]);if(trail.length<4){ctx.strokeStyle=`rgba(214,150,30,${.6+.4*Math.sin(T*6)})`;ctx.lineWidth=u*.006;ctx.beginPath();ctx.arc(sx,sy,u*.03,0,6.283);ctx.stroke()}}
   // glass sheen
   const gl=ctx.createLinearGradient(px,py,px+pw,py+ph);gl.addColorStop(0,'rgba(255,255,255,.12)');gl.addColorStop(.3,'rgba(255,255,255,0)');gl.addColorStop(.55,'rgba(255,255,255,.07)');gl.addColorStop(.6,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fillRect(px,py,pw,ph);
   // the pen point
   if(state!=='judge'){const qx=px+pen[0],qy=py+pen[1];const pg=ctx.createRadialGradient(qx,qy,0,qx,qy,u*.04);pg.addColorStop(0,'rgba(255,240,180,.9)');pg.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=pg;ctx.beginPath();ctx.arc(qx,qy,u*.04,0,6.283);ctx.fill();
     ctx.fillStyle='#fff8dc';ctx.strokeStyle='#7a5216';ctx.lineWidth=2;ctx.beginPath();ctx.arc(qx,qy,u*.011,0,6.283);ctx.fill();ctx.stroke()}
   ctx.restore();
   // window frame: rails, mullion shadow, snow on the sill
   const outer=new Path2D();outer.rect(fx,fy,fw,fh);outer.rect(px+pw,py,-pw,ph);
   ctx.save();ctx.fillStyle='rgba(0,0,0,.4)';ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=u*.05;ctx.fill(outer,'evenodd');ctx.restore();
   const top=new Path2D();top.rect(fx,fy,fw,t);woodRail(ctx,top,fx,fy,fx,fy+t);
   const lft=new Path2D();lft.rect(fx,fy+t,t,fh-t);woodRail(ctx,lft,fx,0,fx+t,0);const rgt=new Path2D();rgt.rect(fx+fw-t,fy+t,t,fh-t);woodRail(ctx,rgt,fx+fw-t,0,fx+fw,0);
   const bot=new Path2D();bot.rect(fx+t,fy+fh-tb,fw-2*t,tb);woodRail(ctx,bot,0,fy+fh-tb,0,fy+fh);
   ctx.strokeStyle='rgba(20,8,0,.6)';ctx.lineWidth=2;ctx.strokeRect(px,py,pw,ph);
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(px,py,pw,u*.012);ctx.fillRect(px,py,u*.012,ph);
   // snow drift on the sill
   ctx.fillStyle='#f4f8ff';ctx.strokeStyle='rgba(60,70,110,.5)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(px,py+ph);for(let i=0;i<=10;i++){const xx=px+pw*i/10;ctx.quadraticCurveTo(xx-pw/20,py+ph-u*(.025+.02*((i*7)%3)),xx,py+ph)}ctx.closePath();ctx.fill();ctx.stroke();
   // brass plaque in the middle of the sill
   const plW=Math.max(40,Math.min(fw-2*t-r*5.8,u*1.0)),plH=tb*.5,plX=fx+fw/2-plW/2,plY=fy+fh-tb/2-plH/2;const pl=new Path2D();pl.roundRect(plX,plY,plW,plH,plH*.25);
   wash(ctx,pl,'#d9a944',{g:[plX,plY,plX,plY+plH],light:'rgba(255,250,210,.7)',dark:'rgba(90,50,0,.45)',lw:1.6,inkCol:'#4a2e08'});
   const pic=PICS[order[round]];const pt2=state==='judge'?`${res.sc}%`:plW<u*.6?`${round+1} of 3`:`Picture ${round+1} of 3: ${pic.n}`;label(ctx,pt2,fx+fw/2,plY+plH/2,Math.min(plH*.5,plW/Math.max(5,pt2.length*.6)),'#3b2414','rgba(255,240,200,.6)');
   // knobs + what they do
   G.k.forEach(([kx,ky],i)=>{knobDraw(ctx,kx+jx,ky+jy,r,kang[i],kLit[i]>0,T);keyCaps(ctx,i?['↑','↓']:['A','D'],kx,ky-r*1.3,clamp(r*.38,16,30),i?'Player 2':'Player 1',(i?(keys.ArrowUp||keys.ArrowDown||keys.w||keys.s):(keys.a||keys.d||keys.ArrowLeft||keys.ArrowRight)))});
   // overlays
   if(state==='intro'){const k=Math.min(1,stT*3)*Math.min(1,(2.2-stT)*3);ctx.save();ctx.globalAlpha=k;label(ctx,`Draw ${pic.n}!`,px+pw/2,py+ph*.14,Math.min(pw*.08,ph*.12),'#fff3c4','#3b2414');ctx.restore()}
   if(state==='judge'){const k=easeOut(Math.min(1,stT*2));ctx.save();ctx.globalAlpha=k;label(ctx,res.verdict,px+pw/2,py+ph*.14,Math.min(pw*.08,ph*.12)*(0.7+0.3*k),'#fff3c4','#3b2414');const k2=easeOut(clamp((stT-.35)*2.5,0,1)),shown=Math.round(res.sc*k2);ctx.globalAlpha=k2;label(ctx,`${shown}% accurate`,px+pw/2,py+ph*.29,Math.min(pw*.1,ph*.14)*(0.6+0.4*k2),res.sc>=70?'#ffe27a':'#fff3c4','#3b2414');ctx.restore()}
   sp.draw(ctx,dt,u/100);grain(ctx,w,h,.1);
   api.score(state==='judge'?`${res.sc}% accurate`:`Picture ${round+1} of 3`)});
 }};

/* swap the new games in; keep whatever was on these doors before as spares */
window.SPARE_GAMES=window.SPARE_GAMES||{};
Object.keys(NEW).forEach(d=>{const g=GAMES[d];if(g&&!g.__new&&!SPARE_GAMES[g.title])SPARE_GAMES[g.title]=g;NEW[d].__new=true;GAMES[d]=NEW[d]});
})();
