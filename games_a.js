/* Action games (catch and tap): doors 1, 4, 7, 10, 13, 21, and the shared painters they use. */
(function(){
const {rnd,pick,shuffle,sfx,cover,star5}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const I=n=>ICON_IMG(n);
function img(ctx,name,x,y,s,rot=0,a=1){const im=I(name);if(!im.complete)return;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(im,-s/2,-s/2,s,s);ctx.restore()}
function text(ctx,t,x,y,size,fill='#fff8e6',stroke='#3b2414',align='center'){ctx.save();ctx.font=`600 ${size}px Fredoka, "Trebuchet MS", sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(3,size*.16);ctx.strokeStyle=stroke;ctx.strokeText(t,x,y);ctx.fillStyle=fill;ctx.fillText(t,x,y);ctx.restore()}
function title(ctx,t,w,h,k=1){ctx.save();ctx.globalAlpha=clamp(k,0,1);ctx.font=`400 ${Math.min(w,h)*.16}px "IM Fell English SC", Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=Math.min(w,h)*.02;ctx.strokeStyle='#3b2414';ctx.lineJoin='round';ctx.strokeText(t,w/2,h/2);ctx.fillStyle='#fff3c4';ctx.fillText(t,w/2,h/2);ctx.restore()}
const fmt=s=>{s=Math.max(0,Math.ceil(s));return `0:${String(s).padStart(2,'0')}`};
/* floating "+1"s and sparkles */
function Fx(){const a=[];return{add(x,y,label,col){a.push({x,y,t:0,label,col});for(let i=0;i<7;i++)a.push({x,y,t:0,vx:rnd(-1,1),vy:rnd(-1.3,.2),sp:1})},
  draw(ctx,dt,u){for(let i=a.length-1;i>=0;i--){const p=a[i];p.t+=dt;if(p.sp){ctx.fillStyle=`rgba(255,236,160,${1-p.t/0.6})`;star5(ctx,p.x+p.vx*p.t*u*14,p.y+p.vy*p.t*u*14,u*.9);ctx.fill();if(p.t>.6)a.splice(i,1)}
    else{ctx.globalAlpha=Math.max(0,1-p.t/0.9);text(ctx,p.label,p.x,p.y-p.t*u*8,u*4.2,p.col||'#fff3c4');ctx.globalAlpha=1;if(p.t>.9)a.splice(i,1)}}}}}
/* Ready... Go! for the first 1.6 s */
function readyGo(ctx,w,h,t){if(t>1.6)return false;title(ctx,t<1?'Ready…':'Go!',w,h,t<1?1:1-(t-1)/.6);return true}

function basket(ctx,x,y,bw,bh,fill){ctx.save();
  // snow piled inside
  const f=clamp(fill,0,1);if(f>0){ctx.fillStyle='#f5f9ff';ctx.beginPath();ctx.ellipse(x,y,bw*.46,bh*(.12+f*.5),0,Math.PI,0);ctx.fill();for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(x+(i-2)*bw*.17,y-bh*f*.35-Math.sin(i*2)*bh*.06,bw*.09,0,6.283);ctx.fill()}}
  const g=ctx.createLinearGradient(0,y,0,y+bh);g.addColorStop(0,'#c98d4c');g.addColorStop(1,'#77461f');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(x-bw/2,y);ctx.lineTo(x+bw/2,y);ctx.lineTo(x+bw*.38,y+bh);ctx.quadraticCurveTo(x,y+bh*1.1,x-bw*.38,y+bh);ctx.closePath();ctx.fill();
  ctx.save();ctx.clip();ctx.strokeStyle='rgba(70,36,12,.5)';ctx.lineWidth=Math.max(1.5,bw*.012);
  for(let i=1;i<4;i++){const yy=y+bh*i/4;ctx.beginPath();ctx.moveTo(x-bw/2,yy);ctx.quadraticCurveTo(x,yy+bh*.08,x+bw/2,yy);ctx.stroke()}
  for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(x+i*bw*.11,y);ctx.lineTo(x+i*bw*.085,y+bh*1.1);ctx.stroke()}ctx.restore();
  ctx.lineWidth=Math.max(4,bw*.05);ctx.strokeStyle='#e0aa6c';ctx.beginPath();ctx.moveTo(x-bw/2-2,y);ctx.lineTo(x+bw/2+2,y);ctx.stroke();
  ctx.lineWidth=Math.max(1.5,bw*.012);ctx.strokeStyle='#5a3214';ctx.beginPath();ctx.moveTo(x-bw/2-2,y+bw*.025);ctx.lineTo(x+bw/2+2,y+bw*.025);ctx.stroke();
  img(ctx,'holly',x+bw*.3,y+bh*.25,bw*.32,-.3);ctx.restore()}

/* ===== Door 1: Catch the Snowflakes ===== */
GAMES[1]={title:'Snowflake Jar',type:'Catch',icon:'snowflake',
 how:'The Snowbright Express is waiting at the station, and the first snow is falling! Slide left and right to catch snowflakes in the glass jar. Golden stars are worth 3, and catching lots in a row makes a sparkle streak worth double. Dodge the lumps of coal! Use a finger, the mouse, or the arrow keys. 45 seconds.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();const FAM=window.FAMILY;
  const ids=['hudson','bowen','mattia','jasper','sterling','cali','kevin'];let who='hudson';try{const n=(+localStorage.getItem('d1who')||0);who=ids[n%ids.length];localStorage.setItem('d1who',n+1)}catch(e){}
  const NAME=who[0].toUpperCase()+who.slice(1);
  let score=0,caught=0,time=45,T=0,items=[],spawn=0,bx=.5,tx=.5,vx=0,keys={},done=false,streak=0,best=0,soot=0,bump=0,shake=0,amb=[],bgc=null,bgk='';
  for(let i=0;i<90;i++)amb.push({x:R(),y:R(),z:rnd(.3,1),ph:rnd(0,6)});
  const aim=e=>{tx=clamp(C.pos(e)[0]/C.w,.07,.93)};api.on(C.c,'pointermove',aim);api.on(C.c,'pointerdown',aim);
  api.key((e,down)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=down;return true}});
  /* snowflake crystal sprites, drawn once */
  const flakes=[0,1,2,3].map(v=>{const s=96,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.translate(s/2,s/2);
   const gl=g.createRadialGradient(0,0,0,0,0,s*.5);gl.addColorStop(0,'rgba(200,230,255,.55)');gl.addColorStop(.5,'rgba(170,215,255,.12)');gl.addColorStop(1,'rgba(170,215,255,0)');g.fillStyle=gl;g.fillRect(-s/2,-s/2,s,s);
   g.lineCap='round';for(let pass=0;pass<2;pass++){g.strokeStyle=pass?'#ffffff':'rgba(120,180,240,.9)';g.lineWidth=pass?2.2:5;
    for(let a=0;a<6;a++){g.save();g.rotate(a*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*.36);
     const br=v===0?[[.14,.1],[.24,.08]]:v===1?[[.1,.12],[.2,.1],[.28,.06]]:v===2?[[.18,.13]]:[[.12,.07],[.22,.12]];
     br.forEach(([p,l])=>{g.moveTo(0,-s*p);g.lineTo(-s*l,-s*(p+l*.9));g.moveTo(0,-s*p);g.lineTo(s*l,-s*(p+l*.9))});
     if(v===3){g.moveTo(-s*.04,-s*.3);g.lineTo(0,-s*.36);g.lineTo(s*.04,-s*.3)}g.stroke();g.restore()}}
   g.fillStyle='#fff';g.beginPath();if(v===2){for(let a=0;a<6;a++){const q=a*Math.PI/3;g.lineTo(Math.sin(q)*s*.07,-Math.cos(q)*s*.07)}g.closePath()}else g.arc(0,0,s*.035,0,6.283);g.fill();return c});
  /* the painted night: drawn once per size */
  function paintBG(w,h){const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);let sd=11;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
   const sky=g.createLinearGradient(0,0,0,h*.8);sky.addColorStop(0,'#0b1236');sky.addColorStop(.45,'#23306a');sky.addColorStop(.8,'#5b4a8a');sky.addColorStop(1,'#c78aa3');g.fillStyle=sky;g.fillRect(0,0,w,h);
   for(let i=0;i<160;i++){const x=rr()*w,y=rr()*h*.55,r=rr()*1.3+.3;g.fillStyle=`rgba(255,250,235,${.3+rr()*.6})`;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
   const mx=w*.8,my=h*.17,mr=Math.min(w,h)*.06;const mg=g.createRadialGradient(mx,my,mr*.6,mx,my,mr*4);mg.addColorStop(0,'rgba(255,240,210,.45)');mg.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=mg;g.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);
   g.fillStyle='#fff6df';g.beginPath();g.arc(mx,my,mr,0,6.283);g.fill();g.fillStyle='rgba(210,200,180,.35)';[[-.3,-.2,.22],[.25,.15,.16],[-.1,.35,.12]].forEach(([a,b,r])=>{g.beginPath();g.arc(mx+a*mr,my+b*mr,r*mr,0,6.283);g.fill()});
   const ridge=(y0,amp,col,seed,snow)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,h);let pts=[];for(let x=0;x<=w+20;x+=w/40){const y=y0+Math.sin(x/w*6+seed)*amp*.5+Math.sin(x/w*15+seed*2)*amp*.3+(rr()-.5)*amp*.25;pts.push([x,y]);g.lineTo(x,y)}g.lineTo(w,h);g.fill();
    if(snow){g.fillStyle=snow;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(let i=pts.length-1;i>=0;i--)g.lineTo(pts[i][0],pts[i][1]+amp*.18*(.5+rr()));g.fill()}};
   ridge(h*.5,h*.16,'#4a4f86',1,'rgba(225,230,255,.55)');ridge(h*.6,h*.1,'#363d70',3,'rgba(220,228,255,.45)');
   const pine=(x,y,s,col,sn)=>{g.fillStyle='#2a1c18';g.fillRect(x-s*.05,y-s*.12,s*.1,s*.14);for(let k=0;k<4;k++){const t0=y-s*(.12+k*.22),hw=s*(.36-k*.07);g.fillStyle=col;g.beginPath();g.moveTo(x,t0-s*.4);g.lineTo(x+hw,t0);g.lineTo(x-hw,t0);g.closePath();g.fill();g.fillStyle=sn;g.beginPath();g.moveTo(x,t0-s*.4);g.lineTo(x+hw*.55,t0-s*.13);g.quadraticCurveTo(x,t0-s*.06,x-hw*.6,t0-s*.12);g.closePath();g.fill();g.beginPath();g.ellipse(x,t0,hw*.95,s*.03,0,0,6.283);g.fill()}};
   for(let i=0;i<34;i++){const x=rr()*w,s=h*(.09+rr()*.06);pine(x,h*.68+rr()*h*.03,s,'#1f3a3e','rgba(205,215,245,.7)')}
   /* the station: the Snowbright Express waits at the platform */
   const tr=TR(w,h);g.fillStyle='#2b3157';g.fillRect(0,tr.rail-h*.01,w,h*.03);g.fillStyle='#8a90b8';g.fillRect(0,tr.rail,w,h*.004);
   const car=(x0,x1)=>{const y0=tr.top,y1=tr.bot,ch=y1-y0;const bg=g.createLinearGradient(0,y0,0,y1);bg.addColorStop(0,'#3d1c22');bg.addColorStop(.5,'#5c2630');bg.addColorStop(1,'#2a1218');g.fillStyle=bg;g.beginPath();g.roundRect(x0,y0,x1-x0,ch,ch*.08);g.fill();
    g.fillStyle='#1c1c26';g.beginPath();g.moveTo(x0-ch*.05,y0+ch*.02);g.quadraticCurveTo((x0+x1)/2,y0-ch*.2,x1+ch*.05,y0+ch*.02);g.closePath();g.fill();
    g.fillStyle='#eef2ff';g.beginPath();g.moveTo(x0,y0-ch*.02);g.quadraticCurveTo((x0+x1)/2,y0-ch*.26,x1,y0-ch*.02);g.quadraticCurveTo((x0+x1)/2,y0-ch*.12,x0,y0-ch*.02);g.fill();
    g.fillStyle='#c9a04a';g.fillRect(x0,y0+ch*.12,x1-x0,ch*.03);g.fillRect(x0,y0+ch*.76,x1-x0,ch*.03);
    const n=Math.max(3,Math.round((x1-x0)/(ch*.42)));for(let i=0;i<n;i++){const wx=x0+(i+.5)*(x1-x0)/n-ch*.14,wy=y0+ch*.24,ww=ch*.28,wh=ch*.36;
     const gl=g.createRadialGradient(wx+ww/2,wy+wh/2,0,wx+ww/2,wy+wh/2,ww*1.6);gl.addColorStop(0,'rgba(255,200,110,.45)');gl.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gl;g.fillRect(wx-ww,wy-wh,ww*3,wh*3);
     g.fillStyle='#ffcf7a';g.beginPath();g.roundRect(wx,wy,ww,wh,ww*.25);g.fill();
     if(rr()<.55){g.fillStyle='rgba(70,35,30,.75)';g.beginPath();g.arc(wx+ww*(.3+rr()*.4),wy+wh*.62,ww*.18,0,6.283);g.fill();g.fillRect(wx+ww*.15,wy+wh*.78,ww*.7,wh*.22)}
     g.strokeStyle='#2a1218';g.lineWidth=Math.max(1.5,ch*.02);g.stroke()}
    [[x0+ch*.35],[x0+ch*.85],[x1-ch*.85],[x1-ch*.35]].forEach(([wx])=>{g.fillStyle='#16161e';g.beginPath();g.arc(wx,y1+ch*.04,ch*.17,0,6.283);g.fill();g.strokeStyle='#a8323c';g.lineWidth=ch*.03;g.beginPath();g.arc(wx,y1+ch*.04,ch*.1,0,6.283);g.stroke()})};
   car(-w*.08,tr.e0-w*.33-tr.ch*.15);car(tr.e0-w*.31,tr.e0-tr.ch*.12);
   {const x0=tr.e0,x1=tr.e1,y1=tr.bot,ch=tr.ch;g.fillStyle='#1d1f2c';g.beginPath();g.roundRect(x0,tr.top-ch*.1,ch*.95,ch*1.1,ch*.06);g.fill();g.fillStyle='#ffcf7a';g.fillRect(x0+ch*.2,tr.top+ch*.12,ch*.5,ch*.34);
    g.fillStyle='#14161f';g.fillRect(x0-ch*.05,tr.top-ch*.18,ch*1.05,ch*.1);
    const bg=g.createLinearGradient(0,y1-ch*.75,0,y1);bg.addColorStop(0,'#3a3f55');bg.addColorStop(.4,'#20232f');bg.addColorStop(1,'#0f1017');g.fillStyle=bg;g.beginPath();g.roundRect(x0+ch*.9,y1-ch*.72,x1-x0-ch*1.05,ch*.62,ch*.3);g.fill();
    g.fillStyle='#c9a04a';for(let k=0;k<3;k++)g.fillRect(x0+ch*(1.2+k*.55),y1-ch*.72,ch*.06,ch*.62);
    g.fillStyle='#14161f';g.beginPath();g.moveTo(tr.sx-ch*.12,y1-ch*.7);g.lineTo(tr.sx-ch*.18,tr.sy);g.lineTo(tr.sx+ch*.18,tr.sy);g.lineTo(tr.sx+ch*.12,y1-ch*.7);g.fill();g.fillStyle='#c9a04a';g.fillRect(tr.sx-ch*.19,tr.sy,ch*.38,ch*.05);
    g.fillStyle='#2a2d3c';g.beginPath();g.arc(x0+ch*1.75,y1-ch*.75,ch*.14,Math.PI,0);g.fill();
    g.fillStyle='#a8323c';g.beginPath();g.moveTo(x1-ch*.15,y1-ch*.2);g.lineTo(x1+ch*.15,y1+ch*.12);g.lineTo(x1-ch*.15,y1+ch*.12);g.fill();
    g.fillStyle='#ffe9a8';g.beginPath();g.arc(tr.hx,tr.hy,ch*.09,0,6.283);g.fill();g.fillStyle='#14161f';g.fillRect(tr.hx-ch*.13,tr.hy-ch*.15,ch*.26,ch*.05);
    [[x0+ch*.45,.2],[x0+ch*1.4,.3],[x0+ch*2.05,.3],[x1-ch*.45,.17]].forEach(([wx,r])=>{g.fillStyle='#16161e';g.beginPath();g.arc(wx,y1+ch*.02,ch*r,0,6.283);g.fill();g.strokeStyle='#a8323c';g.lineWidth=ch*.035;g.beginPath();g.arc(wx,y1+ch*.02,ch*r*.65,0,6.283);g.stroke()});
    g.strokeStyle='#c9c9d4';g.lineWidth=ch*.04;g.beginPath();g.moveTo(x0+ch*1.4,y1+ch*.02);g.lineTo(x0+ch*2.05,y1+ch*.02);g.stroke()}
   /* platform */
   const pl=g.createLinearGradient(0,tr.plat,0,h);pl.addColorStop(0,'#8e96bf');pl.addColorStop(.25,'#c9d0ec');pl.addColorStop(1,'#a3acd6');g.fillStyle=pl;g.fillRect(0,tr.plat,w,h-tr.plat);
   g.fillStyle='#5a5f86';g.fillRect(0,tr.plat,w,h*.012);g.fillStyle='#e0b84e';g.fillRect(0,tr.plat+h*.02,w,h*.006);
   g.strokeStyle='rgba(90,96,140,.25)';g.lineWidth=1;for(let y=tr.plat+h*.05;y<h;y+=h*.045){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
   for(let i=0;i<14;i++){const x=rr()*w,y=tr.plat+h*.03+rr()*(h-tr.plat);g.fillStyle='rgba(250,252,255,.8)';g.beginPath();g.ellipse(x,y,w*(.02+rr()*.04),h*(.005+rr()*.006),0,0,6.283);g.fill()}
   /* lamp posts and the station sign */
   tr.lamps.forEach(lx=>{const top=h*.4;g.fillStyle='#1b1d29';g.fillRect(lx-h*.005,top,h*.01,tr.plat-top+h*.01);g.fillRect(lx-h*.014,tr.plat-h*.01,h*.028,h*.02);g.beginPath();g.moveTo(lx-h*.02,top);g.lineTo(lx+h*.02,top);g.lineTo(lx+h*.012,top-h*.04);g.lineTo(lx-h*.012,top-h*.04);g.fill();g.fillStyle='#ffe2a0';g.fillRect(lx-h*.011,top-h*.034,h*.022,h*.03)});
   {const sx=tr.sign,sy=h*.39,sw=Math.min(w*.3,h*.42),sh=sw*.2;g.fillStyle='#1b1d29';g.fillRect(sx-h*.004,sy+sh,h*.008,tr.plat-sy-sh);g.fillStyle='#1d3b2c';g.beginPath();g.roundRect(sx-sw/2,sy,sw,sh,sh*.2);g.fill();g.strokeStyle='#c9a04a';g.lineWidth=Math.max(2,sh*.07);g.stroke();
    g.fillStyle='#f2dc9a';g.textAlign='center';g.textBaseline='middle';const fit=(t,px,wt,y)=>{g.font=`${wt} ${px}px Georgia, serif`;const m=g.measureText(t).width;if(m>sw*.88){px*=sw*.88/m;g.font=`${wt} ${px}px Georgia, serif`}g.fillText(t,sx,y)};fit('SNOWBRIGHT EXPRESS',sh*.4,700,sy+sh*.42);fit('PLATFORM 1 · NORTHBOUND',sh*.2,400,sy+sh*.78);g.fillStyle='#eef2ff';g.beginPath();g.ellipse(sx,sy,sw*.45,sh*.1,0,Math.PI,0);g.fill()}
   return c}
  /* train layout shared by the painting and the live steam/lights */
  function TR(w,h){const ch=Math.min(h*.17,w*.12),bot=h*.71,e1=w*.97,e0=e1-ch*3.1;return{ch,bot,top:bot-ch,rail:bot+ch*.17,plat:bot+ch*.2,e0,e1,sx:e0+ch*2.35,sy:bot-ch*1.15,hx:e1-ch*.05,hy:bot-ch*.55,lamps:[w*.08,w*.62],sign:w*.36}}
  function jar(x,y,s,fill,glow){/* x,y = bottom centre */ctx.save();const w=s*.8,hh=s;
   const gl=ctx.createRadialGradient(x,y-hh*.45,0,x,y-hh*.45,s*1.1);gl.addColorStop(0,`rgba(190,225,255,${.18+glow*.4})`);gl.addColorStop(1,'rgba(190,225,255,0)');ctx.fillStyle=gl;ctx.fillRect(x-s*1.2,y-hh*1.6,s*2.4,s*2.4);
   const body=()=>{ctx.beginPath();ctx.moveTo(x-w*.38,y-hh*.86);ctx.quadraticCurveTo(x-w*.52,y-hh*.8,x-w*.5,y-hh*.6);ctx.lineTo(x-w*.5,y-hh*.08);ctx.quadraticCurveTo(x-w*.5,y,x-w*.4,y);ctx.lineTo(x+w*.4,y);ctx.quadraticCurveTo(x+w*.5,y,x+w*.5,y-hh*.08);ctx.lineTo(x+w*.5,y-hh*.6);ctx.quadraticCurveTo(x+w*.52,y-hh*.8,x+w*.38,y-hh*.86);ctx.closePath()};
   body();ctx.fillStyle='rgba(205,228,255,.5)';ctx.fill();ctx.save();body();ctx.clip();
   const f=clamp(fill,0,1),top=y-hh*(.04+f*.78);const sg=ctx.createLinearGradient(0,top,0,y);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,'#cfdcf7');ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(x-w,y);for(let i=0;i<=8;i++){ctx.lineTo(x-w*.5+i*w/8,top+Math.sin(i*1.7+T*.5)*hh*.02)}ctx.lineTo(x+w,y);ctx.fill();
   for(let i=0;i<Math.round(f*14);i++){const px=x-w*.4+((i*37)%10)/10*w*.8,py=top+hh*.05+((i*53)%7)/7*(y-top-hh*.08);ctx.fillStyle=`rgba(255,240,170,${.5+.5*Math.sin(T*4+i)})`;star5(ctx,px,py,s*.025);ctx.fill()}
   if(soot>0){ctx.fillStyle=`rgba(40,40,50,${soot*.6})`;ctx.fillRect(x-w,y-hh,w*2,hh)}
   ctx.restore();ctx.strokeStyle='rgba(235,245,255,.9)';ctx.lineWidth=Math.max(2,s*.035);body();ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=Math.max(2,s*.05);ctx.beginPath();ctx.moveTo(x-w*.36,y-hh*.62);ctx.lineTo(x-w*.36,y-hh*.2);ctx.stroke();
   ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.roundRect(x-w*.42,y-hh*.94,w*.84,hh*.1,hh*.03);ctx.fill();ctx.fillStyle='#f2c14e';ctx.fillRect(x-w*.42,y-hh*.9,w*.84,hh*.02);
   ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.roundRect(x-w*.26,y-hh*.5,w*.52,hh*.2,hh*.03);ctx.fill();ctx.strokeStyle='#c62f3a';ctx.lineWidth=1.5;ctx.stroke();
   ctx.fillStyle='#8a2a24';ctx.font=`700 ${hh*.11}px Fredoka, "Trebuchet MS", sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(score),x,y-hh*.4);ctx.restore()}
  function coal(x,y,s,r){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.fillStyle='#24232a';ctx.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,rad=s*(.42+((i*7)%3)*.06);ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}ctx.closePath();ctx.fill();ctx.fillStyle='rgba(130,130,150,.6)';ctx.beginPath();ctx.arc(-s*.12,-s*.14,s*.1,0,6.283);ctx.fill();ctx.restore()}
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;
   const k=w+'x'+h;if(k!==bgk){bgk=k;bgc=paintBG(w,h)}
   ctx.save();if(shake>0){ctx.translate(Math.sin(T*70)*shake*u,0);shake=Math.max(0,shake-dt*3)}
   ctx.drawImage(bgc,0,0,w,h);
   /* aurora */
   ctx.save();ctx.globalCompositeOperation='lighter';for(let b=0;b<3;b++){const y0=h*(.12+b*.07);ctx.beginPath();for(let x=0;x<=w;x+=w/30){const y=y0+Math.sin(x/w*5+T*.25+b*2)*h*.04+Math.sin(x/w*11-T*.4)*h*.015;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.strokeStyle=['rgba(90,255,180,.07)','rgba(120,200,255,.06)','rgba(200,130,255,.05)'][b];ctx.lineWidth=h*.06;ctx.stroke();ctx.lineWidth=h*.02;ctx.stroke()}ctx.restore();
   /* engine steam, headlight and garland lights */
   const tr=TR(w,h);for(let i=0;i<9;i++){const p=(T*.22+i/9)%1;const qx=tr.sx-p*w*.28+Math.sin(p*6+i)*u*1.5,qy=tr.sy-u*2-p*h*.2+Math.sin(p*3)*h*.02,qr=tr.ch*(.16+p*.55),qa=.5*(1-p)*Math.min(1,p*8);const sg=ctx.createRadialGradient(qx,qy,0,qx,qy,qr);sg.addColorStop(0,`rgba(236,240,252,${qa})`);sg.addColorStop(.6,`rgba(220,226,245,${qa*.6})`);sg.addColorStop(1,'rgba(220,226,245,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(qx,qy,qr,0,6.283);ctx.fill()}
   {const fl=.85+.15*Math.sin(T*9)*Math.sin(T*3.3);const bm=ctx.createLinearGradient(tr.hx,0,w,0);bm.addColorStop(0,`rgba(255,240,190,${.45*fl})`);bm.addColorStop(1,'rgba(255,240,190,0)');ctx.fillStyle=bm;ctx.beginPath();ctx.moveTo(tr.hx,tr.hy-u*.8);ctx.lineTo(w+u,tr.hy-tr.ch*.6);ctx.lineTo(w+u,tr.hy+tr.ch*.4);ctx.lineTo(tr.hx,tr.hy+u*.8);ctx.fill()}
   for(let x=-w*.08,i=0;x<tr.e0;x+=w*.018,i++){const on=.5+.5*Math.sin(T*3+i*1.3);const col=['255,215,106','255,110,110','130,200,255','170,255,150'][i%4];ctx.fillStyle=`rgba(${col},${.35+.65*on})`;ctx.beginPath();ctx.arc(x,tr.top-tr.ch*.04+Math.sin(i*1.7)*u*.25,u*.5,0,6.283);ctx.fill()}
   tr.lamps.forEach(lx=>{const gl=ctx.createRadialGradient(lx,h*.38,0,lx,h*.38,h*.12);gl.addColorStop(0,`rgba(255,215,140,${.35+.05*Math.sin(T*5+lx)})`);gl.addColorStop(1,'rgba(255,215,140,0)');ctx.fillStyle=gl;ctx.fillRect(lx-h*.12,h*.26,h*.24,h*.24)});
   /* soft background snow */
   amb.forEach(a=>{a.y+=dt*.03*a.z;a.x+=Math.sin(T*.6+a.ph)*dt*.01;if(a.y>1.02){a.y=-.02;a.x=R()}ctx.fillStyle=`rgba(255,255,255,${.25+a.z*.4})`;ctx.beginPath();ctx.arc(a.x*w,a.y*h,a.z*u*.45,0,6.283);ctx.fill()});
   const go=T>1.6&&!done;if(go)time-=dt;const prog=clamp((45-time)/45,0,1);
   if(keys.ArrowLeft)tx=clamp(tx-dt*1,.07,.93);if(keys.ArrowRight)tx=clamp(tx+dt*1,.07,.93);const ob=bx;bx+=(tx-bx)*Math.min(1,dt*12);vx=(bx-ob)/Math.max(dt,1e-3);
   if(go){spawn-=dt;if(spawn<=0){spawn=rnd(.3,.55)*(1-prog*.35);const r=R(),kind=r<.1?'star':r<.1+.08+prog*.1?'coal':'flake';items.push({kind,x:rnd(.07,.93),y:-.06,v:rnd(.16,.23)*(1+prog*.7)*(kind==='coal'?1.25:1),r:rnd(0,6),vr:rnd(-1.2,1.2),sw:rnd(0,6),amp:rnd(.5,2.5),var:(R()*4)|0,sz:rnd(.85,1.15)})}}
   /* catcher: a family member holding the jar */
   const gy=h*.93,H=clamp(h*.3,90,330),px=bx*w;let hand=null;
   if(FAM){FAM.use(ctx);const out=FAM.drawPerson(FAM.byId[who],px,gy,H,T,{walk:Math.min(1,Math.abs(vx)*2.5),face:vx<-.02?-1:1,noBall:true,expr:bump>0?'o':null});hand=out&&out.hand}
   const js=clamp(H*.5,50,165),jx=px+H*.03,jy=gy-H*.2+Math.sin(T*6)*u*.2*Math.min(1,Math.abs(vx)*3)-bump*u*2;
   jar(jx,jy,js,caught/70,streak>=5?1:streak/5);
   const mouthY=jy-js*.9,mouthW=js*.8*.42;
   for(let i=items.length-1;i>=0;i--){const it=items[i];it.y+=it.v*dt;it.r+=it.vr*dt;it.sw+=dt*1.6;
    const s=clamp(u*(it.kind==='star'?9:it.kind==='coal'?7:7.5),26,78)*it.sz,ix=it.x*w+(it.kind==='flake'?Math.sin(it.sw)*u*it.amp:0),iy=it.y*h;
    if(Math.abs(ix-jx)<mouthW+s*.25&&iy>mouthY-s*.3&&iy<mouthY+js*.25){items.splice(i,1);
     if(it.kind==='coal'){streak=0;soot=1;bump=1;shake=1;score=Math.max(0,score-2);fx.add(ix,mouthY,'-2','#c8c8d8');sfx.bad();continue}
     streak++;best=Math.max(best,streak);caught++;const p=(it.kind==='star'?3:1)*(streak>=5?2:1);score+=p;fx.add(ix,mouthY-u*2,'+'+p,p>1?'#ffe27a':null);if(!(window.SFXB&&SFXB.play(it.kind==='star'?'1B':'1A',1,it.kind==='star'?1:.92+Math.random()*.16))){p>1?sfx.good():sfx.pop()}
     if(streak===5){fx.add(jx,mouthY-u*10,'Sparkle streak!','#bff3ff')}continue}
    if(it.y>1.1){if(it.kind!=='coal'&&iy>gy-u*3)streak=0;items.splice(i,1);continue}
    if(it.kind==='flake')ctx.drawImage(flakes[it.var],ix-s/2,iy-s/2,s,s);else if(it.kind==='star'){ctx.save();ctx.translate(ix,iy);ctx.rotate(it.r*.3);const gl=ctx.createRadialGradient(0,0,0,0,0,s);gl.addColorStop(0,'rgba(255,225,120,.55)');gl.addColorStop(1,'rgba(255,225,120,0)');ctx.fillStyle=gl;ctx.fillRect(-s,-s,s*2,s*2);ctx.fillStyle='#ffd34e';ctx.strokeStyle='#b07a10';ctx.lineWidth=2;star5(ctx,0,0,s*.42);ctx.fill();ctx.stroke();ctx.restore()}
    else coal(ix,iy,s,it.r)}
   soot=Math.max(0,soot-dt*.8);bump=Math.max(0,bump-dt*2.5);
   ctx.restore();
   fx.draw(ctx,dt,u);
   if(streak>=5){ctx.save();ctx.globalAlpha=.85+.15*Math.sin(T*6);text(ctx,`Sparkle streak ×2  (${streak})`,w/2,u*13,u*3.6,'#bff3ff','#1d2a5a');ctx.restore()}
   if(T<4&&!done){ctx.save();ctx.globalAlpha=clamp(4-T,0,1);{const m=`${NAME} is catching snowflakes before the train leaves!`;text(ctx,m,w/2,h*.33,Math.min(u*4.2,w*.92/(m.length*.56)),'#fff3c4','#1d2a5a')};ctx.restore()}
   readyGo(ctx,w,h,T);api.score(`Score ${score} · ${fmt(time)}`);
   if(time<=0&&!done){done=true;items=[];api.later(()=>api.end({stars:score>=45?3:score>=22?2:score>0?1:0,title:score>=45?'A jar full of winter!':'Lovely catching!',text:`${NAME} caught <b>${caught}</b> snowflakes for <b>${score}</b> points. Best sparkle streak: <b>${best}</b>. Next turn, someone else gets the jar!`}),600)}});
 }};

/* ---- the tree used by door 4 ---- */
/* painterly tree: brush-stroke needles, pre-rendered once per size */
let treeCache=null;
function paintTree(H,W){const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.width=W*1.2*d;c.height=H*1.05*d;const g=c.getContext('2d');g.scale(d,d);const cx=W*.6,top=H*.02;let seed=7;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  g.fillStyle='#5a331a';g.fillRect(cx-W*.06,top+H*.86,W*.12,H*.1);
  const tiers=4;for(let i=0;i<tiers;i++){const y0=top+H*.06+i*(H*.2),y1=top+H*(.36+i*.19),hw=W*(.24+i*.09);
   g.fillStyle='#173f27';g.beginPath();g.moveTo(cx,y0);g.lineTo(cx+hw,y1);g.lineTo(cx-hw,y1);g.closePath();g.fill();
   const n=Math.round(hw*H*.012);for(let k=0;k<n;k++){const ty=rr(),yy=y0+(y1-y0)*Math.pow(ty,.8),half=hw*Math.pow(ty,.8)*(y1-y0)/(y1-y0),xx=cx+(rr()*2-1)*half;const side=(xx-cx)/Math.max(1,half);
    const light=.35+.65*(1-Math.abs(side+.35)/1.4)*(1-ty*.3);const col=`hsl(${135+rr()*18},${38+rr()*14}%,${10+light*30}%)`;g.strokeStyle=col;g.lineWidth=Math.max(1.2,W*.006);g.lineCap='round';
    const len=W*(.025+rr()*.03);const a=Math.PI/2+side*.9+(rr()-.5)*.6;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+Math.cos(a)*len*side*.6,yy+Math.sin(a)*len*.7);g.stroke()}
   // snow along the drooping tips
   for(let k=0;k<hw/W*40;k++){const t=rr(),xx=cx-hw+2*hw*t,yy=y1-H*.012+Math.sin(t*20)*H*.006;g.fillStyle=`rgba(${240+rr()*15},${246+rr()*9},255,${.75+rr()*.25})`;g.beginPath();g.ellipse(xx,yy,W*(.012+rr()*.014),H*(.006+rr()*.006),0,0,6.283);g.fill()}
   for(let k=0;k<hw/W*14;k++){const ty=rr()*.8,yy=y0+(y1-y0)*ty,xx=cx+(rr()*2-1)*hw*ty*.9;g.fillStyle='rgba(245,250,255,.85)';g.beginPath();g.ellipse(xx,yy,W*.012,H*.005,0,0,6.283);g.fill()}}
  return{c,ox:cx,oy:top,H,W}}
function drawTree(ctx,cx,top,H,W,t){if(!treeCache||treeCache.H!==H||treeCache.W!==W)treeCache=paintTree(H,W);ctx.drawImage(treeCache.c,cx-treeCache.ox,top-treeCache.oy,W*1.2,H*1.05);
  for(let i=0;i<26;i++){const k=i/26,y=top+H*(.14+k*.72),hw=W*(.05+k*.42),x=cx+Math.sin(i*2.4)*hw*.9;const on=.5+.5*Math.sin(t*3+i*1.7);const col=['255,215,106','255,122,122','143,208,255','182,255,154'][i%4];
   const r=Math.max(2,W*.012);const gl=ctx.createRadialGradient(x,y,0,x,y,r*4);gl.addColorStop(0,`rgba(${col},${.5*on})`);gl.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=gl;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);ctx.fillStyle=`rgba(${col},${.5+on*.5})`;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()}
  const sg=ctx.createRadialGradient(cx,top+H*.03,0,cx,top+H*.03,W*.18);sg.addColorStop(0,'rgba(255,230,140,.7)');sg.addColorStop(1,'rgba(255,230,140,0)');ctx.fillStyle=sg;ctx.fillRect(cx-W*.2,top-W*.15,W*.4,W*.35);
  ctx.fillStyle='#f5c94a';ctx.strokeStyle='#9a6412';ctx.lineWidth=2;star5(ctx,cx,top+H*.03,W*.07);ctx.fill();ctx.stroke()}
GKIT.drawTreeBare=(ctx,cx,top,H,W)=>{if(!treeCache||treeCache.H!==H||treeCache.W!==W)treeCache=paintTree(H,W);ctx.drawImage(treeCache.c,cx-treeCache.ox,top-treeCache.oy,W*1.2,H*1.05)};
function treeSlots(){const rows=[[.26,[0]],[.4,[-.5,.5]],[.54,[-1,0,1]],[.68,[-1.5,-.5,.5,1.5]],[.82,[-1.5,-.5,.5,1.5]]];const out=[];rows.forEach(([y,xs],r)=>xs.forEach(x=>out.push([x*(.09+r*.012),y])));return out}

/* ===== Door 4: Pop the Ornaments ===== */
GAMES[4]={title:'Pop the Ornaments',type:'Tap',icon:'ornament',
 how:'Ornaments keep popping up on the tree. Tap them before they vanish! Golden bells are worth 3. On a TV remote, move with the arrows and press OK. 40 seconds.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('forest.jpg'),fx=Fx(),slots=treeSlots();
  let score=0,time=40,T=0,orn=[],spawn=.2,cursor=6,done=false,showCur=false;
  const geo=()=>{const w=C.w,h=C.h,H=h*.9,W=Math.min(w*.9,H*.85);return{cx:w/2,top:h*.05,H,W}};
  const at=i=>{const g=geo(),s=slots[i];return[g.cx+s[0]*g.W*2.2,g.top+s[1]*g.H]};
  const hit=i=>{const k=orn.findIndex(o=>o.i===i&&o.t<o.life);if(k<0)return false;const o=orn[k];orn.splice(k,1);const [x,y]=at(i);const p=o.kind==='bell'?3:1;score+=p;fx.add(x,y,'+'+p,o.kind==='bell'?'#ffe27a':null);p>1?sfx.good():sfx.pop();return true};
  api.on(C.c,'pointerdown',e=>{if(T<1.6||done)return;showCur=false;const [x,y]=C.pos(e);const u=Math.min(C.w,C.h)/100;let best=-1,bd=u*9;orn.forEach(o=>{const [ox,oy]=at(o.i);const d=Math.hypot(ox-x,oy-y);if(d<bd){bd=d;best=o.i}});if(best>=0)hit(best)});
  api.key((e,down)=>{if(!down)return['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key);showCur=true;
   const p=at(cursor);const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const d=dirs[e.key];
   if(d){let best=cursor,bd=1e9;slots.forEach((s,i)=>{if(i===cursor)return;const q=at(i),dx=q[0]-p[0],dy=q[1]-p[1],al=dx*d[0]+dy*d[1];if(al<=2)return;const sc=al+Math.abs(dx*d[1]-dy*d[0])*2;if(sc<bd){bd=sc;best=i}});cursor=best;return true}
   if(e.key==='Enter'||e.key===' '){if(!done&&T>1.6)hit(cursor);return true}});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100,g=geo();T+=dt;cover(ctx,bg,w,h,.5,.5,.35);
   const go=T>1.6&&!done;if(go)time-=dt;drawTree(ctx,g.cx,g.top,g.H,g.W,T);
   if(go){spawn-=dt;if(spawn<=0&&orn.length<4){spawn=rnd(.35,.7);const free=slots.map((_,i)=>i).filter(i=>!orn.some(o=>o.i===i));const i=pick(free);orn.push({i,t:0,life:rnd(1.3,2.1)*(time>15?1:.85),kind:R()<.15?'bell':pick(['ornament','ornament','candy','star','gingerbread']),hue:pick([0,0,120,200,280])})}}
   for(let k=orn.length-1;k>=0;k--){const o=orn[k];o.t+=dt;if(o.t>o.life){orn.splice(k,1);continue}const [x,y]=at(o.i);const sIn=Math.min(1,o.t/.18),sOut=Math.min(1,(o.life-o.t)/.2);const s=u*13*Math.min(sIn,sOut)*(1+.05*Math.sin(o.t*14));
    ctx.save();if(o.kind==='ornament'&&o.hue)ctx.filter=`hue-rotate(${o.hue}deg)`;img(ctx,o.kind,x,y,s,Math.sin(o.t*6)*.15);ctx.restore()}
   if(showCur){const [x,y]=at(cursor);ctx.strokeStyle='#fff3c4';ctx.lineWidth=u*.8;ctx.setLineDash([u*2,u*1.4]);ctx.beginPath();ctx.arc(x,y,u*8,0,6.283);ctx.stroke();ctx.setLineDash([])}
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Score ${score} · ${fmt(time)}`);
   if(time<=0&&!done){done=true;orn=[];api.later(()=>api.end({stars:score>=30?3:score>=16?2:score>0?1:0,title:score>=30?'Pop stars!':'Great popping!',text:`You popped <b>${score}</b> points of ornaments off the tree.`}),500)}});
 }};

/* ---- a wrapped present for door 7 ---- */
function present(ctx,x,y,w,h,c,rib,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);const g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.strokeStyle='rgba(40,20,10,.55)';ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,Math.min(w,h)*.08);ctx.fill();ctx.stroke();ctx.fillStyle=rib;ctx.fillRect(-w*.07,-h/2,w*.14,h);ctx.fillRect(-w/2,-h*.08,w,h*.16);
  ctx.beginPath();ctx.ellipse(-w*.1,-h/2-h*.06,w*.12,h*.09,-.5,0,6.283);ctx.ellipse(w*.1,-h/2-h*.06,w*.12,h*.09,.5,0,6.283);ctx.fill();ctx.restore()}
const WRAPS=[[['#e0474f','#a3202b'],'#f5d36a'],[['#4a9a63','#22603a'],'#f8f1e0'],[['#4f86cf','#2a5296'],'#f5d36a'],[['#f2c14e','#c48a1c'],'#c62f3a'],[['#a066c9','#6a3a96'],'#f8f1e0'],[['#f6f1e6','#d9ccb0'],'#c62f3a']];

/* ===== Door 7: Stack the Presents (gets faster, with funny-shaped wrapped toys) ===== */
GAMES[7]={title:'Stack the Presents',type:'Timing',icon:'gift',preload:['northpole.jpg'],
 how:'Santa’s crane swings presents back and forth, faster and faster. Tap (or press OK) to drop each one onto the pile. Watch out for the funny-shaped ones like the bike and the beach ball! Land one right in the middle for a Perfect bonus. Three wobbly drops and it’s over.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('northpole.jpg');
  let stack=[],falling=null,lost=[],lives=3,T=0,sw=0,cam=0,done=false,msg=null,score=0,combo=0,lean=0,wob=0,count=0;
  const bw=()=>clamp(Math.min(C.w*.2,C.h*.24),70,180);
  /* each kind: size (in box widths), how much of it can hold a present up ("grip"), how often it shows up */
  const KINDS={box:{w:[.85,1.05],h:[.5,.72],grip:1},tall:{w:[.6,.75],h:[.9,1.1],grip:1},bike:{w:[1.45,1.6],h:[.85,.9],grip:.5,from:3},
    bear:{w:[.8,.85],h:[.95,1],grip:.55,from:4},drum:{w:[.85,.95],h:[.62,.7],grip:.9,from:2},horse:{w:[1.25,1.35],h:[.95,1],grip:.5,from:6},
    guitar:{w:[1.55,1.7],h:[.42,.46],grip:.6,from:5},ball:{w:[.68,.72],h:[.68,.72],grip:.34,from:8},engine:{w:[1.3,1.4],h:[.7,.75],grip:.75,from:4}};
  const newBox=()=>{const n=count++;const pool=Object.keys(KINDS).filter(k=>(KINDS[k].from||0)<=n);let kind='box';if(n>=2&&R()<Math.min(.65,.25+n*.03))kind=pick(pool.filter(k=>k!=='box'));else if(R()<.3)kind='tall';
    const k=KINDS[kind],b=bw();return{kind,w:b*rnd(...k.w),h:b*rnd(...k.h),grip:k.grip,wrap:pick(WRAPS)}};
  let hold=newBox(),next=newBox();
  const hookX=()=>C.w/2+Math.sin(sw)*C.w*.3;
  const drop=()=>{if(falling||done||T<1.6)return;falling={...hold,x:hookX(),y:C.h*.16-cam,vy:0,rot:Math.cos(sw)*.08};hold=next;if(!(window.SFXB&&SFXB.play('19A'))){next=newBox();sfx.tick()}};
  api.on(C.c,'pointerdown',drop);api.key((e,down)=>{if(e.key==='Enter'||e.key===' '){if(down)drop();return true}});
  /* ---- painters for the funny shapes; all drawn centred in a w×h box ---- */
  function bow(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x-s*.5,y,s*.55,s*.32,-.5,0,6.283);ctx.ellipse(x+s*.5,y,s*.55,s*.32,.5,0,6.283);ctx.fill();ctx.beginPath();ctx.arc(x,y,s*.22,0,6.283);ctx.fill();
    ctx.strokeStyle=col;ctx.lineWidth=s*.16;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-s*.4,y+s*.7);ctx.moveTo(x,y);ctx.lineTo(x+s*.35,y+s*.75);ctx.stroke()}
  function paper(c,y0,y1){const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);return g}
  function drawItem(b,x,y,rot=0){const {kind,w,h}=b,c=b.wrap[0],rib=b.wrap[1];if(kind==='box'||kind==='tall'){present(ctx,x,y,w,h,c,rib,rot);return}
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.lineJoin='round';ctx.lineCap='round';const ol='rgba(40,20,10,.55)';ctx.strokeStyle=ol;ctx.lineWidth=2;
    if(kind==='bike'){const r=h*.3,wy=h/2-r;[-w*.3,w*.3].forEach(wx=>{ctx.lineWidth=h*.07;ctx.strokeStyle='#2a2a30';ctx.beginPath();ctx.arc(wx,wy,r,0,6.283);ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#aab';for(let i=0;i<8;i++){const a=i/8*6.283;ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx+Math.cos(a)*r,wy+Math.sin(a)*r);ctx.stroke()}});
      ctx.strokeStyle=c[0];ctx.lineWidth=h*.09;ctx.beginPath();ctx.moveTo(-w*.3,wy);ctx.lineTo(-w*.05,-h*.08);ctx.lineTo(w*.2,-h*.08);ctx.lineTo(w*.3,wy);ctx.moveTo(-w*.05,-h*.08);ctx.lineTo(w*.02,wy);ctx.lineTo(-w*.3,wy);ctx.moveTo(w*.02,wy);ctx.lineTo(w*.2,-h*.08);ctx.moveTo(w*.2,-h*.08);ctx.lineTo(w*.24,-h*.32);ctx.stroke();
      ctx.lineWidth=h*.07;ctx.strokeStyle='#2a2a30';ctx.beginPath();ctx.moveTo(w*.16,-h*.34);ctx.lineTo(w*.34,-h*.38);ctx.stroke();ctx.fillStyle='#3b2414';ctx.beginPath();ctx.ellipse(-w*.08,-h*.16,w*.09,h*.05,0,0,6.283);ctx.fill();
      ctx.strokeStyle=rib;ctx.lineWidth=h*.05;ctx.beginPath();ctx.moveTo(w*.05,-h*.2);ctx.lineTo(w*.05,h*.2);ctx.stroke();bow(w*.05,-h*.28,h*.18,rib);
      ctx.fillStyle='#fff8e6';ctx.save();ctx.translate(w*.12,h*.02);ctx.rotate(.3);ctx.fillRect(0,0,h*.16,h*.1);ctx.restore()}
    else if(kind==='bear'){ctx.fillStyle='#a8703f';ctx.strokeStyle='rgba(60,30,10,.5)';
      [[-.33,-.36],[.33,-.36]].forEach(([ex,ey])=>{ctx.beginPath();ctx.arc(w*ex,h*ey,w*.13,0,6.283);ctx.fill();ctx.stroke()});
      ctx.beginPath();ctx.ellipse(0,h*.18,w*.4,h*.32,0,0,6.283);ctx.fill();ctx.stroke();[-1,1].forEach(sd=>{ctx.beginPath();ctx.ellipse(sd*w*.28,h*.42,w*.15,h*.08,0,0,6.283);ctx.fill();ctx.stroke()});
      ctx.beginPath();ctx.arc(0,-h*.2,w*.3,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#e6c49a';ctx.beginPath();ctx.ellipse(0,-h*.12,w*.13,h*.08,0,0,6.283);ctx.fill();ctx.beginPath();ctx.ellipse(0,h*.2,w*.22,h*.18,0,0,6.283);ctx.fill();
      ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(-w*.1,-h*.24,w*.035,0,6.283);ctx.arc(w*.1,-h*.24,w*.035,0,6.283);ctx.arc(0,-h*.15,w*.04,0,6.283);ctx.fill();bow(0,-h*.0,w*.16,c[0])}
    else if(kind==='drum'){const ry=h*.14;ctx.fillStyle=paper(c,-h/2,h/2);ctx.beginPath();ctx.moveTo(-w/2,-h/2+ry);ctx.lineTo(-w/2,h/2-ry);ctx.ellipse(0,h/2-ry,w/2,ry,0,Math.PI,0,true);ctx.lineTo(w/2,-h/2+ry);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#f5d36a';ctx.lineWidth=h*.04;ctx.beginPath();for(let i=0;i<=8;i++){const xx=-w/2+i*w/8;ctx.lineTo(xx,i%2?h*.28:-h*.22)}ctx.stroke();
      ctx.fillStyle='#f6f1e6';ctx.strokeStyle=ol;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-h/2+ry,w/2,ry,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#8a5a30';ctx.lineWidth=h*.05;ctx.beginPath();ctx.moveTo(-w*.1,-h*.42);ctx.lineTo(w*.35,-h*.7);ctx.moveTo(w*.05,-h*.4);ctx.lineTo(w*.42,-h*.58);ctx.stroke();bow(-w*.3,-h*.36,h*.16,rib)}
    else if(kind==='horse'){ctx.strokeStyle='#7a4a1e';ctx.lineWidth=h*.07;ctx.beginPath();ctx.moveTo(-w*.48,h*.3);ctx.quadraticCurveTo(0,h*.6,w*.48,h*.3);ctx.stroke();
      ctx.strokeStyle='#5a3214';ctx.lineWidth=h*.06;[-.25,.22].forEach(lx=>{ctx.beginPath();ctx.moveTo(w*lx,h*.02);ctx.lineTo(w*(lx-.06),h*.4);ctx.moveTo(w*lx,h*.02);ctx.lineTo(w*(lx+.06),h*.4);ctx.stroke()});
      ctx.fillStyle='#f3ead8';ctx.strokeStyle=ol;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-h*.02,w*.32,h*.16,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(w*.22,-h*.1);ctx.quadraticCurveTo(w*.3,-h*.4,w*.32,-h*.44);ctx.lineTo(w*.48,-h*.3);ctx.lineTo(w*.44,-h*.22);ctx.lineTo(w*.34,-h*.26);ctx.lineTo(w*.3,-h*.05);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle=c[0];ctx.beginPath();ctx.moveTo(w*.3,-h*.44);ctx.quadraticCurveTo(w*.12,-h*.4,w*.18,-h*.1);ctx.lineTo(w*.24,-h*.12);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-w*.3,-h*.06);ctx.quadraticCurveTo(-w*.5,-h*.02,-w*.46,h*.18);ctx.quadraticCurveTo(-w*.38,h*.02,-w*.3,h*.02);ctx.fill();
      ctx.fillStyle=c[1];ctx.fillRect(-w*.1,-h*.17,w*.16,h*.1);ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(w*.37,-h*.34,h*.025,0,6.283);ctx.fill();bow(w*.24,-h*.12,h*.12,rib)}
    else if(kind==='guitar'){ctx.fillStyle=paper(c,-h/2,h/2);ctx.beginPath();ctx.ellipse(-w*.26,0,w*.2,h*.48,0,0,6.283);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(-w*.02,0,w*.14,h*.36,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.fillStyle='#3b2414';ctx.beginPath();ctx.arc(-w*.14,0,h*.13,0,6.283);ctx.fill();ctx.fillStyle='#8a5a30';ctx.fillRect(w*.08,-h*.08,w*.32,h*.16);ctx.fillStyle='#5a3214';ctx.fillRect(w*.38,-h*.14,w*.1,h*.28);
      ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(-w*.3,i*h*.05);ctx.lineTo(w*.44,i*h*.05);ctx.stroke()}bow(-w*.3,-h*.36,h*.2,rib)}
    else if(kind==='ball'){const r=Math.min(w,h)/2;const cols=[c[0],'#fff8e6',rib,'#4f86cf'];for(let i=0;i<6;i++){ctx.fillStyle=cols[i%4];ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,i/6*6.283,(i+1)/6*6.283);ctx.closePath();ctx.fill()}
      ctx.strokeStyle=ol;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(-r*.35,-r*.4,r*.25,r*.14,-.6,0,6.283);ctx.fill();bow(0,-r*.9,r*.3,rib)}
    else if(kind==='engine'){ctx.fillStyle=paper(c,-h/2,h/2);ctx.beginPath();ctx.roundRect(-w*.48,-h*.05,w*.7,h*.3,h*.06);ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(w*.08,-h*.42,w*.36,h*.67,h*.06);ctx.fill();ctx.stroke();
      ctx.fillStyle='#2a2a30';ctx.fillRect(-w*.36,-h*.32,w*.1,h*.28);ctx.fillStyle='#ffe2a0';ctx.fillRect(w*.15,-h*.32,w*.22,h*.16);
      [-.34,-.08,.24].forEach(wx=>{ctx.fillStyle='#2a2a30';ctx.beginPath();ctx.arc(w*wx,h*.34,h*.16,0,6.283);ctx.fill();ctx.fillStyle=rib;ctx.beginPath();ctx.arc(w*wx,h*.34,h*.06,0,6.283);ctx.fill()});bow(w*.26,-h*.44,h*.14,rib)}
    ctx.restore()}
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;cover(ctx,bg,w,h,.5,.7,.25);
   const n=stack.length,speed=1.5+Math.min(3.6,n*.2)+(n>12?Math.sin(T*.7)*.6:0);sw+=dt*speed;wob+=dt;
   const baseY=h-u*6;const topY=n?stack[n-1].top:baseY;const want=Math.max(0,(baseY-topY)-h*.45);cam+=(want-cam)*Math.min(1,dt*3);
   const sway=Math.sin(wob*2.2)*lean*.35;
   ctx.save();ctx.translate(0,cam);
   ctx.fillStyle='#8a2a24';ctx.beginPath();ctx.roundRect(w/2-bw()*.75,baseY-u*1,bw()*1.5,u*5,u*1.5);ctx.fill();ctx.strokeStyle='#e8b33a';ctx.lineWidth=u*.9;ctx.beginPath();ctx.moveTo(w/2-bw()*.9,baseY+u*5);ctx.lineTo(w/2+bw()*.8,baseY+u*5);ctx.quadraticCurveTo(w/2+bw()*1.05,baseY+u*4,w/2+bw()*.95,baseY+u*1);ctx.stroke();
   // the tower leans a little more as drops get sloppy
   stack.forEach((b,i)=>{const k=i/Math.max(1,n);drawItem(b,b.x+sway*k*(baseY-b.top)*.2,b.top+b.h/2,(b.rot||0)+sway*k*.04)});
   if(falling){falling.vy+=dt*h*3.2;falling.y+=falling.vy*dt;const f=falling;
    if(f.y+f.h/2>=topY){const under=n?stack[n-1]:{x:w/2,w:bw()*1.5,grip:1};const off=f.x-under.x;const reach=(under.w*under.grip+f.w*f.grip)/2*.78;
     if(Math.abs(off)<reach){const perfect=Math.abs(off)<under.w*.06;stack.push({...f,top:topY-f.h,x:perfect?under.x:f.x,rot:perfect?0:off/under.w*.06});
       if(perfect){combo++;score+=10+combo*5;lean=Math.max(0,lean-.4);msg={t:0,s:combo>1?`Perfect ×${combo}!`:'Perfect!'};if(!(window.SFXB&&SFXB.play('19B')))sfx.good()}else{combo=0;score+=10;lean=Math.min(3,lean+Math.abs(off)/under.w*1.2);if(!(window.SFXB&&SFXB.play('19C')))sfx.pop()}
       if(!perfect&&stack.length%5===0){msg={t:0,s:pick(['Wow!','So high!','Steady…','Amazing!'])};sfx.good()}}
     else{lost.push({...f,vx:Math.sign(off)*w*.25,vr:Math.sign(off)*3,rot:0});lives--;combo=0;if(!(window.SFXB&&SFXB.play('19D')))sfx.bad();if(lives<=0){done=true;api.later(()=>api.end({stars:stack.length>=20?3:stack.length>=10?2:stack.length>0?1:0,title:stack.length>=20?'Tower of presents!':'Nice stacking!',text:`You stacked <b>${stack.length}</b> present${stack.length===1?'':'s'} for a score of <b>${score}</b>. Can your family beat it?`}),900)}}
     falling=null}else drawItem(f,f.x,f.y,f.rot)}
   for(let i=lost.length-1;i>=0;i--){const b=lost[i];b.vy+=dt*h*2.6;b.y+=b.vy*dt;b.x+=b.vx*dt;b.rot+=b.vr*dt;drawItem(b,b.x,b.y,b.rot);if(b.y-cam>h+200)lost.splice(i,1)}
   ctx.restore();
   // the crane and the next present
   const hx=hookX(),hy=h*.16;ctx.strokeStyle='#3b2414';ctx.lineWidth=u*.6;ctx.beginPath();ctx.moveTo(w*.06,u*3);ctx.lineTo(w*.94,u*3);ctx.stroke();ctx.beginPath();ctx.moveTo(hx,u*3);ctx.lineTo(hx,hy-hold.h/2-u*1);ctx.stroke();
   ctx.fillStyle='#c99a3e';ctx.beginPath();ctx.arc(hx,u*3,u*1.4,0,6.283);ctx.fill();if(!falling&&!done)drawItem(hold,hx,hy,Math.cos(sw)*.08);
   const nb=Math.min(1,u*9/Math.max(next.w,next.h));ctx.fillStyle='rgba(255,248,230,.85)';ctx.beginPath();ctx.roundRect(u*2,h-u*16,u*14,u*14,u*2);ctx.fill();text(ctx,'Next',u*9,h-u*14,u*2.4,'#3b2414','#fff8e6');
   drawItem({...next,w:next.w*nb,h:next.h*nb},u*9,h-u*7.5);
   for(let i=0;i<3;i++)img(ctx,'gift',w-u*6-i*u*7,h-u*6,u*6,0,i<lives?1:.25);
   if(msg){msg.t+=dt;title(ctx,msg.s,w,h*.8,1-msg.t);if(msg.t>1)msg=null}
   readyGo(ctx,w,h,T);api.score(`Stacked ${stack.length} · Score ${score}`)});
 }};

/* ---- sleigh and reindeer (also used by the finale) ---- */
function reindeer(ctx,x,y,s,t,ph){const gal=Math.sin(t*10+ph);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#4a2a12';ctx.lineCap='round';
  ctx.lineWidth=2.4;[[-9,1],[-6,-1],[7,1],[10,-1]].forEach(([lx,d])=>{ctx.beginPath();ctx.moveTo(lx,4);ctx.lineTo(lx+gal*d*5,13);ctx.stroke()});
  ctx.fillStyle='#8a5a30';ctx.beginPath();ctx.ellipse(0,0,13,6.5,-.05,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(9,-3);ctx.quadraticCurveTo(14,-10,16,-12);ctx.lineTo(19,-9);ctx.quadraticCurveTo(15,-4,12,2);ctx.fill();
  ctx.beginPath();ctx.ellipse(19,-11,5,3.4,.3,0,6.283);ctx.fill();ctx.fillStyle='#e0262f';ctx.beginPath();ctx.arc(23.5,-9.5,1.6,0,6.283);ctx.fill();
  ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(17,-14);ctx.lineTo(14,-21);ctx.moveTo(15.5,-17.5);ctx.lineTo(19,-20);ctx.moveTo(14.6,-19);ctx.lineTo(11,-21);ctx.stroke();
  ctx.fillStyle='#f6f1e6';ctx.beginPath();ctx.ellipse(-12,-2,2.6,2,0,0,6.283);ctx.fill();ctx.restore()}
function sleigh(ctx,x,y,s,t,deer=2){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.strokeStyle='rgba(60,30,10,.7)';ctx.lineWidth=1.1;for(let i=0;i<deer;i++){ctx.beginPath();ctx.moveTo(14,-2);ctx.lineTo(38+i*34,-4);ctx.stroke()}
  ctx.restore();
  for(let i=deer-1;i>=0;i--)reindeer(ctx,x+(48+i*34)*s,y-4*s,s,t,i*1.3);
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  // sack and Santa
  ctx.fillStyle='#8a6a3a';ctx.beginPath();ctx.ellipse(-12,-14,11,10,0,0,6.283);ctx.fill();img(ctx,'gift',-18,-24,10,-.3);img(ctx,'giftg',-8,-26,9,.2);
  ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.ellipse(4,-14,7,9,0,0,6.283);ctx.fill();ctx.fillStyle='#f3d2b0';ctx.beginPath();ctx.arc(5,-25,4.2,0,6.283);ctx.fill();
  ctx.fillStyle='#fbf8f0';ctx.beginPath();ctx.ellipse(6,-20.5,4.6,4,0,0,6.283);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(1,-27);ctx.quadraticCurveTo(4,-35,-3,-33);ctx.lineTo(9,-27);ctx.fill();ctx.fillStyle='#fbf8f0';ctx.beginPath();ctx.arc(-3,-33,1.8,0,6.283);ctx.fill();ctx.fillRect(0.5,-28.5,9,2.2);
  // body
  const g=ctx.createLinearGradient(0,-14,0,4);g.addColorStop(0,'#d8414a');g.addColorStop(1,'#8e1c26');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-26,-12);ctx.quadraticCurveTo(-30,4,-16,4);ctx.lineTo(10,4);ctx.quadraticCurveTo(18,2,16,-8);ctx.lineTo(10,-8);ctx.quadraticCurveTo(8,-2,0,-4);ctx.lineTo(-18,-4);ctx.quadraticCurveTo(-22,-6,-20,-12);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#f2c14e';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-24,-1);ctx.lineTo(12,-1);ctx.stroke();
  ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-22,9);ctx.lineTo(16,9);ctx.quadraticCurveTo(24,9,22,3);ctx.moveTo(-14,4);ctx.lineTo(-14,9);ctx.moveTo(6,4);ctx.lineTo(6,9);ctx.stroke();ctx.restore()}
GKIT.sleigh=sleigh;GKIT.img=img;GKIT.text=text;GKIT.title=title;GKIT.Fx=Fx;GKIT.readyGo=readyGo;GKIT.present=present;GKIT.WRAPS=WRAPS;

/* ===== Door 10: Sleigh Ride ===== */
GAMES[10]={title:'Sleigh Ride',type:'Flying',icon:'reindeer',
 how:'Hold down (or hold OK / the up arrow) to fly the sleigh higher, and let go to glide down. Collect presents and stars, and dodge the grumpy storm clouds! 45 seconds.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('village.jpg'),fx=Fx();
  let y=.45,vy=0,held=false,T=0,time=45,score=0,scroll=0,items=[],spawn=1,done=false,hurt=0;
  api.on(C.c,'pointerdown',()=>held=true);api.on(window,'pointerup',()=>held=false);api.on(C.c,'pointercancel',()=>held=false);
  api.key((e,down)=>{if(['Enter',' ','ArrowUp'].includes(e.key)){held=down;return true}});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;const go=T>1.6&&!done;if(go)time-=dt;
   // scrolling painting, mirrored copies so the loop is seamless
   scroll+=dt*(go?w*.12:w*.04);const im=bg;if(im.complete&&im.naturalWidth){const s=h/im.naturalHeight*1.15,iw=im.naturalWidth*s,oy=-(im.naturalHeight*s-h)*.3;let x0=-(scroll%(iw*2));for(let k=0;k<3;k++){const xx=x0+k*iw;ctx.save();if(k%2){ctx.translate(xx+iw,0);ctx.scale(-1,1);ctx.drawImage(im,0,oy,iw,im.naturalHeight*s)}else ctx.drawImage(im,xx,oy,iw,im.naturalHeight*s);ctx.restore()}ctx.fillStyle='rgba(10,16,36,.15)';ctx.fillRect(0,0,w,h)}
   if(go){vy+=(held?-1.25:.85)*dt;vy=clamp(vy,-.6,.6);y+=vy*dt;if(y<.1){y=.1;vy=0}if(y>.88){y=.88;vy=0}}
   if(go){spawn-=dt;if(spawn<=0){spawn=rnd(.55,1);const r=R();items.push({x:1.1,y:rnd(.12,.85),k:r<.6?pick(['gift','giftg']):r<.75?'star':'cloud',ph:rnd(0,6)})}}
   const sx=w*.28,sy=y*h,ss=clamp(u*.75,.9,2.8);
   for(let i=items.length-1;i>=0;i--){const it=items[i];it.x-=dt*.28*(1+(45-time)/90);const px=it.x*w,py=it.y*h+Math.sin(T*2+it.ph)*u*2;
    if(it.k==='cloud'){ctx.save();ctx.globalAlpha=.92;ctx.fillStyle='#5a6378';[[0,0,9],[8,2,7],[-8,2,7],[3,-5,6]].forEach(([dx,dy,r])=>{ctx.beginPath();ctx.arc(px+dx*u,py+dy*u,r*u,0,6.283);ctx.fill()});ctx.fillStyle='#2a1d14';ctx.fillRect(px-u*3.5,py-u*1,u*2,u*.7);ctx.fillRect(px+u*1.5,py-u*1,u*2,u*.7);ctx.beginPath();ctx.arc(px,py+u*3,u*2,Math.PI*1.1,Math.PI*1.9);ctx.lineWidth=u*.6;ctx.strokeStyle='#2a1d14';ctx.stroke();ctx.restore()}
    else img(ctx,it.k,px,py,u*(it.k==='star'?9:8),Math.sin(T*3+it.ph)*.2);
    const dx=px-(sx+u*10),dy=py-(sy-u*3);if(Math.abs(dx)<u*(it.k==='cloud'?13:11)&&Math.abs(dy)<u*(it.k==='cloud'?8:8)){items.splice(i,1);
     if(it.k==='cloud'){if(hurt<=0){score=Math.max(0,score-2);hurt=1;fx.add(px,py,'-2','#ffb0b0');sfx.bad()}}else{const p=it.k==='star'?3:1;score+=p;fx.add(px,py,'+'+p,p>1?'#ffe27a':null);p>1?sfx.good():sfx.pop()}continue}
    if(it.x<-.15)items.splice(i,1)}
   hurt=Math.max(0,hurt-dt);ctx.save();if(hurt>0&&Math.sin(T*40)>0)ctx.globalAlpha=.4;
   // sparkle trail
   for(let i=0;i<6;i++){ctx.fillStyle=`rgba(255,236,160,${.6-i*.1})`;star5(ctx,sx-u*(6+i*5),sy+u*(1+Math.sin(T*8+i)*1.2),u*(1.1-i*.12));ctx.fill()}
   sleigh(ctx,sx,sy,ss,T,2);ctx.restore();fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Score ${score} · ${fmt(time)}`);
   if(time<=0&&!done){done=true;api.later(()=>api.end({stars:score>=30?3:score>=15?2:score>0?1:0,title:score>=30?'Top flyers!':'What a ride!',text:`You collected <b>${score}</b> points on your sleigh ride.`}),500)}});
 }};

/* ===== Door 13: Snowball Toss ===== */
GAMES[13]={title:'Snowball Toss',type:'Tap',icon:'snowman',
 how:'Cheeky gingerbread people pop up from behind the snowbanks. Tap them to throw a snowball! Don’t hit the snowmen, they’re friends. On a TV, pick a snowbank with the arrows and press OK. 40 seconds.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('day.jpg'),fx=Fx();
  let T=0,time=40,score=0,pops=[],balls=[],spawn=.3,cur=2,showCur=false,done=false;
  const banks=()=>{const w=C.w,h=C.h;return[[.18,.56],[.5,.5],[.82,.56],[.32,.82],[.68,.82]].map(([x,y])=>[x*w,y*h])};
  const throwAt=(x,y,target)=>{balls.push({x0:C.w/2,y0:C.h+20,x,y,t:0,target});sfx.tick()};
  api.on(C.c,'pointerdown',e=>{if(T<1.6||done)return;showCur=false;const [x,y]=C.pos(e);const u=Math.min(C.w,C.h)/100;const b=banks();let tgt=null;pops.forEach(p=>{const [bx,by]=b[p.i];const py=by-p.up*u*12;if(Math.hypot(x-bx,y-py)<u*10)tgt=p});throwAt(x,y,tgt)});
  api.key((e,down)=>{const ks=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '];if(!ks.includes(e.key))return;if(!down)return true;showCur=true;
   const order=[0,3,1,4,2];let k=order.indexOf(cur);if(e.key==='ArrowLeft')k=Math.max(0,k-1);if(e.key==='ArrowRight')k=Math.min(4,k+1);if(e.key==='ArrowUp'&&cur>2)cur=cur===3?0:2,k=order.indexOf(cur);if(e.key==='ArrowDown'&&cur<3)cur=cur===2?4:3,k=order.indexOf(cur);cur=order[k];
   if((e.key==='Enter'||e.key===' ')&&!done&&T>1.6){const b=banks()[cur];const u=Math.min(C.w,C.h)/100;const p=pops.find(p=>p.i===cur);throwAt(b[0],b[1]-u*10,p||null)}return true});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;cover(ctx,bg,w,h,.5,.75,.05);const go=T>1.6&&!done;if(go)time-=dt;
   if(go){spawn-=dt;if(spawn<=0&&pops.length<3){spawn=rnd(.45,.9);const free=[0,1,2,3,4].filter(i=>!pops.some(p=>p.i===i));if(free.length)pops.push({i:pick(free),t:0,life:rnd(1.4,2.2),up:0,friend:R()<.2,hit:0})}}
   const b=banks();
   b.forEach(([bx,by],i)=>{const p=pops.find(p=>p.i===i);if(p){p.t+=dt;p.up=p.hit?Math.max(0,p.up-dt*4):Math.min(1,p.t/.2,(p.life-p.t)/.2);
     const py=by-p.up*u*12;ctx.save();ctx.beginPath();ctx.rect(bx-u*20,0,u*40,by+u*2);ctx.clip();img(ctx,p.friend?'snowman':'gingerbread',bx,py,u*17,p.hit?Math.sin(p.t*30)*.3:Math.sin(p.t*5)*.1);if(p.hit){ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(bx+u*1,py-u*3,u*3.4,0,6.283);ctx.fill()}ctx.restore();
     if(p.t>p.life||(p.hit&&p.up<=0))pops.splice(pops.indexOf(p),1)}
    // snowbank in front
    const g=ctx.createLinearGradient(0,by-u*4,0,by+u*6);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d8ea');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(bx,by+u*3,u*14,u*6,0,Math.PI,0);ctx.lineTo(bx+u*14,by+u*6);ctx.lineTo(bx-u*14,by+u*6);ctx.fill();
    if(showCur&&cur===i){ctx.strokeStyle='#c62f3a';ctx.lineWidth=u*.7;ctx.setLineDash([u*2,u*1.2]);ctx.beginPath();ctx.ellipse(bx,by-u*4,u*13,u*12,0,0,6.283);ctx.stroke();ctx.setLineDash([])}});
   for(let i=balls.length-1;i>=0;i--){const s=balls[i];s.t+=dt/.38;const k=Math.min(1,s.t);const x=s.x0+(s.x-s.x0)*k,y=s.y0+(s.y-s.y0)*k-Math.sin(k*Math.PI)*h*.18;const r=u*(5-3*k);
    ctx.fillStyle='#fff';ctx.strokeStyle='#b8c8dc';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();
    if(k>=1){balls.splice(i,1);const p=s.target;if(p&&pops.includes(p)&&!p.hit&&p.up>.3){p.hit=1;p.t=0;if(p.friend){score=Math.max(0,score-1);fx.add(s.x,s.y,'Sorry!','#bfe0ff');sfx.bad()}else{score++;fx.add(s.x,s.y,'+1');sfx.good()}}
     else{for(let j=0;j<6;j++)fx.add(s.x,s.y,'');}}}
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Hits ${score} · ${fmt(time)}`);
   if(time<=0&&!done){done=true;api.later(()=>api.end({stars:score>=16?3:score>=8?2:score>0?1:0,title:score>=16?'Snowball sharpshooters!':'Splat!',text:`You landed <b>${score}</b> snowballs on the gingerbread gang.`}),500)}});
 }};

/* ===== Door 21: Santa's Sack ===== */
GAMES[21]={title:'Santa’s Slippery Sack',type:'Catch',icon:'stocking',
 how:'Santa’s sack has a hole in it! Catch the presents and cookies in the big stocking, but dodge the lumps of coal. Use a finger, the mouse or the arrow keys. 40 seconds.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('dusk.jpg'),fx=Fx();
  let T=0,time=40,score=0,items=[],sx=.5,tx=.5,keys={},santa=0,drop=.8,done=false,shake=0;
  const aim=e=>{tx=clamp(C.pos(e)[0]/C.w,.06,.94)};api.on(C.c,'pointermove',aim);api.on(C.c,'pointerdown',aim);
  api.key((e,down)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=down;return true}});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;cover(ctx,bg,w,h,.5,.6,.1);const go=T>1.6&&!done;if(go)time-=dt;
   santa+=dt*.18;const fx_=(Math.sin(santa*2.2)*.42+.5);const slx=fx_*w,sly=h*.13+Math.sin(T*1.7)*u*2;
   if(go){drop-=dt;if(drop<=0){drop=rnd(.4,.75);const r=R();items.push({x:slx-u*4,y:sly,vx:rnd(-.05,.05),vy:0,k:r<.25?'coal':r<.45?'cookie':r<.55?'milk':pick(['gift','giftg']),rot:rnd(0,6)})}}
   if(keys.ArrowLeft)tx=clamp(tx-dt*.9,.06,.94);if(keys.ArrowRight)tx=clamp(tx+dt*.9,.06,.94);sx+=(tx-sx)*Math.min(1,dt*14);
   const sw=clamp(w*.15,90,180),stx=sx*w,sty=h-sw*.9;
   for(let i=items.length-1;i>=0;i--){const it=items[i];it.vy+=dt*.22;it.y+=it.vy*dt*h*.5;it.x+=it.vx*dt*w;it.rot+=dt;const s=clamp(u*8,32,72);
    if(Math.abs(it.x-stx)<sw*.42&&it.y>sty-s*.3&&it.y<sty+sw*.25){items.splice(i,1);if(it.k==='coal'){score=Math.max(0,score-2);shake=.4;fx.add(it.x,sty,'-2','#c8c8d0');sfx.bad()}else{score++;fx.add(it.x,sty,'+1');sfx.pop()}continue}
    if(it.y>h+40){items.splice(i,1);continue}img(ctx,it.k,it.x,it.y,s,it.rot*.6)}
   ctx.save();ctx.globalAlpha=.95;sleigh(ctx,slx,sly,clamp(u*.6,.8,1.8),T,2);ctx.restore();
   shake=Math.max(0,shake-dt);const jig=shake>0?Math.sin(T*60)*u:0;
   img(ctx,'stocking',stx+jig,sty+sw*.3,sw*1.25,.08);
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Score ${score} · ${fmt(time)}`);
   if(time<=0&&!done){done=true;api.later(()=>api.end({stars:score>=30?3:score>=16?2:score>0?1:0,title:score>=30?'Stocking stuffers!':'Nice catches!',text:`Your stocking ended up with <b>${score}</b> goodies in it.`}),500)}});
 }};
})();
