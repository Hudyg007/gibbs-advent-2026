/* Movie-inspired games for doors 18 to 22 (Runaway Ticket, House Party Trick, Grocery Dash, Stocking Slingshot, Reindeer Bake-Off); door 23 kept as a spare.
   Loads after games_c.js. The games these replace are kept in window.SPARE_GAMES. */
(function(){
if(!window.GAMES||!window.GKIT)return;
const {rnd,pick,shuffle,el,sfx,cover,star5,img,text,title,Fx,readyGo,WRAPS}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
if(window.__gamesD)return;window.__gamesD=1;
window.SPARE_GAMES=window.SPARE_GAMES||{};[18,19,20,21,22].forEach(d=>{if(GAMES[d])SPARE_GAMES[GAMES[d].title]=GAMES[d]});

function present(ctx,x,y,w,h,c,rib,rot=0){ // a wrapped present in the paintings' ink-and-watercolour style
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.lineJoin='round';const lw=Math.max(1.1,Math.min(w,h)*.045),ink='rgba(34,26,30,.9)';
  const box=new Path2D();box.moveTo(-w/2,-h/2+h*.04);box.quadraticCurveTo(0,-h/2-h*.02,w/2,-h/2+h*.02);box.lineTo(w/2-w*.01,h/2);box.quadraticCurveTo(0,h/2+h*.02,-w/2+w*.01,h/2);box.closePath();
  const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fill(box);
  ctx.save();ctx.clip(box);ctx.fillStyle='rgba(255,250,235,.16)';ctx.beginPath();ctx.ellipse(-w*.22,-h*.12,w*.3,h*.22,-.4,0,6.283);ctx.fill();ctx.fillStyle='rgba(30,10,30,.14)';ctx.fillRect(w*.2,-h,w,h*2);ctx.fillRect(-w,h*.28,w*2,h);
  ctx.fillStyle=rib;ctx.fillRect(-w*.09,-h,w*.18,h*2);ctx.fillRect(-w,-h*.09,w*2,h*.18);ctx.fillStyle='rgba(30,10,30,.18)';ctx.fillRect(w*.03,-h,w*.06,h*2);ctx.restore();
  ctx.strokeStyle=ink;ctx.lineWidth=lw;ctx.stroke(box);ctx.lineWidth=lw*.6;ctx.beginPath();ctx.moveTo(-w*.09,-h/2);ctx.lineTo(-w*.09,h/2);ctx.moveTo(w*.09,-h/2);ctx.lineTo(w*.09,h/2);ctx.stroke();
  const bw=Math.min(w,h)*.3;ctx.fillStyle=rib;for(const m of[-1,1]){const b=new Path2D();b.moveTo(0,-h/2);b.bezierCurveTo(m*bw*1.3,-h/2-bw*1.1,m*bw*1.6,-h/2+bw*.1,0,-h/2);ctx.fill(b);ctx.lineWidth=lw*.7;ctx.stroke(b)}
  ctx.beginPath();ctx.arc(0,-h/2,bw*.22,0,6.283);ctx.fill();ctx.stroke();ctx.restore()}
const INK='#3b2414';
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function snowCap(ctx,x,y,w,h){ctx.fillStyle='#f6f9ff';ctx.beginPath();ctx.moveTo(x,y+h*.6);for(let i=0;i<=6;i++){const xx=x+w*i/6;ctx.quadraticCurveTo(xx-w/12,y-h*.4*(i%2?1:.6),xx,y+h*.2)}ctx.lineTo(x+w,y+h*.9);ctx.closePath();ctx.fill()}
const holdKey=k=>k===' '||k==='Enter'||k==='ArrowUp';

/* ---- scenery kit: clean storybook vector worlds (the Thin Ice Express look) ---- */
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const mixC=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(',')})`};
function skyG(ctx,w,y0,y1,cols){const g=ctx.createLinearGradient(0,y0,0,y1);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,y0,w,y1-y0)}
function stars(ctx,w,hy,t,a=1,seed=42){if(a<=0)return;const r=seeded(seed);for(let i=0;i<110;i++){const x=r()*w,y=r()*hy,tw=.5+.5*Math.sin(t*2+i);ctx.fillStyle=`rgba(255,250,230,${a*(.2+tw*.55*r())})`;const s=r()<.12?2:1.2;ctx.fillRect(x,y,s,s)}}
function moon(ctx,x,y,r,a=1){if(a<=0)return;ctx.save();ctx.globalAlpha=a;const g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,'rgba(255,248,220,.35)');g.addColorStop(1,'rgba(255,248,220,0)');ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.fillStyle='rgba(220,210,180,.35)';[[-.3,-.2,.22],[.25,.15,.16],[-.05,.38,.12]].forEach(([a,b,c])=>{ctx.beginPath();ctx.arc(x+a*r,y+b*r,c*r,0,6.283);ctx.fill()});ctx.restore()}
function range(ctx,w,base,amp,seed,col,snow,off=0,n=7){const step=w/(n-1),k0=Math.floor(off/step),fr=off/step-k0;const H=(i,salt)=>{const r=seeded(((seed*131+i*7919+salt*31)%2147483646+2147483646)%2147483646+1);r();return r()};
  const P=[];for(let i=-1;i<=n+1;i++){const X=(i-fr)*step,j=i+k0;P.push([X,base-amp*(.45+.55*H(j,1)),1]);P.push([X+step*(.4+.2*H(j,2)),base-amp*(.1+.25*H(j,3)),0])}
  const g=ctx.createLinearGradient(0,base-amp,0,base+amp*.3);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(P[0][0],base+amp*3);P.forEach(([X,Y])=>ctx.lineTo(X,Y));ctx.lineTo(P[P.length-1][0],base+amp*3);ctx.closePath();ctx.fill();
  if(snow){ctx.fillStyle=snow;P.forEach(([X,Y,pk],i)=>{if(!pk||!P[i-1]||!P[i+1])return;const L=P[i-1],Rr=P[i+1],k=.32;const lx=lerp(X,L[0],k),ly=lerp(Y,L[1],k),rx=lerp(X,Rr[0],k),ry=lerp(Y,Rr[1],k);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(rx,ry);ctx.lineTo(lerp(X,rx,.66),lerp(Y,ry,.66)-amp*.03);ctx.lineTo(lerp(X,rx,.35),lerp(Y,ry,.5)+amp*.04);ctx.lineTo(X,lerp(Y,ly,.6));ctx.lineTo(lerp(X,lx,.45),lerp(Y,ly,.55)+amp*.02);ctx.lineTo(lx,ly);ctx.closePath();ctx.fill()})}}
function pineV(ctx,x,y,hh,dark='#1f4a3a',lite='#2f6b52',snow='#eef4fb'){const w=hh*.42;ctx.fillStyle='#4a3424';ctx.fillRect(x-hh*.03,y-hh*.12,hh*.06,hh*.12);
  for(let i=0;i<4;i++){const t0=i/4,yb=y-hh*.1-hh*.9*t0*.78,yt=yb-hh*.36,ww=w*(1-t0*.62);const g=ctx.createLinearGradient(x-ww,0,x+ww,0);g.addColorStop(0,dark);g.addColorStop(.55,lite);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,yt);ctx.lineTo(x+ww,yb);ctx.quadraticCurveTo(x,yb+hh*.05,x-ww,yb);ctx.closePath();ctx.fill();
   ctx.fillStyle=snow;ctx.beginPath();ctx.moveTo(x,yt);ctx.lineTo(x+ww*.55,yt+(yb-yt)*.55);ctx.quadraticCurveTo(x+ww*.2,yt+(yb-yt)*.45,x,yt+(yb-yt)*.6);ctx.quadraticCurveTo(x-ww*.2,yt+(yb-yt)*.45,x-ww*.55,yt+(yb-yt)*.55);ctx.closePath();ctx.fill()}}
function snowfall(ctx,w,h,t,n=60,wind=0,a=.8){for(let i=0;i<n;i++){const sp=.5+(i%5)*.25,x=((i*97.3+t*(14+wind*60)*sp)%w+w)%w,y=((i*53.7+t*30*sp)%h+h)%h;ctx.fillStyle=`rgba(255,255,255,${a*(.4+.15*(i%4))})`;ctx.beginPath();ctx.arc(x,y,.8+(i%3)*.7,0,6.283);ctx.fill()}}
function heartsHUD(ctx,x,y,s,lives,max=3){for(let i=0;i<max;i++){const X=x+i*s*1.3,on=i<lives;ctx.fillStyle=on?'#e8404a':'rgba(255,255,255,.25)';ctx.beginPath();ctx.moveTo(X,y+s*.45);ctx.bezierCurveTo(X-s*.75,y-s*.05,X-s*.35,y-s*.55,X,y-s*.18);ctx.bezierCurveTo(X+s*.35,y-s*.55,X+s*.75,y-s*.05,X,y+s*.45);ctx.fill()}}
function bubble(ctx,x,y,t,fs,a=1){if(a<=0||!t)return;ctx.save();ctx.globalAlpha=a;ctx.font=`600 ${fs}px Fredoka, "Trebuchet MS", sans-serif`;const tw=ctx.measureText(t).width,pw=tw+fs*1.1,ph=fs*1.7;ctx.fillStyle='rgba(255,252,242,.96)';ctx.beginPath();ctx.roundRect(x-pw/2,y-ph,pw,ph,ph/2);ctx.fill();ctx.beginPath();ctx.moveTo(x-fs*.3,y-1);ctx.lineTo(x,y+fs*.5);ctx.lineTo(x+fs*.3,y-1);ctx.fill();ctx.fillStyle='#3b2414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y-ph/2);ctx.restore()}
const noiseS=(dur,v,type,freq)=>{try{const a=typeof audio==='function'&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++){const k=1-i/n;d[i]=(R()*2-1)*k*k}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}};
function deerSide(ctx,x,y,s,t,face=1,brace=0){ctx.save();ctx.translate(x,y);ctx.scale(face,1);const body='#9a6334',dk='#6e4422',lt='#e9d3ae';const b=Math.sin(t*2)*s*.01;
  ctx.fillStyle='rgba(40,50,90,.18)';ctx.beginPath();ctx.ellipse(0,0,s*.55,s*.06,0,0,6.283);ctx.fill();
  ctx.strokeStyle=dk;ctx.lineCap='round';ctx.lineWidth=s*.07;[[-.32,.1],[-.2,-.1],[.22,.12],[.34,-.08]].forEach(([lx,ph],i)=>{const a=brace?(i<2?.25:-.25)*brace:Math.sin(t*1.5+ph)*.05;ctx.beginPath();ctx.moveTo(lx*s,-s*.42);ctx.lineTo(lx*s+Math.sin(a)*s*.42,-s*.02);ctx.stroke()});
  const g=ctx.createLinearGradient(0,-s*.75,0,-s*.35);g.addColorStop(0,'#b07642');g.addColorStop(1,body);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-s*.52+b,s*.42,s*.18,0,0,6.283);ctx.fill();
  ctx.fillStyle=lt;ctx.beginPath();ctx.ellipse(-s*.38,-s*.5+b,s*.07,s*.06,0,0,6.283);ctx.fill();
  ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(s*.25,-s*.62+b);ctx.quadraticCurveTo(s*.42,-s*.9,s*.5,-s*.95);ctx.lineTo(s*.6,-s*.86);ctx.quadraticCurveTo(s*.45,-s*.6,s*.38,-s*.45);ctx.closePath();ctx.fill();
  ctx.save();ctx.translate(s*.55,-s*.92+b);ctx.rotate(.2+Math.sin(t*.7)*.06);ctx.fillStyle='#a86c3a';ctx.beginPath();ctx.ellipse(s*.06,0,s*.13,s*.08,.3,0,6.283);ctx.fill();ctx.fillStyle='#3a2416';ctx.beginPath();ctx.arc(s*.18,s*.03,s*.03,0,6.283);ctx.fill();ctx.fillStyle='#2a1608';ctx.beginPath();ctx.arc(s*.04,-s*.025,s*.018,0,6.283);ctx.fill();
   ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(-s*.06,-s*.06,s*.07,s*.03,-.6+Math.sin(t*3)*.15,0,6.283);ctx.fill();
   ctx.strokeStyle='#7a4f2a';ctx.lineWidth=s*.03;ctx.beginPath();ctx.moveTo(-s*.02,-s*.06);ctx.quadraticCurveTo(-s*.06,-s*.22,-s*.16,-s*.3);ctx.moveTo(-s*.05,-s*.16);ctx.lineTo(s*.03,-s*.24);ctx.moveTo(-s*.1,-s*.24);ctx.lineTo(-s*.2,-s*.22);ctx.stroke();ctx.restore();
  ctx.fillStyle='#c62f3a';ctx.fillRect(-s*.05,-s*.7+b,s*.1,s*.36);ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(0,-s*.42+b,s*.03,0,6.283);ctx.fill();
  ctx.restore()}

/* Door 17's bare tree, redrawn in the paintings' ink-and-watercolour style (replaces the flat one from games_a.js) */
(function(){let cache=null;
 function paint(H,W){const d=Math.min(2,devicePixelRatio||1),cw=W*1.2,ch=H*1.05;const c=document.createElement('canvas');c.width=Math.ceil(cw*d);c.height=Math.ceil(ch*d);const x=c.getContext('2d');x.scale(d,d);
  const cx=cw/2,top=H*.02,ink='rgba(30,30,38,.9)',lw=Math.max(1.2,W*.006);let seed=7;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  x.lineJoin='round';x.lineCap='round';
  // trunk and the snow at its foot
  const tg=x.createLinearGradient(cx-W*.05,0,cx+W*.05,0);tg.addColorStop(0,'#3e2a1c');tg.addColorStop(.5,'#6e4c32');tg.addColorStop(1,'#33231a');x.fillStyle=tg;x.beginPath();x.moveTo(cx-W*.045,top+H*.8);x.lineTo(cx-W*.055,top+H*.97);x.lineTo(cx+W*.055,top+H*.97);x.lineTo(cx+W*.045,top+H*.8);x.closePath();x.fill();x.strokeStyle=ink;x.lineWidth=lw;x.stroke();
  const sb=x.createLinearGradient(0,top+H*.93,0,top+H*1.02);sb.addColorStop(0,'#f7f9fd');sb.addColorStop(1,'#cbd7ec');x.fillStyle=sb;x.beginPath();x.ellipse(cx,top+H*.975,W*.3,H*.03,0,0,6.283);x.fill();x.strokeStyle='rgba(30,30,38,.6)';x.stroke();
  const TI=7;for(let i=TI-1;i>=0;i--){const t0=.03+i*.115,t1=t0+.19,y0=top+H*t0,y1=top+H*Math.min(.88,t1);const hw=W*(.07+(Math.min(.86,t1)-.08)/.78*.45);
   const sk=new Path2D();const n=Math.max(4,Math.round(hw/(W*.06)));sk.moveTo(cx,y0);sk.bezierCurveTo(cx+hw*.25,y0+(y1-y0)*.35,cx+hw*.7,y1-(y1-y0)*.25,cx+hw,y1);
   for(let k=0;k<n;k++){const xa=cx+hw-(2*hw)*(k/n),xb=cx+hw-(2*hw)*((k+1)/n);sk.quadraticCurveTo((xa+xb)/2,y1+(y1-y0)*.16,xb,y1-(k<n-1?(y1-y0)*.03:0))}
   sk.bezierCurveTo(cx-hw*.7,y1-(y1-y0)*.25,cx-hw*.25,y0+(y1-y0)*.35,cx,y0);sk.closePath();
   const g=x.createLinearGradient(cx-hw,0,cx+hw,0);g.addColorStop(0,'#1c3a30');g.addColorStop(.42,'#2f5c47');g.addColorStop(.6,'#3b6c54');g.addColorStop(1,'#1a3329');x.fillStyle=g;x.fill(sk);
   x.save();x.clip(sk);x.fillStyle='rgba(10,24,20,.35)';x.fillRect(cx-hw,y1-(y1-y0)*.25,hw*2,(y1-y0)*.6);
   for(let k=0;k<hw*1.4;k++){const px=cx+(rn()*2-1)*hw,py=y0+rn()*(y1-y0)*1.1,L=W*(.012+rn()*.018),a=Math.PI/2+(px-cx)/hw*.9+(rn()-.5)*.6;x.strokeStyle=rn()<.5?'rgba(80,130,100,.55)':'rgba(12,30,24,.5)';x.lineWidth=Math.max(1,W*.004);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*L,py+Math.sin(a)*L);x.stroke()}x.restore();
   x.strokeStyle=ink;x.lineWidth=lw;x.stroke(sk);
   // snow resting on the tier's upper slopes
   for(const m of[-1,1]){const sn=new Path2D();const ex=cx+m*hw*.82,ey=y1-(y1-y0)*.12;sn.moveTo(cx,y0-H*.006);sn.bezierCurveTo(cx+m*hw*.28,y0+(y1-y0)*.3,cx+m*hw*.6,ey-(y1-y0)*.28,ex,ey);
    const steps=5;for(let k=0;k<steps;k++){const ta=1-k/steps,tb=1-(k+1)/steps;const xa=cx+m*hw*.82*ta,xb=cx+m*hw*.82*tb;const ya=lerp(y0,ey,ta),yb=lerp(y0,ey,tb);sn.quadraticCurveTo((xa+xb)/2,(ya+yb)/2+(y1-y0)*(.3+.1*rn()),xb,yb+(y1-y0)*.12)}sn.closePath();
    x.fillStyle='#f6f9fe';x.fill(sn);x.save();x.clip(sn);x.fillStyle='rgba(150,172,214,.55)';x.beginPath();x.moveTo(cx,y0+(y1-y0)*.25);x.lineTo(ex,ey+(y1-y0)*.12);x.lineTo(ex,ey+H);x.lineTo(cx,y0+H);x.closePath();x.fill();x.restore();x.strokeStyle='rgba(30,30,38,.75)';x.lineWidth=lw*.8;x.stroke(sn)}}
  // a little tuft of snow on the very top
  x.fillStyle='#f6f9fe';x.beginPath();x.ellipse(cx,top+H*.035,W*.025,H*.012,0,0,6.283);x.fill();x.strokeStyle='rgba(30,30,38,.7)';x.stroke();
  return{c,H,W,ox:cw/2,oy:H*.02}}
 GKIT.drawTreeBare=(ctx,cx,top,H,W)=>{if(!cache||cache.H!==H||cache.W!==W)cache=paint(H,W);ctx.drawImage(cache.c,cx-cache.ox,top-cache.oy,W*1.2,H*1.05)};
})();

/* ===================== Door 18: Runaway Ticket ===================== */
function drawTicket(ctx,x,y,w,h,rot,flap,a=1){ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(rot);ctx.transform(1,flap*.25,0,1,0,0);
  ctx.shadowColor='rgba(255,210,90,.75)';ctx.shadowBlur=w*.35;
  const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#ffe9a3');g.addColorStop(.5,'#f2c14e');g.addColorStop(1,'#c98d1c');ctx.fillStyle=g;
  ctx.beginPath();const n=h*.18;ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,-h/2);ctx.lineTo(w/2,-n);ctx.arc(w/2,0,n,-Math.PI/2,Math.PI/2,true);ctx.lineTo(w/2,h/2);ctx.lineTo(-w/2,h/2);ctx.lineTo(-w/2,n);ctx.arc(-w/2,0,n,Math.PI/2,-Math.PI/2,true);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle='#8a5a0c';ctx.lineWidth=Math.max(1,w*.025);ctx.stroke();
  ctx.setLineDash([w*.03,w*.03]);ctx.beginPath();ctx.rect(-w*.42,-h*.36,w*.84,h*.72);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#7a3b12';ctx.font=`700 ${h*.25}px "IM Fell English SC", Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ADMIT ONE',0,h*.03);ctx.restore()}
function pineTop(ctx,cx,tipY,baseY,hw){ // the top of a snowy pine poking up from below
  const tiers=Math.max(3,Math.round((baseY-tipY)/(hw*.9)));for(let i=tiers-1;i>=0;i--){const y0=tipY+(baseY-tipY)*i/tiers*.92,y1=tipY+(baseY-tipY)*(i+1)/tiers,w=hw*(.35+.65*(i+1)/tiers);
    const g=ctx.createLinearGradient(cx-w,0,cx+w,0);g.addColorStop(0,'#1d4a31');g.addColorStop(.6,'#2d6b45');g.addColorStop(1,'#1a3f2a');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx,y0);ctx.quadraticCurveTo(cx+w*.5,y1-(y1-y0)*.3,cx+w,y1);ctx.quadraticCurveTo(cx,y1-(y1-y0)*.15,cx-w,y1);ctx.quadraticCurveTo(cx-w*.5,y1-(y1-y0)*.3,cx,y0);ctx.fill();
    ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(cx,y0+1);ctx.quadraticCurveTo(cx+w*.35,y0+(y1-y0)*.45,cx+w*.8,y1-(y1-y0)*.12);ctx.quadraticCurveTo(cx+w*.3,y0+(y1-y0)*.4,cx,y0+(y1-y0)*.3);ctx.quadraticCurveTo(cx-w*.3,y0+(y1-y0)*.4,cx-w*.8,y1-(y1-y0)*.12);ctx.quadraticCurveTo(cx-w*.35,y0+(y1-y0)*.45,cx,y0+1);ctx.fill()}}
function owl(ctx,x,y,s,blink){ctx.save();ctx.translate(x,y);ctx.fillStyle='#8a6a48';ctx.beginPath();ctx.ellipse(0,0,s*.55,s*.7,0,0,6.283);ctx.fill();ctx.fillStyle='#c9ab82';ctx.beginPath();ctx.ellipse(0,s*.15,s*.35,s*.45,0,0,6.283);ctx.fill();
  ctx.fillStyle='#8a6a48';ctx.beginPath();ctx.moveTo(-s*.45,-s*.45);ctx.lineTo(-s*.35,-s*.85);ctx.lineTo(-s*.15,-s*.55);ctx.moveTo(s*.45,-s*.45);ctx.lineTo(s*.35,-s*.85);ctx.lineTo(s*.15,-s*.55);ctx.fill();
  for(const sg of[-1,1]){ctx.fillStyle='#f4ead8';ctx.beginPath();ctx.arc(sg*s*.22,-s*.3,s*.2,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';if(blink){ctx.fillRect(sg*s*.22-s*.14,-s*.31,s*.28,s*.05)}else{ctx.beginPath();ctx.arc(sg*s*.22,-s*.3,s*.09,0,6.283);ctx.fill()}}
  ctx.fillStyle='#e0a32a';ctx.beginPath();ctx.moveTo(-s*.07,-s*.18);ctx.lineTo(s*.07,-s*.18);ctx.lineTo(0,-s*.05);ctx.fill();ctx.restore()}
function fox(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#d9692a';const b=Math.sin(t*14)*s*.08;
  ctx.beginPath();ctx.ellipse(0,-s*.45+b,s*.6,s*.26,0,0,6.283);ctx.fill();ctx.beginPath();ctx.ellipse(-s*.75,-s*.55+b,s*.5,s*.16,-.4,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-s*1.15,-s*.75+b,s*.14,s*.1,-.4,0,6.283);ctx.fill();
  ctx.fillStyle='#d9692a';ctx.beginPath();ctx.moveTo(s*.45,-s*.6+b);ctx.lineTo(s*.95,-s*.55+b);ctx.lineTo(s*.55,-s*.3+b);ctx.fill();ctx.beginPath();ctx.moveTo(s*.55,-s*.62+b);ctx.lineTo(s*.62,-s*.9+b);ctx.lineTo(s*.72,-s*.6+b);ctx.fill();
  ctx.strokeStyle='#3b2414';ctx.lineWidth=s*.1;ctx.lineCap='round';for(let i=0;i<4;i++){const a=Math.sin(t*14+i*1.6)*s*.18;ctx.beginPath();ctx.moveTo((i<2?.35:-.35)*s+(i%2)*s*.1,-s*.3+b);ctx.lineTo((i<2?.35:-.35)*s+(i%2)*s*.1+a,0);ctx.stroke()}ctx.restore()}
function trainCar(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#2a1d14';for(const wx of[-1.6,1.6]){ctx.beginPath();ctx.arc(wx*s,0,s*.45,0,6.283);ctx.fill()}
  const g=ctx.createLinearGradient(0,-s*2.6,0,-s*.2);g.addColorStop(0,'#2f6b47');g.addColorStop(1,'#1d4a31');ctx.fillStyle=g;rr(ctx,-s*2.6,-s*2.6,s*5.2,s*2.3,s*.25);ctx.fill();
  ctx.fillStyle='#7a2a2a';rr(ctx,-s*2.8,-s*3,s*5.6,s*.5,s*.2);ctx.fill();snowCap(ctx,-s*2.8,-s*3.2,s*5.6,s*.4);
  ctx.fillStyle='#d9a441';ctx.fillRect(-s*2.6,-s*.65,s*5.2,s*.14);
  for(const wx of[-1.5,0,1.5]){const gl=ctx.createRadialGradient(wx*s,-s*1.6,0,wx*s,-s*1.6,s*1.4);gl.addColorStop(0,'rgba(255,214,120,.55)');gl.addColorStop(1,'rgba(255,214,120,0)');ctx.fillStyle=gl;ctx.fillRect(wx*s-s*1.4,-s*3,s*2.8,s*2.8);
    ctx.fillStyle='#ffd77a';rr(ctx,wx*s-s*.5,-s*2.2,s*1,s*1.1,s*.15);ctx.fill();ctx.strokeStyle='#5a3a1c';ctx.lineWidth=s*.08;ctx.stroke()}ctx.restore()}
function bough(ctx,x,y,len,dir,s){ // a snowy pine bough in the painting's ink-and-watercolour style
  ctx.save();ctx.translate(x,y);ctx.rotate(dir);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#3a2a20';ctx.lineWidth=s*1.2;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,s*.6,len,0);ctx.stroke();
  for(let i=s*.5;i<len;i+=s*1.25){const k=1-i/len,l=s*(3.4*k+1.3);for(const sg of[-1,1]){const p=new Path2D();p.moveTo(i,0);p.quadraticCurveTo(i+l*.25,sg*l*.75,i+l*.95,sg*l*.85);p.quadraticCurveTo(i+l*.55,sg*l*.35,i+l*.2,sg*l*.05);p.closePath();
    const g=ctx.createLinearGradient(i,0,i+l,sg*l);g.addColorStop(0,'#1f3f33');g.addColorStop(1,(i/s)%2.5<1.25?'#3d6e55':'#2f5a46');ctx.fillStyle=g;ctx.fill(p);ctx.strokeStyle='rgba(28,30,40,.85)';ctx.lineWidth=Math.max(.8,s*.16);ctx.stroke(p)}}
  for(let i=s*.8;i<len;i+=s*2){const k=1-i/len,rx=s*(1.6*k+.9),ry=s*(.75*k+.45),cx=i+s*.5,cy=-s*(1.5*k+.5);const p=new Path2D();p.moveTo(cx-rx,cy+ry*.4);p.quadraticCurveTo(cx-rx*.7,cy-ry,cx,cy-ry);p.quadraticCurveTo(cx+rx*.8,cy-ry*1.05,cx+rx,cy+ry*.3);p.quadraticCurveTo(cx,cy+ry*.9,cx-rx,cy+ry*.4);
   ctx.fillStyle='#f5f8fd';ctx.fill(p);ctx.save();ctx.clip(p);ctx.fillStyle='rgba(150,172,214,.55)';ctx.beginPath();ctx.ellipse(cx,cy+ry*.7,rx,ry*.6,0,0,6.283);ctx.fill();ctx.restore();ctx.strokeStyle='rgba(28,30,40,.8)';ctx.lineWidth=Math.max(.8,s*.14);ctx.stroke(p)}
  ctx.restore()}
function hangTree(ctx,sx,len,H){ // a big pine trunk coming down from above, with snowy boughs sticking out at the bottom
  const tw=H*3.4;ctx.save();ctx.lineJoin='round';const g=ctx.createLinearGradient(sx-tw/2,0,sx+tw/2,0);g.addColorStop(0,'#4a3424');g.addColorStop(.45,'#7a5a40');g.addColorStop(1,'#3a281c');ctx.fillStyle=g;
  const p=new Path2D();p.moveTo(sx-tw/2,-H*2);p.lineTo(sx-tw*.45,len+H*2.2);p.quadraticCurveTo(sx,len+H*3.4,sx+tw*.45,len+H*2.2);p.lineTo(sx+tw/2,-H*2);p.closePath();ctx.fill(p);
  ctx.strokeStyle='rgba(30,22,16,.55)';ctx.lineWidth=Math.max(1,H*.25);for(let y=H*2;y<len;y+=H*3.1){ctx.beginPath();ctx.moveTo(sx-tw*.3,y);ctx.quadraticCurveTo(sx,y+H*.8,sx+tw*.2,y+H*.2);ctx.stroke()}
  ctx.strokeStyle='rgba(28,30,40,.9)';ctx.lineWidth=Math.max(1.2,H*.3);ctx.stroke(p);ctx.restore();
  for(const [yy,L,sc] of[[len-H*7,H*11,H*1.5],[len,H*15,H*2]]){if(yy<H)continue;for(const m of[-1,1]){ctx.save();ctx.translate(sx+m*tw*.3,yy);ctx.scale(m,1);bough(ctx,0,0,L,.38,sc);ctx.restore()}}}
// painted sprites cut from the village paintings
const SPR={trees:'train-trees.png',train:'train-parts.png',owlB:'owl/o_body.png',owlH:'owl/o_head.png',owlF:'owl/o_face.png',fh:'fox/p_head.png',ft:'fox/p_torso.png',ftl:'fox/p_tail.png',ff1:'fox/p_flf.png',ff2:'fox/p_fln.png',fh1:'fox/p_hlf.png',fh2:'fox/p_hln.png',deerH:'anim/deer/d_head.png'};
const spr=(api,k)=>api.pic(SPR[k]);const sOK=i=>i&&i.complete&&i.naturalWidth;
function paintedPine(api,ctx,cx,tip,bottom,which){const im=spr(api,'trees');const src=which?[253,2,272,302,104]:[3,2,242,302,137];const sc=(bottom-tip)/src[3];
  if(!sOK(im)){pineTop(ctx,cx,tip,bottom,src[2]*sc*.45);return src[2]*sc*.42}
  ctx.drawImage(im,src[0],src[1],src[2],src[3],cx-src[4]*sc,tip,src[2]*sc,src[3]*sc);return src[2]*sc*.4}
function paintedOwl(api,ctx,x,y,s,blink){const b=spr(api,'owlB'),hd=spr(api,'owlH'),f=spr(api,'owlF');if(!sOK(b)||!sOK(hd)){owl(ctx,x,y,s,blink);return}
  const k=s/110;ctx.save();ctx.translate(x-105*k,y-194*k);ctx.scale(k,k);ctx.drawImage(b,44,85);ctx.drawImage(hd,65,43);if(sOK(f)&&!blink)ctx.drawImage(f,80,52);ctx.restore()}
function paintedFox(api,ctx,x,y,s,t){const P={tail:Math.sin(t*14)*.18,flf:Math.sin(t*14)*.5,fln:-Math.sin(t*14)*.5,hlf:-Math.sin(t*14)*.5,hln:Math.sin(t*14)*.5};
  const I={head:spr(api,'fh'),torso:spr(api,'ft'),tail:spr(api,'ftl'),flf:spr(api,'ff1'),fln:spr(api,'ff2'),hlf:spr(api,'fh1'),hln:spr(api,'fh2')};if(!Object.values(I).every(sOK)){fox(ctx,x,y,s,t);return}
  const off={head:[36,18],torso:[53,59],tail:[197,103],flf:[71,117],fln:[102,117],hlf:[153,117],hln:[195,117]},piv={flf:[90,140],fln:[116,140],hlf:[178,140],hln:[214,132],tail:[214,118]};
  const k=s/60,bob=Math.abs(Math.sin(t*14))*6;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-150,-215-bob);
  const part=n=>{const p=piv[n];if(p){ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(P[n]||0);ctx.translate(-p[0],-p[1]);ctx.drawImage(I[n],off[n][0],off[n][1]);ctx.restore()}else ctx.drawImage(I[n],off[n][0],off[n][1])};
  ['tail','hlf','flf','hln','fln','torso','head'].forEach(part);ctx.restore()}
function paintedTrain(api,ctx,x,y,s){ // engine + coal tender, sitting on the track at (x,y); returns the cab window point
  const im=spr(api,'train');const k=s/196;if(!sOK(im)){trainCar(ctx,x,y,s/6,0);return[x,y-s*.6]}
  ctx.drawImage(im,22,289,190,124,x-190*k-340*k*.02,y-118*k,190*k,124*k);ctx.drawImage(im,198,38,340,196,x,y-196*k,340*k,196*k);
  return[x+49*k,y-196*k+50*k]}
/* ---- Door 18 world: a moonlit pine forest of its own (clean vector, no paintings) ---- */
function tallPine(ctx,x,base,tip,hw,col=['#17503a','#3d8f5e']){const hh=base-tip;if(hh<4)return;const n=clamp(Math.round(hh/(hw*1.05)),3,9);
  ctx.fillStyle='#3e2a1c';ctx.fillRect(x-hw*.09,base-hh*.1,hw*.18,hh*.1+4);
  for(let i=n-1;i>=0;i--){const yt=tip+hh*.9*i/n-(i?hh*.05:0),yb=tip+hh*.9*(i+1)/n+hh*.02,ww=hw*(.3+.7*(i+1)/n),d=yb-yt;
    const g=ctx.createLinearGradient(x-ww,0,x+ww,0);g.addColorStop(0,col[0]);g.addColorStop(.62,col[1]);g.addColorStop(1,col[0]);ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(x,yt);ctx.quadraticCurveTo(x+ww*.42,yt+d*.55,x+ww,yb);for(let j=1;j<=4;j++)ctx.quadraticCurveTo(x+ww-2*ww*(j-.5)/4,yb-d*.14,x+ww-2*ww*j/4,yb);ctx.quadraticCurveTo(x-ww*.42,yt+d*.55,x,yt);ctx.fill();
    ctx.fillStyle='rgba(0,10,30,.22)';ctx.beginPath();ctx.moveTo(x-ww,yb);for(let j=1;j<=4;j++)ctx.quadraticCurveTo(x-ww+2*ww*(j-.5)/4,yb-d*.14,x-ww+2*ww*j/4,yb);ctx.lineTo(x+ww*.8,yb-d*.1);ctx.lineTo(x-ww*.8,yb-d*.1);ctx.fill();
    const sg=ctx.createLinearGradient(0,yt,0,yt+d*.6);sg.addColorStop(0,'#ffffff');sg.addColorStop(1,'#cfdcf2');ctx.fillStyle=sg;
    ctx.beginPath();ctx.moveTo(x,yt);ctx.quadraticCurveTo(x+ww*.16,yt+d*.16,x+ww*.36,yt+d*.34);ctx.quadraticCurveTo(x+ww*.2,yt+d*.26,x+ww*.08,yt+d*.3);ctx.quadraticCurveTo(x,yt+d*.36,x-ww*.08,yt+d*.3);ctx.quadraticCurveTo(x-ww*.2,yt+d*.26,x-ww*.36,yt+d*.34);ctx.quadraticCurveTo(x-ww*.16,yt+d*.16,x,yt);ctx.fill()}}
function snowCloud(ctx,x,bot,cw,t,seed,near){ // a sleepy snow cloud hanging down from the sky, its lowest edge at `bot`
  const top=-cw*2;ctx.save();const g=ctx.createLinearGradient(0,Math.max(top,bot-cw*8),0,bot);g.addColorStop(0,'#26335e');g.addColorStop(1,'#7384bb');ctx.fillStyle=g;ctx.beginPath();
  if(bot-cw*.7>top)ctx.rect(x-cw*.82,top,cw*1.64,bot-cw*.7-top);const r=seeded(seed);
  for(let y=bot-cw*1.1;y>top;y-=cw*.75){const j=(r()-.5)*cw*.35;for(const s of[-1,1]){const cx=x+s*cw*.62+j,rad=cw*(.42+r()*.12);ctx.moveTo(cx+rad,y);ctx.arc(cx,y,rad,0,6.283)}}
  const P=[[-.66,-.78,.44],[0,-.6,.6],[.66,-.75,.46]];P.forEach(([dx,dy,rd])=>{ctx.moveTo(x+dx*cw+rd*cw,bot+dy*cw);ctx.arc(x+dx*cw,bot+dy*cw,rd*cw,0,6.283)});ctx.fill();
  ctx.fillStyle='rgba(200,214,248,.35)';P.forEach(([dx,dy,rd])=>{ctx.beginPath();ctx.arc(x+dx*cw-rd*cw*.25,bot+dy*cw-rd*cw*.3,rd*cw*.5,0,6.283);ctx.fill()});
  // face: asleep, or a big round "o" when the ticket brushes past
  const fy=bot-cw*.62,ink='#1d2547';ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1.5,cw*.06);ctx.lineCap='round';
  for(const s of[-1,1]){ctx.beginPath();if(near){ctx.arc(x+s*cw*.24,fy-cw*.05,cw*.07,0,6.283);ctx.fillStyle=ink;ctx.fill()}else{ctx.arc(x+s*cw*.24,fy-cw*.08,cw*.1,.2,Math.PI-.2);ctx.stroke()}}
  ctx.fillStyle='rgba(255,140,160,.35)';for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(x+s*cw*.38,fy+cw*.08,cw*.09,cw*.05,0,0,6.283);ctx.fill()}
  ctx.fillStyle=ink;ctx.beginPath();if(near)ctx.ellipse(x,fy+cw*.18,cw*.08,cw*.1,0,0,6.283);else ctx.ellipse(x,fy+cw*.16,cw*.05+Math.sin(t*2)*cw*.015,cw*.03,0,0,6.283);ctx.fill();
  if(!near){ctx.fillStyle='rgba(235,240,255,.8)';ctx.font=`600 ${cw*.32}px Fredoka, sans-serif`;ctx.textAlign='center';const zt=(t*.7+seed%7*.1)%1;ctx.globalAlpha=1-zt;ctx.fillText('z',x+cw*.75+zt*cw*.4,fy-cw*.4-zt*cw*.7);ctx.globalAlpha=1}
  ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<6;i++){const k=((t*.6+i/6+seed%5*.13)%1);ctx.beginPath();ctx.arc(x+(i-2.5)*cw*.3+Math.sin(t*2+i)*cw*.06,bot+k*cw*2.2,cw*.045*(1-k*.5),0,6.283);ctx.fill()}
  ctx.restore()}
function kidFace(ctx,x,y,s,t,happy){ctx.save();ctx.translate(x,y);ctx.fillStyle='#f3c9a4';ctx.beginPath();ctx.arc(0,0,s,0,6.283);ctx.fill();
  ctx.fillStyle='#5a3620';ctx.beginPath();ctx.arc(0,-s*.12,s*1.02,Math.PI*1.05,Math.PI*1.95);ctx.fill();ctx.fillStyle='#c0303c';ctx.beginPath();ctx.arc(0,-s*.35,s*.95,Math.PI*1.1,Math.PI*1.9);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-s*1.28,s*.22,0,6.283);ctx.fill();
  ctx.fillStyle='#2a1d14';for(const sg of[-1,1]){ctx.beginPath();ctx.arc(sg*s*.35,s*.05,s*.11,0,6.283);ctx.fill()}ctx.fillStyle='rgba(240,120,120,.45)';for(const sg of[-1,1]){ctx.beginPath();ctx.arc(sg*s*.58,s*.32,s*.15,0,6.283);ctx.fill()}
  ctx.strokeStyle='#2a1d14';ctx.lineWidth=s*.1;ctx.lineCap='round';ctx.beginPath();if(happy)ctx.arc(0,s*.3,s*.28,.15,Math.PI-.15);else{ctx.ellipse(0,s*.45,s*.12,s*.16,0,0,6.283)}ctx.stroke();ctx.restore()}
function coachV(ctx,x,y,s,t,kid){ // a coach starting at x, wheels on the rail at y; s is its height. Returns the first window's centre.
  const L=s*2.3,b=y-s*.22;ctx.save();ctx.fillStyle='#1e1a26';for(const wx of[.18,.32,.68,.82]){ctx.beginPath();ctx.arc(x+L*wx,y-s*.1,s*.11,0,6.283);ctx.fill()}
  ctx.fillStyle='#2a2430';ctx.fillRect(x+L*.06,b-s*.04,L*.88,s*.1);
  const g=ctx.createLinearGradient(0,b-s*.78,0,b);g.addColorStop(0,'#a4303b');g.addColorStop(1,'#6a1621');ctx.fillStyle=g;rr(ctx,x,b-s*.78,L,s*.78,s*.06);ctx.fill();
  ctx.fillStyle='#e0b25a';ctx.fillRect(x,b-s*.2,L,s*.035);ctx.fillRect(x,b-s*.7,L,s*.02);
  ctx.fillStyle='#2b2236';rr(ctx,x-s*.05,b-s*.92,L+s*.1,s*.16,s*.08);ctx.fill();ctx.fillStyle='#f4f8ff';rr(ctx,x-s*.03,b-s*.98,L+s*.06,s*.09,s*.05);ctx.fill();
  const wins=[.2,.45,.7];let first=null;wins.forEach((wx,i)=>{const cx=x+L*wx,cy=b-s*.45;const gl=ctx.createRadialGradient(cx,cy,0,cx,cy,s*.6);gl.addColorStop(0,'rgba(255,214,120,.45)');gl.addColorStop(1,'rgba(255,214,120,0)');ctx.fillStyle=gl;ctx.fillRect(cx-s*.6,cy-s*.6,s*1.2,s*1.2);
    ctx.fillStyle='#ffd987';rr(ctx,cx-s*.17,cy-s*.2,s*.34,s*.36,s*.06);ctx.fill();if(i===0)first=[cx,cy];
    if(i===0&&kid)kidFace(ctx,cx,cy+s*.06,s*.11,t,kid==='happy');else if(i===2){ctx.fillStyle='rgba(90,50,30,.5)';ctx.beginPath();ctx.arc(cx+s*.04,cy+s*.04,s*.08,0,6.283);ctx.fill();ctx.fillRect(cx-s*.06,cy+s*.08,s*.2,s*.1)}
    ctx.strokeStyle='#5a2a18';ctx.lineWidth=s*.025;rr(ctx,cx-s*.17,cy-s*.2,s*.34,s*.36,s*.06);ctx.stroke()});
  ctx.restore();return first}
function engineV(ctx,x,y,s,t){ // locomotive starting at x, facing right
  const b=y-s*.22;ctx.save();ctx.fillStyle='#b8262f';for(const [wx,r] of[[.25,.2],[.55,.2],[.82,.13]]){ctx.beginPath();ctx.arc(x+s*2*wx,y-r*s,r*s,0,6.283);ctx.fill();ctx.fillStyle='#2a1d22';ctx.beginPath();ctx.arc(x+s*2*wx,y-r*s,r*s*.35,0,6.283);ctx.fill();ctx.fillStyle='#b8262f'}
  const g=ctx.createLinearGradient(0,b-s*.6,0,b);g.addColorStop(0,'#2f5a48');g.addColorStop(1,'#16352a');ctx.fillStyle=g;rr(ctx,x+s*.5,b-s*.6,s*1.45,s*.5,s*.22);ctx.fill();
  ctx.fillStyle='#e0b25a';for(const k of[.8,1.2,1.6])ctx.fillRect(x+s*k,b-s*.6,s*.05,s*.5);
  ctx.fillStyle='#1d3d31';rr(ctx,x,b-s*.95,s*.6,s*.86,s*.06);ctx.fill();ctx.fillStyle='#2b2236';rr(ctx,x-s*.06,b-s*1.04,s*.72,s*.12,s*.05);ctx.fill();ctx.fillStyle='#f4f8ff';rr(ctx,x-s*.04,b-s*1.1,s*.68,s*.07,s*.04);ctx.fill();
  ctx.fillStyle='#ffd987';rr(ctx,x+s*.14,b-s*.8,s*.3,s*.3,s*.05);ctx.fill();
  ctx.fillStyle='#16352a';ctx.fillRect(x+s*1.6,b-s*.95,s*.18,s*.38);ctx.fillStyle='#2b2236';ctx.fillRect(x+s*1.55,b-s*1.02,s*.28,s*.1);
  const lg=ctx.createRadialGradient(x+s*2,b-s*.4,0,x+s*2,b-s*.4,s*.9);lg.addColorStop(0,'rgba(255,236,170,.7)');lg.addColorStop(1,'rgba(255,236,170,0)');ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(x+s*1.95,b-s*.4);ctx.lineTo(x+s*3.6,b-s*.9);ctx.lineTo(x+s*3.6,b+s*.1);ctx.fill();ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(x+s*1.97,b-s*.4,s*.07,0,6.283);ctx.fill();
  for(let i=0;i<6;i++){const k=(t*.5+i/6)%1;ctx.fillStyle=`rgba(240,244,255,${.75*(1-k)})`;ctx.beginPath();ctx.arc(x+s*1.69-k*s*1.4,b-s*1.05-k*s*1.3,s*(.1+k*.3),0,6.283);ctx.fill()}
  ctx.restore()}
function forestBack(ctx,w,h,T,camPx,U){ // sky, aurora, mountains and two bands of distant pines, scrolling at different speeds
  skyG(ctx,w,0,h,['#081332','#15295a','#2c4f86','#5d84b4']);stars(ctx,w,h*.6,T,1,18);moon(ctx,w*.82,h*.15,U*.045);
  ctx.save();ctx.globalCompositeOperation='lighter';for(let b=0;b<2;b++){ctx.beginPath();for(let x=0;x<=w+20;x+=20){const y=h*(.2+b*.07)+Math.sin(x*.004+T*.3+b*2)*h*.04+Math.sin(x*.011-T*.2)*h*.015;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}for(let x=w+20;x>=0;x-=20){const y=h*(.2+b*.07)+Math.sin(x*.004+T*.3+b*2)*h*.04+h*(.07+b*.02);ctx.lineTo(x,y)}ctx.closePath();
   const g=ctx.createLinearGradient(0,h*.12,0,h*.4);g.addColorStop(0,'rgba(80,255,190,0)');g.addColorStop(.5,b?'rgba(120,170,255,.16)':'rgba(80,255,190,.18)');g.addColorStop(1,'rgba(80,255,190,0)');ctx.fillStyle=g;ctx.fill()}ctx.restore();
  range(ctx,w,h*.66,h*.26,7,['#3d5f93','#7d9ccb'],'#e4edf9',camPx*.06,6);
  range(ctx,w,h*.72,h*.16,23,['#2c4b7c','#57789f'],'#d3e0f2',camPx*.12,8);
  for(const [f,base,hh,spc,c0,c1,seed] of[[.25,h*.79,h*.15,U*.09,'#2a4672','#38598a',3],[.45,h*.86,h*.22,U*.14,'#1b3256','#27456e',9]]){
    ctx.fillStyle=f<.3?'#9fb4d6':'#bccbe4';ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+30;x+=30)ctx.lineTo(x,base-hh*.06+Math.sin((x+camPx*f)*.006+seed)*hh*.05);ctx.lineTo(w,h);ctx.fill();
    const off=camPx*f,i0=Math.floor(off/spc)-1;for(let i=i0;i<i0+w/spc+3;i++){const r=seeded((i+100000)*7+seed*131);r();const x=i*spc-off+r()*spc*.6,s=hh*(.6+r()*.5);pineV(ctx,x,base+r()*hh*.08,s,c0,c1,f<.3?'#b9c9e2':'#d0dcef')}}
  ctx.fillStyle='#eaf1fb';ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+30;x+=30)ctx.lineTo(x,h*.9+Math.sin((x+camPx*.8)*.005)*h*.012);ctx.lineTo(w,h);ctx.fill()}
function snowBank(ctx,w,h,camPx,U){const g=ctx.createLinearGradient(0,h*.9,0,h);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c4d3ec');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,h);const off=camPx*1.15,spc=U*.22,i0=Math.floor(off/spc)-1;ctx.lineTo(-10,h*.96);
  for(let i=i0;i<i0+w/spc+3;i++){const r=seeded((i+50000)*13);r();const x=i*spc-off;ctx.quadraticCurveTo(x+spc*.5,h*(.925-r()*.03),x+spc,h*.965)}ctx.lineTo(w+10,h);ctx.closePath();ctx.fill()}

GAMES[18]={title:'Runaway Ticket',type:'Flying',icon:'star',startLabel:'Catch the wind!',againLabel:'Fly again',
 how:'The golden train ticket has blown out of the window! Hold the screen (or the OK button) to lift it on the wind, and let go to let it drift down. Dodge the snowy pines and the sleepy snow clouds, grab the gold stars and ride the swirly gusts all the way back to the train. You have three hearts.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();
  let T=0,held=false,y=.42,vy=0,rot=0,dist=0,camX=0,lives=3,stars=0,stun=0,obs=[],nextX=.9,done=false,endT=0,fail=0,boost=0,owlSay=0,owlX=0,lastHit='';const LEN=34;
  api.on(C.c,'pointerdown',e=>{held=true;C.c.setPointerCapture&&C.c.setPointerCapture(e.pointerId);if(T>1.6&&!(window.SFXB&&SFXB.play('4A',.8,.9+Math.random()*.2)))noiseS(.22,.05,'bandpass',900)});api.on(C.c,'pointerup',()=>held=false);api.on(C.c,'pointercancel',()=>held=false);
  api.key((e,down)=>{if(holdKey(e.key)){held=down;return true}});
  function spawn(wx,p){const gc=rnd(.3,.58),gap=lerp(.43,.32,p),r=R();
   if(r<.36)obs.push({k:'bot',x:wx,y:gc+gap/2,owl:R()<.35,seed:(R()*1e6|0)+1});else if(r<.66)obs.push({k:'top',x:wx,y:gc-gap/2,seed:(R()*1e6|0)+1});else{obs.push({k:'top',x:wx,y:gc-gap/2,seed:(R()*1e6|0)+1});obs.push({k:'bot',x:wx+.02,y:gc+gap/2,owl:R()<.25,seed:(R()*1e6|0)+1})}
   if(R()<.7)obs.push({k:'star',x:wx+rnd(.2,.28),y:gc+rnd(-.08,.08)});if(p>.15&&R()<.28)obs.push({k:'gust',x:wx+.26,y:gc})}
  api.loop(dt=>{const w=C.w,h=C.h,U=Math.min(w,h),ws=Math.min(h,w/1.15);T+=dt;const go=T>1.6&&!done&&!fail;const p=clamp(dist/LEN,0,1);
   if(go&&!endT){const sp=lerp(.3,.42,p)*(1+boost*.6);dist+=dt*(1+boost*.6);camX+=sp*dt}boost=Math.max(0,boost-dt*.8);
   const camPx=camX*ws;forestBack(ctx,w,h,T,camPx,U);
   while(nextX<camX+w/ws+.6){if(nextX<LEN*.36+.2)spawn(nextX,clamp((nextX-.9)/(LEN*.36),0,1));nextX+=lerp(.62,.46,clamp(nextX/(LEN*.36),0,1))*Math.max(1,U/ws*.9)}
   // ticket physics
   if(go&&!endT){vy+=(held?-1.3:.66)*dt;vy=clamp(vy,-.56,.44);vy*=Math.pow(.6,dt);y+=vy*dt;if(y<.06){y=.06;vy=Math.max(0,vy)}if(y>.9){y=.9;vy=Math.min(0,vy)}}
   if(T<1.6)y=.42+Math.sin(T*3)*.02;if(fail){vy+=dt*.9;y=Math.min(.93,y+vy*dt)}
   rot=lerp(rot,(fail?2.4:vy*1.4)+Math.sin(T*5)*.06,Math.min(1,dt*6));stun=Math.max(0,stun-dt);
   const tx=w*.28,ty=y*h,tw=clamp(U*.13,50,130),th=tw*.48,cw=U*.07,hw=U*.14;
   function hit(k){lives--;stun=1.3;vy=k==='top'?.38:-.45;if(!(window.SFXB&&SFXB.play('4D'))){sfx.bad();noiseS(.35,.25,'lowpass',500);}fx.add(tx,Math.max(ty-th,U*.2),lives>0?(k==='top'?'Bonk! Into the cloud':'Ouch, prickly!'):'Oh no!','#ffd0d0');if(lives<=0){fail=T;held=false;vy=.1}}
   for(let i=obs.length-1;i>=0;i--){const o=obs[i],sx=(o.x-camX)*ws;if(sx<-U*.6){obs.splice(i,1);continue}if(sx>w+U*.6)continue;
    if(o.k==='bot'){const tip=o.y*h,base=h*.99;tallPine(ctx,sx,base,tip,hw);if(o.owl){const blink=Math.sin(T*1.3+o.seed)>.95;owl(ctx,sx,tip-U*.035,U*.06,blink);if(!o.said&&sx<tx+U*.25){o.said=1;owlSay=T;owlX=o}}
     const hwAt=yy=>hw*clamp((yy-tip)/(base-tip),0,1);if(go&&!endT&&stun<=0&&ty+th*.38>tip&&Math.abs(sx-tx)<hwAt(ty+th*.38)*.9+tw*.36)hit('bot')}
    if(o.k==='top'){const bot=o.y*h,near=Math.abs(sx-tx)<U*.25;snowCloud(ctx,sx,bot,cw,T,o.seed,near&&ty-bot<U*.18);if(go&&!endT&&stun<=0&&Math.abs(sx-tx)<cw*1.05+tw*.32&&ty-th*.32<bot-cw*.12)hit('top')}
    if(o.k==='star'&&!o.got){const sy=o.y*h+Math.sin(T*3+o.x*7)*U*.012,r=U*.026;const gl=ctx.createRadialGradient(sx,sy,0,sx,sy,r*2.6);gl.addColorStop(0,'rgba(255,226,120,.55)');gl.addColorStop(1,'rgba(255,226,120,0)');ctx.fillStyle=gl;ctx.fillRect(sx-r*3,sy-r*3,r*6,r*6);
     ctx.save();ctx.translate(sx,sy);ctx.rotate(Math.sin(T*2+o.x)*.25);ctx.fillStyle='#ffd65a';star5(ctx,0,0,r);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';star5(ctx,-r*.15,-r*.15,r*.45);ctx.fill();ctx.restore();
     if(!fail&&Math.hypot(sx-tx,sy-ty)<tw*.55+r){o.got=1;stars++;fx.add(sx,sy,'+1','#fff3c4');if(!(window.SFXB&&SFXB.play('4B',1,1+stars%5*.06)))sfx.note(880+stars%5*110,.12)}}
    if(o.k==='gust'){const gy=o.y*h,R0=U*.07;ctx.save();ctx.lineCap='round';for(let j=0;j<3;j++){ctx.strokeStyle=`rgba(225,240,255,${.75-j*.2})`;ctx.lineWidth=U*.008;ctx.beginPath();const a0=T*4+j*2.1;ctx.arc(sx,gy,R0*(1-j*.25),a0,a0+4.2);ctx.stroke()}ctx.restore();
     if(!o.used&&go&&Math.abs(sx-tx)<R0+tw*.3&&Math.abs(gy-ty)<R0+th){o.used=1;stars+=3;boost=1;fx.add(tx,Math.max(ty-th,U*.2),'Whoosh! +3','#dff1ff');if(!(window.SFXB&&SFXB.play('4C'))){sfx.note(660,.25);sfx.note(990,.3);noiseS(.6,.12,'bandpass',1400)}}}}
   // the train waits at the end
   const trainX=(LEN*.36+1.1-camX)*ws,s=U*.2;let win=null;
   if(T<3){const k=clamp((T-.5)/2.2,0,1),cx=w*.04+k*k*w*1.1;ctx.fillStyle='#4a3a40';ctx.fillRect(0,h*.92,w,U*.008);win=coachV(ctx,cx,h*.92,s,T,'sad');engineV(ctx,cx+s*2.4,h*.92,s,T);if(T<2.6)bubble(ctx,win[0],win[1]-s*.42,'My ticket!',clamp(U*.034,14,26),clamp(2.6-T,0,1))}
   if(trainX<w+U){ctx.fillStyle='#4a3a40';ctx.fillRect(0,h*.92,w,U*.008);win=coachV(ctx,trainX,h*.92,s,T,endT&&T-endT>1.1?'happy':'sad');engineV(ctx,trainX+s*2.4,h*.92,s,T);if(go&&!endT&&win[0]<w*.66){endT=T}}
   snowBank(ctx,w,h,camPx,U);
   let dx=tx,dy=ty,da=1;if(endT&&win){const k=clamp((T-endT)/1.1,0,1);dx=lerp(tx,win[0],k);dy=lerp(ty,win[1],k)-Math.sin(k*Math.PI)*U*.1;da=1-clamp((k-.85)/.15,0,1);
    if(k>=1)bubble(ctx,win[0],win[1]-s*.42,lives===3?'Perfect! Thank you!':'Got it! Thank you!',clamp(U*.034,14,26),clamp((T-endT-1.1)*3,0,1));
    if(k>=1&&!done){done=true;sfx.win();api.later(()=>api.end({stars:lives>=3?3:lives===2?2:1,title:lives>=3?'Not a scratch!':'Ticket safely home!',text:`The golden ticket made it back through the window with <b>${lives}</b> heart${lives===1?'':'s'} left and <b>${stars}</b> stars collected.`}),1500)}}
   if(fail&&T-fail>1.6&&!done){done=true;api.end({stars:1,title:'Lost in the snow!',text:`The ticket fluttered down into a snowdrift after <b>${Math.round(p*100)}%</b> of the way, with <b>${stars}</b> stars. Have another go!`})}
   if(da>0&&!(stun>0&&Math.floor(T*12)%2))drawTicket(ctx,dx,dy,tw,th,rot,Math.sin(T*9)*(.4+Math.abs(vy)),da);
   if(owlSay&&T-owlSay<1.4&&owlX){const ox=(owlX.x-camX)*ws;bubble(ctx,ox,owlX.y*h-U*.09,'Hoo-hoo!',clamp(U*.028,13,22),clamp((1.4-(T-owlSay))*3,0,1))}
   snowfall(ctx,w,h,T,50,.6+boost,.55);fx.draw(ctx,dt,U/100);readyGo(ctx,w,h,T);
   if(T>1.6&&T<5){ctx.globalAlpha=clamp(5-T,0,1);text(ctx,held?'Up, up!':'Hold to lift, let go to drift',w/2,h*.84,clamp(U*.036,15,30));ctx.globalAlpha=1}
   // HUD: hearts and the trip to the train
   heartsHUD(ctx,U*.05,U*.06,U*.035,lives);const bx=w*.3,bw=w*.4,by=U*.045,bh=U*.018;ctx.fillStyle='rgba(255,248,230,.3)';rr(ctx,bx,by,bw,bh,bh);ctx.fill();ctx.fillStyle='#f2c14e';rr(ctx,bx,by,Math.max(bh,bw*p),bh,bh);ctx.fill();
   drawTicket(ctx,bx+bw*p,by+bh/2,U*.05,U*.024,0,0);ctx.fillStyle='#a4303b';rr(ctx,bx+bw+U*.01,by-U*.012,U*.045,U*.04,U*.008);ctx.fill();ctx.fillStyle='#ffd987';ctx.fillRect(bx+bw+U*.018,by-U*.004,U*.012,U*.012);ctx.fillRect(bx+bw+U*.036,by-U*.004,U*.012,U*.012);
   api.score(`Stars ${stars}`)});
 }};

/* ===================== Door 19: House Party Trick ===================== */
function silhouette(ctx,x,y,s,act,t,hue){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(30,16,10,.92)';ctx.strokeStyle='rgba(30,16,10,.92)';ctx.lineCap='round';
  let sway=0,armL=-.3,armR=.3,cup=false,hop=0;
  if(act==='dance'){sway=Math.sin(t*7)*.22;armL=-2.4+Math.sin(t*7)*.6;armR=2.4+Math.sin(t*7+1)*.6;hop=Math.abs(Math.sin(t*7))*s*.06}
  if(act==='wave'){sway=Math.sin(t*2)*.05;armR=2.6+Math.sin(t*10)*.45}
  if(act==='cocoa'){sway=Math.sin(t*1.5)*.04;const k=(Math.sin(t*2)+1)/2;armR=lerp(.6,2.3,k);cup=true}
  if(act==='twirl'){sway=Math.sin(t*4)*.3;armL=-1.6;armR=1.6}
  ctx.translate(0,-hop);ctx.rotate(sway);
  // cut-out on a stick
  ctx.lineWidth=s*.05;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,s*.25);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-s*.2,0);ctx.quadraticCurveTo(-s*.24,-s*.5,-s*.13,-s*.62);ctx.lineTo(s*.13,-s*.62);ctx.quadraticCurveTo(s*.24,-s*.5,s*.2,0);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.arc(0,-s*.76,s*.13,0,6.283);ctx.fill();
  if(hue==='hat'){ctx.beginPath();ctx.moveTo(-s*.12,-s*.84);ctx.lineTo(s*.02,-s*1.12);ctx.lineTo(s*.14,-s*.84);ctx.fill()}
  if(hue==='bun'){ctx.beginPath();ctx.arc(0,-s*.92,s*.07,0,6.283);ctx.fill()}
  ctx.lineWidth=s*.08;for(const [sg,a] of[[-1,armL],[1,armR]]){ctx.beginPath();ctx.moveTo(sg*s*.14,-s*.56);const ex=sg*s*.14+Math.sin(a)*s*.3*sg*(sg<0?-1:1),ey=-s*.56+Math.cos(a)*s*.3;ctx.lineTo(sg*s*.14+Math.sin(Math.abs(a))*s*.32*sg,-s*.56+Math.cos(a)*s*.32);ctx.stroke();
    if(cup&&sg>0){const hx=sg*s*.14+Math.sin(Math.abs(a))*s*.32*sg,hy=-s*.56+Math.cos(a)*s*.32;ctx.fillRect(hx-s*.05,hy-s*.08,s*.1,s*.1)}}
  ctx.restore()}
/* ---- Door 19 world: a cosy red house on a snowy street at night (clean vector, no paintings) ---- */
function vanV(ctx,x,y,s,slow,t){ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(10,14,30,.35)';ctx.beginPath();ctx.ellipse(s*7,0,s*15,s*1.4,0,0,6.283);ctx.fill();
  const body=new Path2D();body.moveTo(-s*6,-s*1.6);body.lineTo(-s*6.2,-s*4.6);body.quadraticCurveTo(-s*6,-s*7.2,-s*3,-s*7.6);body.lineTo(-s*1.4,-s*10.4);body.quadraticCurveTo(-s*.8,-s*11.2,s*.6,-s*11.2);body.lineTo(s*19,-s*11.2);body.quadraticCurveTo(s*20.6,-s*11.2,s*20.6,-s*9.6);body.lineTo(s*20.6,-s*1.6);body.closePath();
  const g=ctx.createLinearGradient(0,-s*11,0,0);g.addColorStop(0,'#8a7fa8');g.addColorStop(1,'#4c4366');ctx.fillStyle=g;ctx.fill(body);
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(s*5,-s*10.2,s*14.5,s*.5);ctx.fillStyle='#3a3352';ctx.fillRect(-s*6.1,-s*2.6,s*26.7,s*1);
  ctx.fillStyle='#f2c14e';ctx.font=`700 ${s*2.2}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('NOT SUSPICIOUS',s*12.5,-s*6.2);
  const wnd=new Path2D();wnd.moveTo(-s*2.2,-s*7.6);wnd.lineTo(-s*.7,-s*10.2);wnd.lineTo(s*4,-s*10.2);wnd.lineTo(s*4,-s*7.6);wnd.closePath();ctx.fillStyle='#1c2440';ctx.fill(wnd);
  ctx.save();ctx.clip(wnd);const up=slow>0?1:0;[[s*.6,'#c62f3a'],[s*2.8,'#2f6b45']].forEach(([hx,hat],i)=>{const hy=-s*7.9;ctx.fillStyle='#e9b994';ctx.beginPath();ctx.arc(hx,hy,s*1.05,0,6.283);ctx.fill();ctx.fillStyle=hat;ctx.beginPath();ctx.arc(hx,hy-s*.3,s*1.08,Math.PI,0);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hx,hy-s*1.45,s*.32,0,6.283);ctx.fill();
    ctx.fillStyle='#1b1b24';ctx.fillRect(hx-s*1.05,hy-s*.15,s*2.1,s*.55);const lx=up?Math.sin(t*6+i)*s*.15+s*.15:-s*.25,ly=up?-s*.08:0;ctx.fillStyle='#fff';for(const ex of[-.4,.4]){ctx.beginPath();ctx.arc(hx+ex*s+lx,hy+s*.12+ly,s*.17,0,6.283);ctx.fill()}});ctx.restore();
  ctx.fillStyle='#fff6c0';ctx.beginPath();ctx.ellipse(-s*5.9,-s*3.7,s*.55,s*.8,0,0,6.283);ctx.fill();ctx.fillStyle='#ff5a5a';ctx.fillRect(s*20,-s*4.6,s*.6,s*1.5);
  ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(-s*.6,-s*11.1);for(let i=0;i<=9;i++)ctx.quadraticCurveTo(s*(i*2.2-1.4),-s*12.5,s*(i*2.2-.2),-s*11.5);ctx.lineTo(s*20.4,-s*11);ctx.closePath();ctx.fill();
  for(const wx of[-s*2.4,s*15.4]){ctx.fillStyle='#1f1f26';ctx.beginPath();ctx.arc(wx,-s*1.3,s*2,0,6.283);ctx.fill();ctx.fillStyle='#a9aebb';ctx.beginPath();ctx.arc(wx,-s*1.3,s*.8,0,6.283);ctx.fill()}
  ctx.restore()}
function houseGeo(w,h){const gy=h*.76,HW=Math.min(w*.9,h*.8),x0=w/2-HW/2,wallH=HW*.5,wt=gy-wallH,peak=wt-HW*.3;const ww=HW*.155,wh=HW*.17;
  const W=[{x:w/2-HW*.065,y:wt-HW*.19,w:HW*.13,h:HW*.13,round:1}];[-.3,0,.3].forEach(k=>W.push({x:w/2+k*HW-ww/2,y:wt+wallH*.08,w:ww,h:wh}));[-.3,.3].forEach(k=>W.push({x:w/2+k*HW-ww*.6,y:wt+wallH*.53,w:ww*1.2,h:wh}));
  return{gy,HW,x0,wallH,wt,peak,W,door:{x:w/2-HW*.07,y:wt+wallH*.56,w:HW*.14,h:wallH*.44}}}
function partyWindow(ctx,cl,wd,T,i){const pad=cl.w*.09;ctx.save();
  if(cl.round){ctx.fillStyle='#f6ecd8';ctx.beginPath();ctx.arc(cl.x+cl.w/2,cl.y+cl.h/2,cl.w/2+pad,0,6.283);ctx.fill()}else{ctx.fillStyle='rgba(0,0,0,.18)';rr(ctx,cl.x-pad,cl.y-pad+pad*.6,cl.w+pad*2,cl.h+pad*2,pad*.6);ctx.fill();ctx.fillStyle='#f6ecd8';rr(ctx,cl.x-pad,cl.y-pad,cl.w+pad*2,cl.h+pad*2,pad*.6);ctx.fill()}
  ctx.save();ctx.beginPath();if(cl.round)ctx.arc(cl.x+cl.w/2,cl.y+cl.h/2,cl.w/2,0,6.283);else ctx.rect(cl.x,cl.y,cl.w,cl.h);ctx.clip();
  const on=wd.party>0;const lg=ctx.createLinearGradient(0,cl.y,0,cl.y+cl.h);lg.addColorStop(0,'#ffd98c');lg.addColorStop(1,'#f0954a');ctx.fillStyle=lg;ctx.fillRect(cl.x,cl.y,cl.w,cl.h);
  ctx.fillStyle='rgba(200,90,40,.12)';for(let k=0;k<6;k++)ctx.fillRect(cl.x+cl.w*k/6,cl.y,cl.w/12,cl.h);
  const lamp=ctx.createRadialGradient(cl.x+cl.w*.5,cl.y+cl.h*.15,0,cl.x+cl.w*.5,cl.y+cl.h*.15,cl.w*.7);lamp.addColorStop(0,'rgba(255,255,230,.7)');lamp.addColorStop(1,'rgba(255,255,230,0)');ctx.fillStyle=lamp;ctx.fillRect(cl.x,cl.y,cl.w,cl.h);
  if(on){const s=cl.h*.95*(.55+.45*Math.min(1,wd.pop*1.2));silhouette(ctx,cl.x+cl.w/2,cl.y+cl.h*1.04,s,wd.act,wd.t,wd.hat)}
  if(wd.off>0){const g=ctx.createLinearGradient(cl.x,cl.y,cl.x+cl.w,cl.y+cl.h);g.addColorStop(0,`rgba(44,58,104,${wd.off})`);g.addColorStop(1,`rgba(14,20,44,${wd.off})`);ctx.fillStyle=g;ctx.fillRect(cl.x,cl.y,cl.w,cl.h);
    ctx.fillStyle=`rgba(200,220,255,${wd.off*.16})`;ctx.beginPath();ctx.moveTo(cl.x+cl.w*.15,cl.y+cl.h);ctx.lineTo(cl.x+cl.w*.5,cl.y);ctx.lineTo(cl.x+cl.w*.7,cl.y);ctx.lineTo(cl.x+cl.w*.35,cl.y+cl.h);ctx.fill()}
  if(!cl.round){const cc=mixC('#c8323c','#4a2236',wd.off);ctx.fillStyle=cc;for(const sg of[0,1]){ctx.beginPath();const ex=sg?cl.x+cl.w:cl.x,d=sg?-1:1;ctx.moveTo(ex,cl.y);ctx.lineTo(ex+d*cl.w*.24,cl.y);ctx.quadraticCurveTo(ex+d*cl.w*.1,cl.y+cl.h*.5,ex+d*cl.w*.2,cl.y+cl.h);ctx.lineTo(ex,cl.y+cl.h);ctx.fill()}
    ctx.fillStyle=mixC('#e8b04a','#5a4a3a',wd.off);ctx.fillRect(cl.x,cl.y,cl.w,cl.h*.07)}
  ctx.restore();
  ctx.fillStyle='#f6ecd8';if(cl.round){ctx.fillRect(cl.x+cl.w/2-pad*.25,cl.y,pad*.5,cl.h);ctx.fillRect(cl.x,cl.y+cl.h/2-pad*.25,cl.w,pad*.5)}else{ctx.fillRect(cl.x+cl.w/2-pad*.3,cl.y,pad*.6,cl.h);ctx.fillRect(cl.x,cl.y+cl.h*.42,cl.w,pad*.6);
    ctx.fillStyle='#e9dcc2';rr(ctx,cl.x-pad*1.8,cl.y+cl.h+pad*.6,cl.w+pad*3.6,pad*1.2,pad*.4);ctx.fill();ctx.fillStyle='#fbfdff';ctx.beginPath();ctx.ellipse(cl.x+cl.w/2,cl.y+cl.h+pad*.7,cl.w/2+pad*1.7,pad*.8,0,Math.PI,0);ctx.fill()}
  if(on){ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(cl.x+cl.w/2,cl.y+cl.h/2,cl.w*.3,cl.x+cl.w/2,cl.y+cl.h/2,cl.w*1.2);gl.addColorStop(0,`rgba(255,190,100,${.2*(1-wd.off)})`);gl.addColorStop(1,'rgba(255,190,100,0)');ctx.fillStyle=gl;ctx.fillRect(cl.x-cl.w,cl.y-cl.h,cl.w*3,cl.h*3);ctx.restore()}
  ctx.restore()}
function snowman(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(40,60,110,.2)';ctx.beginPath();ctx.ellipse(0,0,s*.6,s*.1,0,0,6.283);ctx.fill();
  for(const [yy,r] of[[-.35,.42],[-.95,.3],[-1.38,.22]]){const g=ctx.createRadialGradient(-r*s*.3,yy*s-r*s*.3,0,0,yy*s,r*s);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d6ee');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,yy*s,r*s,0,6.283);ctx.fill()}
  ctx.fillStyle='#2a2430';ctx.fillRect(-s*.2,-s*1.72,s*.4,s*.06);ctx.fillRect(-s*.14,-s*1.98,s*.28,s*.28);ctx.fillStyle='#c62f3a';ctx.fillRect(-s*.14,-s*1.78,s*.28,s*.05);
  ctx.fillStyle='#2a2430';for(const ex of[-.08,.08]){ctx.beginPath();ctx.arc(ex*s,-s*1.43,s*.03,0,6.283);ctx.fill()}ctx.fillStyle='#ef7b2a';ctx.beginPath();ctx.moveTo(0,-s*1.37);ctx.lineTo(s*.22,-s*1.33);ctx.lineTo(0,-s*1.31);ctx.fill();
  ctx.fillStyle='#c62f3a';ctx.fillRect(-s*.26,-s*1.2,s*.52,s*.09);ctx.fillRect(s*.1,-s*1.2,s*.09,s*.3);
  ctx.strokeStyle='#5a3a22';ctx.lineWidth=s*.04;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(s*.26,-s*1);ctx.lineTo(s*.62,-s*1.25+Math.sin(t*3)*s*.06);ctx.moveTo(-s*.26,-s*1);ctx.lineTo(-s*.6,-s*.88);ctx.stroke();ctx.restore()}
function streetScene(ctx,w,h,T,G,U){ // everything except the windows
  skyG(ctx,w,0,G.gy,['#0a1434','#1a2c5e','#34528a']);stars(ctx,w,G.gy*.7,T,1,19);moon(ctx,w*.86,h*.13,U*.04);
  range(ctx,w,G.gy-U*.08,U*.12,5,['#2c4472','#43618f'],null,0,7);
  const r=seeded(77);for(let i=0;i<9;i++){const x=w*(i/8)+r()*w*.05-w*.04,hs=U*(.08+r()*.05),by=G.gy-U*.03;if(Math.abs(x-w/2)<G.HW*.62)continue;ctx.fillStyle='#22345e';ctx.fillRect(x-hs*.6,by-hs,hs*1.2,hs);ctx.beginPath();ctx.moveTo(x-hs*.75,by-hs);ctx.lineTo(x,by-hs*1.7);ctx.lineTo(x+hs*.75,by-hs);ctx.fill();ctx.fillStyle='#e8eef9';ctx.beginPath();ctx.moveTo(x-hs*.75,by-hs);ctx.lineTo(x,by-hs*1.7);ctx.lineTo(x+hs*.75,by-hs);ctx.lineTo(x+hs*.5,by-hs*1.08);ctx.lineTo(x,by-hs*1.55);ctx.lineTo(x-hs*.5,by-hs*1.08);ctx.fill();
   ctx.fillStyle=`rgba(255,205,110,${.7+.3*Math.sin(T+i)})`;ctx.fillRect(x-hs*.3,by-hs*.7,hs*.22,hs*.22);if(r()<.6)ctx.fillRect(x+hs*.1,by-hs*.7,hs*.22,hs*.22)}
  const sg=ctx.createLinearGradient(0,G.gy-U*.04,0,h*.82);sg.addColorStop(0,'#dfe8f6');sg.addColorStop(1,'#f7faff');ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(0,h*.82);ctx.lineTo(0,G.gy-U*.02);ctx.quadraticCurveTo(w*.25,G.gy-U*.05,w*.5,G.gy-U*.01);ctx.quadraticCurveTo(w*.75,G.gy+U*.02,w,G.gy-U*.03);ctx.lineTo(w,h*.82);ctx.fill();
  // the house
  const {x0,HW,wt,wallH,peak,gy}=G;ctx.fillStyle='#4a3a4a';ctx.fillRect(x0+HW*.68,peak+HW*.04,HW*.1,HW*.2);ctx.fillStyle='#f4f8ff';rr(ctx,x0+HW*.665,peak+HW*.02,HW*.13,HW*.04,HW*.02);ctx.fill();
  for(let i=0;i<5;i++){const k=(T*.25+i/5)%1;ctx.fillStyle=`rgba(225,230,245,${.5*(1-k)})`;ctx.beginPath();ctx.arc(x0+HW*.73+Math.sin(k*5+i)*HW*.03+k*HW*.08,peak-k*HW*.25,HW*(.025+k*.05),0,6.283);ctx.fill()}
  const wg=ctx.createLinearGradient(0,wt,0,gy);wg.addColorStop(0,'#a8343c');wg.addColorStop(1,'#7c2229');ctx.fillStyle=wg;ctx.fillRect(x0,wt-2,HW,wallH+2);
  ctx.fillStyle='rgba(0,0,0,.08)';for(let y=wt+wallH*.06;y<gy;y+=wallH*.065)ctx.fillRect(x0,y,HW,Math.max(1,wallH*.01));
  ctx.fillStyle='#f6ecd8';ctx.fillRect(x0-HW*.01,wt-2,HW*.025,wallH+2);ctx.fillRect(x0+HW*.985,wt-2,HW*.025,wallH+2);
  ctx.fillStyle='#b8414a';ctx.beginPath();ctx.moveTo(x0+HW*.04,wt);ctx.lineTo(w/2,peak+HW*.06);ctx.lineTo(x0+HW*.96,wt);ctx.fill();
  ctx.fillStyle='#3b3552';ctx.beginPath();ctx.moveTo(x0-HW*.06,wt+HW*.02);ctx.lineTo(w/2,peak-HW*.02);ctx.lineTo(x0+HW*1.06,wt+HW*.02);ctx.lineTo(x0+HW*.98,wt+HW*.02);ctx.lineTo(w/2,peak+HW*.07);ctx.lineTo(x0+HW*.02,wt+HW*.02);ctx.closePath();ctx.fill();
  const sn=ctx.createLinearGradient(0,peak,0,wt);sn.addColorStop(0,'#ffffff');sn.addColorStop(1,'#d9e4f5');ctx.fillStyle=sn;ctx.beginPath();ctx.moveTo(x0-HW*.07,wt+HW*.015);ctx.lineTo(w/2,peak-HW*.045);ctx.lineTo(x0+HW*1.07,wt+HW*.015);ctx.lineTo(x0+HW*1.03,wt+HW*.035);ctx.lineTo(w/2,peak);ctx.lineTo(x0-HW*.03,wt+HW*.035);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e8f2ff';for(let i=0;i<14;i++){const k=i/13,side=i<7?0:1,kk=side?(k-.5)*2:k*2;const ex=side?lerp(w/2,x0+HW*1.05,kk):lerp(x0-HW*.05,w/2,kk),ey=side?lerp(peak+HW*.01,wt+HW*.03,kk):lerp(wt+HW*.03,peak+HW*.01,kk);const L=HW*(.025+((i*37)%5)*.008);ctx.beginPath();ctx.moveTo(ex-HW*.008,ey);ctx.lineTo(ex,ey+L);ctx.lineTo(ex+HW*.008,ey);ctx.fill()}
  const cols=['#ff4d5a','#ffd24a','#4ad07a','#5aa8ff'];for(let i=0;i<=16;i++){const k=i/16,ex=k<.5?lerp(x0-HW*.03,w/2,k*2):lerp(w/2,x0+HW*1.03,(k-.5)*2),ey=k<.5?lerp(wt+HW*.05,peak+HW*.03,k*2):lerp(peak+HW*.03,wt+HW*.05,(k-.5)*2);const on=Math.sin(T*3+i*1.7)>-.3;ctx.fillStyle=cols[i%4];ctx.globalAlpha=on?1:.35;ctx.beginPath();ctx.arc(ex,ey+HW*.012,HW*.009,0,6.283);ctx.fill();
   if(on){ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(ex,ey+HW*.012,HW*.022,0,6.283);ctx.fill()}ctx.globalAlpha=1}
  const D=G.door;ctx.fillStyle='#f6ecd8';rr(ctx,D.x-D.w*.1,D.y-D.w*.1,D.w*1.2,D.h+D.w*.1,D.w*.5);ctx.fill();ctx.fillStyle='#2f6b45';rr(ctx,D.x,D.y,D.w,D.h,D.w*.45);ctx.fill();ctx.fillStyle='rgba(0,0,0,.15)';rr(ctx,D.x+D.w*.15,D.y+D.h*.45,D.w*.7,D.h*.4,D.w*.08);ctx.fill();ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(D.x+D.w*.8,D.y+D.h*.55,D.w*.05,0,6.283);ctx.fill();
  ctx.strokeStyle='#215a3a';ctx.lineWidth=D.w*.13;ctx.beginPath();ctx.arc(D.x+D.w/2,D.y+D.h*.24,D.w*.2,0,6.283);ctx.stroke();ctx.fillStyle='#d23b3b';ctx.beginPath();ctx.arc(D.x+D.w/2,D.y+D.h*.36,D.w*.06,0,6.283);ctx.fill();
  ctx.fillStyle='#e9dcc2';ctx.fillRect(D.x-D.w*.2,gy-D.w*.05,D.w*1.4,D.w*.1);
  const lp=ctx.createRadialGradient(D.x-D.w*.35,D.y+D.h*.3,0,D.x-D.w*.35,D.y+D.h*.3,D.w*.8);lp.addColorStop(0,'rgba(255,220,140,.6)');lp.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=lp;ctx.fillRect(D.x-D.w*1.2,D.y-D.h*.2,D.w*1.7,D.h);ctx.fillStyle='#ffe6a0';rr(ctx,D.x-D.w*.42,D.y+D.h*.22,D.w*.14,D.w*.2,D.w*.04);ctx.fill();
  ctx.fillStyle='#eef3fb';ctx.beginPath();ctx.moveTo(D.x-D.w*.1,gy);ctx.lineTo(D.x+D.w*1.1,gy);ctx.lineTo(D.x+D.w*1.6,h*.82);ctx.lineTo(D.x-D.w*.6,h*.82);ctx.fill();
  pineV(ctx,x0-HW*.12,gy+U*.02,HW*.5,'#17503a','#3d8f5e','#f4f8ff');pineV(ctx,x0+HW*1.13,gy+U*.025,HW*.42,'#17503a','#3d8f5e','#f4f8ff');
  ctx.fillStyle='#f6ecd8';const fy=h*.8;for(let x=U*.01;x<w;x+=U*.035){if(x>D.x-D.w*.6&&x<D.x+D.w*1.6)continue;rr(ctx,x,fy-U*.06,U*.014,U*.06,U*.006);ctx.fill()}ctx.fillRect(0,fy-U*.045,D.x-D.w*.6,U*.008);ctx.fillRect(D.x+D.w*1.6,fy-U*.045,w,U*.008);
  snowman(ctx,Math.max(U*.07,x0-HW*.3),h*.815,HW*.15,T);
  // the street
  const rg=ctx.createLinearGradient(0,h*.82,0,h);rg.addColorStop(0,'#3a4260');rg.addColorStop(1,'#232a42');ctx.fillStyle=rg;ctx.fillRect(0,h*.82,w,h*.18);ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(0,h*.835);for(let x=0;x<=w+40;x+=40)ctx.quadraticCurveTo(x+20,h*.815,x+40,h*.835);ctx.lineTo(w,h*.8);ctx.lineTo(0,h*.8);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.22)';for(let x=-((T*0)%60);x<w;x+=U*.12)ctx.fillRect(x,h*.92,U*.06,U*.008);
  const lx=w-Math.max(U*.08,(w-HW)/4);ctx.fillStyle='#2a2a3a';ctx.fillRect(lx-U*.006,h*.55,U*.012,h*.27);ctx.fillStyle='#ffe6a0';rr(ctx,lx-U*.02,h*.53,U*.04,U*.035,U*.008);ctx.fill();const lg=ctx.createRadialGradient(lx,h*.55,0,lx,h*.55,U*.18);lg.addColorStop(0,'rgba(255,225,150,.35)');lg.addColorStop(1,'rgba(255,225,150,0)');ctx.fillStyle=lg;ctx.fillRect(lx-U*.2,h*.37,U*.4,U*.4)}

GAMES[19]={title:'House Party Trick',type:'Timing',icon:'candle',startLabel:'Start the party',againLabel:'Party again',
 how:'Two sneaky bandits are cruising down the street at night, looking for an empty house. Keep this one looking busy! When a window’s light goes out, tap it to pop a cardboard party guest back up so it dances, waves or sips cocoa. If the van’s spotlight lands on a dark window, the bandits get more and more suspicious. Don’t let the meter fill up, and fool all 7 vans! (Arrow keys and OK work too.)',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();
  const ACTS=['dance','wave','cocoa','twirl'],HATS=['','hat','bun',''],N=6;
  const win=Array.from({length:N},(_,i)=>({party:i<2?rnd(3.5,5):rnd(5,9),act:pick(ACTS),hat:pick(HATS),pop:1,flash:0,t:rnd(0,9),off:0}));
  let T=0,sel=1,keyMode=false,van=null,vanWait=3.2,passes=0,PASSES=7,sus=0,peak=0,susUp=0,looks=0,done=false,fin=0,checked=new Set(),say=null;
  const cells=()=>houseGeo(C.w,C.h).W;
  const tap=i=>{const wd=win[i];if(wd.party>2.2){wd.flash=.3;sfx.tick();return}const lvl=passes/PASSES;wd.party=rnd(lerp(7,4.5,lvl),lerp(10,6.5,lvl));wd.act=pick(ACTS);wd.hat=pick(HATS);wd.pop=0;if(!(window.SFXB&&SFXB.play('8A'))){sfx.pop();sfx.note(523+i*90,.12)}};
  api.on(C.c,'pointerdown',e=>{keyMode=false;const [px,py]=C.pos(e);const cs=cells();let best=-1,bd=1e9;cs.forEach((c,i)=>{const pad=Math.max(16,c.w*.4);if(px>c.x-pad&&px<c.x+c.w+pad&&py>c.y-pad&&py<c.y+c.h+pad){const d=Math.hypot(px-c.x-c.w/2,py-c.y-c.h/2);if(d<bd){bd=d;best=i}}});if(best>=0)tap(best)});
  const nav=(dx,dy)=>{const cs=cells(),c0=cs[sel];let best=sel,bd=1e9;cs.forEach((c,i)=>{if(i===sel)return;const vx=c.x+c.w/2-(c0.x+c0.w/2),vy=c.y+c.h/2-(c0.y+c0.h/2);const along=vx*dx+vy*dy;if(along<=4)return;const d=along+Math.abs(vx*dy-vy*dx)*2;if(d<bd){bd=d;best=i}});sel=best};
  api.key((e,down)=>{const K={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!(e.key in K)&&e.key!=='Enter'&&e.key!==' ')return false;if(!down)return true;keyMode=true;if(K[e.key])nav(...K[e.key]);else tap(sel);return true});
  api.loop(dt=>{const w=C.w,h=C.h,U=Math.min(w,h);T+=dt;const go=T>1.6&&!done;const G=houseGeo(w,h),cs=G.W;
   streetScene(ctx,w,h,T,G,U);
   cs.forEach((cl,i)=>{const wd=win[i];wd.t+=dt;if(go)wd.party-=dt;wd.pop=Math.min(1,wd.pop+dt*5);wd.flash=Math.max(0,wd.flash-dt);const on=wd.party>0;wd.off=clamp(wd.off+(on?-dt*6:dt*4),0,1);
    partyWindow(ctx,cl,wd,T,i);
    if(on&&wd.party<2.2&&go){ctx.globalAlpha=.55+.45*Math.sin(T*10);ctx.strokeStyle='#ffde59';ctx.lineWidth=Math.max(3,U*.006);const p=cl.w*.2;if(cl.round){ctx.beginPath();ctx.arc(cl.x+cl.w/2,cl.y+cl.h/2,cl.w/2+p,0,6.283);ctx.stroke()}else{rr(ctx,cl.x-p,cl.y-p,cl.w+p*2,cl.h+p*2,p*.5);ctx.stroke()}ctx.globalAlpha=1}
    else if(!on&&go){text(ctx,'Tap!',cl.x+cl.w/2,cl.y+cl.h/2+Math.sin(T*6)*2,clamp(cl.w*.3,12,26),'#fff3c4')}
    if(wd.flash>0){ctx.globalAlpha=wd.flash*2;text(ctx,'Busy!',cl.x+cl.w/2,cl.y-U*.02,clamp(cl.w*.26,11,20),'#dff7e2');ctx.globalAlpha=1}
    if(keyMode&&i===sel){ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(3,U*.006);ctx.setLineDash([U*.015,U*.01]);const p=cl.w*.3;rr(ctx,cl.x-p,cl.y-p,cl.w+p*2,cl.h+p*2,p*.4);ctx.stroke();ctx.setLineDash([])}});
   // the van, its spotlight sweeping the house front
   const vs=clamp(U*.011,3.5,12),vy=h*.965;
   if(go){vanWait-=dt;if(!van&&vanWait<=0&&passes<PASSES){van={x:w+vs*8,slow:0,said:0,ph:R()*6};checked=new Set();passes++}}
   if(van){const spd=w*(.17+passes*.012)*(van.slow>0?.3:1);van.slow=Math.max(0,van.slow-dt);van.x-=spd*dt;const vx=van.x,bx=vx+vs*2-G.HW*.12+Math.sin(T*1.5+van.ph)*G.HW*.24;
    ctx.save();ctx.globalCompositeOperation='lighter';const top=G.peak+G.HW*.1,bot=G.gy;const cone=ctx.createLinearGradient(0,vy-vs*8,0,top);cone.addColorStop(0,'rgba(255,248,200,.28)');cone.addColorStop(1,'rgba(255,248,200,.05)');ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(vx+vs*1.4,vy-vs*12.6);ctx.lineTo(bx-G.HW*.11,(top+bot)/2-(bot-top)*.25);ctx.lineTo(bx+G.HW*.11,(top+bot)/2+(bot-top)*.25);ctx.lineTo(vx+vs*2.6,vy-vs*12.6);ctx.fill();
    const sp=ctx.createRadialGradient(bx,(top+bot)/2,0,bx,(top+bot)/2,G.HW*.3);sp.addColorStop(0,'rgba(255,250,215,.34)');sp.addColorStop(1,'rgba(255,250,215,0)');ctx.fillStyle=sp;ctx.beginPath();ctx.ellipse(bx,(top+bot)/2,G.HW*.11,(bot-top)*.6,0,0,6.283);ctx.fill();ctx.restore();
    ctx.fillStyle='#2a2a3a';ctx.fillRect(vx+vs*1.6,vy-vs*12.4,vs*.8,vs*1.4);ctx.fillStyle='#fff6c0';ctx.beginPath();ctx.arc(vx+vs*2,vy-vs*12.6,vs*.7,0,6.283);ctx.fill();
    let dark=0;cs.forEach((cl,i)=>{if(Math.abs(bx-(cl.x+cl.w/2))<cl.w/2+G.HW*.05){if(win[i].party>0){if(!checked.has(i)){checked.add(i);looks++}}else{dark++;if(!checked.has('d'+i)){checked.add('d'+i);if(!(window.SFXB&&SFXB.play('8B'))){sfx.bad();noiseS(.3,.2,'lowpass',400);}fx.add(cl.x+cl.w/2,cl.y,'Hmm?','#ffd0d0');say={t:T,s:pick(['Hmm… lights off?','Is anyone home?','Ooh, an empty room!'])}}}}});
    if(dark&&go){sus=Math.min(1,sus+dt*.3*dark);susUp=.3;van.slow=Math.max(van.slow,.3);if(Math.floor(T*6)!==Math.floor((T-dt)*6))if(!(window.SFXB&&SFXB.every('8C',1.6,.6+sus*.4)))sfx.note(220+sus*300,.06)}
    vanV(ctx,vx,vy,vs,van.slow,T);
    if(!van.said&&vx<G.x0-vs*4&&!van.slow){van.said=1;if(!say||T-say.t>2)say={t:T,s:pick(['Too busy. Drive on!','Big party in there.','Nope, full house!'])}}
    if(say&&T-say.t<1.8)bubble(ctx,vx+vs*1.2,vy-vs*12,say.s,clamp(U*.03,13,24),clamp((1.8-(T-say.t))*3,0,1));
    if(van.x<-vs*24){van=null;vanWait=rnd(lerp(2.6,1.6,passes/PASSES),lerp(3.6,2.4,passes/PASSES));if(passes>=PASSES){done=true}}}
   else if(go&&vanWait<1.4&&passes<PASSES){ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(w,vy-vs*4,0,w,vy-vs*4,U*.3);gl.addColorStop(0,`rgba(255,250,200,${.5*(1.4-vanWait)})`);gl.addColorStop(1,'rgba(255,250,200,0)');ctx.fillStyle=gl;ctx.fillRect(w-U*.3,vy-U*.33,U*.3,U*.6);ctx.restore();text(ctx,'Headlights coming!',w-clamp(U*.2,90,240),vy-U*.08,clamp(U*.03,13,24),'#fff3c4')}
   snowfall(ctx,w,h,T,45,.2,.6);fx.draw(ctx,dt,U/100);readyGo(ctx,w,h,T);
   susUp=Math.max(0,susUp-dt);if(go&&susUp<=0)sus=Math.max(0,sus-dt*.015);peak=Math.max(peak,sus);if(go&&sus>=1)done=true;
   {const mw=clamp(U*.32,130,280),mh=clamp(U*.034,14,26),mx=U*.04,my=U*.045,sh=susUp>0?Math.sin(T*40)*U*.003:0,fs=clamp(U*.026,12,20);
    ctx.save();ctx.translate(sh,0);ctx.fillStyle='rgba(255,248,230,.92)';ctx.font=`600 ${fs}px Fredoka, sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Suspicion',mx+mh*1.4,my+mh*.5-fs*1.05);
    ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.ellipse(mx+mh*.55,my+mh*.5-fs*1.05,mh*.55,mh*.35,0,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.arc(mx+mh*.55,my+mh*.5-fs*1.05,mh*.2,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(10,16,40,.55)';rr(ctx,mx,my+mh*.2,mw,mh,mh/2);ctx.fill();
    if(sus>0){ctx.fillStyle=sus<.5?mixC('#5ac46a','#f2c14e',sus*2):mixC('#f2c14e','#e8404a',(sus-.5)*2);rr(ctx,mx,my+mh*.2,Math.max(mh,mw*sus),mh,mh/2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';rr(ctx,mx+mh*.3,my+mh*.3,Math.max(0,mw*sus-mh*.6),mh*.25,mh*.12);ctx.fill()}
    ctx.strokeStyle='rgba(255,248,230,.8)';ctx.lineWidth=2;rr(ctx,mx,my+mh*.2,mw,mh,mh/2);ctx.stroke();ctx.restore()}
   api.score(`Van ${Math.min(passes,PASSES)} of ${PASSES}`);
   if(done){fin+=dt;if(fin>.4&&fin-dt<=.4){const ok=sus<1;api.end({stars:!ok?1:peak<.34?3:peak<.67?2:1,title:ok?'The party fooled them!':'They pulled over to look…',text:ok?`All ${PASSES} vans drove off, sure the house was full of guests. ${looks} windows looked busy when the spotlight swept past.`:'…and it turned out to be the pizza delivery. Phew! Try keeping every window busy next time.'})}}});
 }};

/* ===================== Door 20: Grocery Dash ===================== */
const GROC={milk:'Milk',cookie:'Cookies',cocoa:'Cocoa',apple:'Apples',banana:'Bananas',bread:'Bread',eggs:'Eggs',cheese:'Cheese',brush:'Toothbrush',soldier:'Toy soldier',frozen:'Frozen dinner',cereal:'Cereal'};
function grocery(ctx,k,x,y,s){if(k==='milk'||k==='cookie'||k==='cocoa'){img(ctx,k,x,y,s);return}
  ctx.save();ctx.translate(x,y);ctx.lineWidth=Math.max(1,s*.03);ctx.strokeStyle='rgba(70,45,30,.45)';ctx.lineJoin='round';const f=(c)=>{ctx.fillStyle=c;ctx.fill();ctx.stroke()};
  if(k==='apple'){for(const dx of[-.18,.18]){ctx.beginPath();ctx.arc(dx*s,s*.05,s*.24,0,6.283);f('#d4313b')}ctx.beginPath();ctx.ellipse(s*.08,-s*.28,s*.1,s*.05,-.5,0,6.283);f('#3f8a4f')}
  if(k==='banana'){ctx.beginPath();ctx.moveTo(-s*.38,-s*.15);ctx.quadraticCurveTo(0,s*.45,s*.4,-s*.2);ctx.quadraticCurveTo(0,s*.22,-s*.38,-s*.15);f('#f2cf48')}
  if(k==='bread'){ctx.beginPath();ctx.moveTo(-s*.4,s*.2);ctx.lineTo(-s*.4,-s*.05);ctx.quadraticCurveTo(-s*.4,-s*.3,0,-s*.3);ctx.quadraticCurveTo(s*.4,-s*.3,s*.4,-s*.05);ctx.lineTo(s*.4,s*.2);ctx.closePath();f('#d9a05a');ctx.beginPath();for(const dx of[-.2,0,.2]){ctx.moveTo(dx*s-s*.05,-s*.22);ctx.lineTo(dx*s+s*.05,-s*.1)}ctx.stroke()}
  if(k==='eggs'){rr(ctx,-s*.42,-s*.05,s*.84,s*.28,s*.05);f('#c9b48a');for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-s*.3+i*s*.2,-s*.08,s*.08,s*.11,0,0,6.283);f('#fbf4e6')}}
  if(k==='cheese'){ctx.beginPath();ctx.moveTo(-s*.4,s*.22);ctx.lineTo(s*.4,s*.22);ctx.lineTo(s*.4,-s*.08);ctx.lineTo(-s*.4,-s*.22);ctx.closePath();f('#f5c94a');ctx.fillStyle='#d9a52a';for(const [a,b,r] of[[-.15,.05,.06],[.15,.08,.05],[.25,-.02,.04]]){ctx.beginPath();ctx.arc(a*s,b*s,r*s,0,6.283);ctx.fill()}}
  if(k==='brush'){ctx.rotate(-.5);rr(ctx,-s*.45,-s*.05,s*.75,s*.1,s*.05);f('#3e7fd0');rr(ctx,s*.3,-s*.12,s*.16,s*.1,s*.02);f('#ffffff')}
  if(k==='soldier'){rr(ctx,-s*.12,-s*.15,s*.24,s*.32,s*.04);f('#c62f3a');rr(ctx,-s*.1,s*.17,s*.2,s*.2,s*.03);f('#2b3a6b');ctx.beginPath();ctx.arc(0,-s*.24,s*.1,0,6.283);f('#f3cfae');rr(ctx,-s*.1,-s*.5,s*.2,s*.22,s*.04);f('#1d1a22');ctx.fillStyle='#f2c14e';ctx.fillRect(-s*.12,-s*.05,s*.24,s*.03)}
  if(k==='frozen'){rr(ctx,-s*.42,-s*.25,s*.84,s*.5,s*.06);f('#5aa0e0');img(ctx,'snowflake',0,0,s*.38);ctx.restore();return}
  if(k==='cereal'){rr(ctx,-s*.26,-s*.4,s*.52,s*.8,s*.04);f('#e8a21a');ctx.beginPath();ctx.arc(0,s*.02,s*.15,0,6.283);f('#fff6e0');ctx.fillStyle='#c62f3a';ctx.fillRect(-s*.2,-s*.32,s*.4,s*.1)}
  ctx.restore()}
GAMES[20]={title:'Grocery Dash',type:'Memory',icon:'cookie',startLabel:'Show me the list',againLabel:'Shop again',
 how:'Someone has to do the Christmas shopping! You get 10 seconds to remember the shopping list, and how many of each thing you need (like 3 apples and 2 milks). Then push the cart down the holiday aisle and grab exactly what’s on the list. Every wrong thing costs a heart and makes the cart heavier. Everyone helps remember! Tap left, middle or right to steer, or use the arrow keys.',
 start(api){const keys=Object.keys(GROC);const list=shuffle(keys).slice(0,5);const got=new Set();const qty={},cnt={};list.forEach(k=>{qty[k]=2+((R()*2)|0);cnt[k]=0});
  const memo=el('div','gcenter');memo.innerHTML=`<div class="tag">Remember the list!</div><h3>Shopping list</h3>`;const grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px;width:min(640px,92%);margin:6px auto';
  list.forEach(k=>{const c=el('div');c.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px;background:#fffaf0;border-radius:16px;padding:10px;box-shadow:0 3px 0 #c9a868;font:600 clamp(15px,2.4vmin,22px)/1.1 var(--ui);color:#3b2414';const cv=el('canvas');cv.width=cv.height=120;cv.style.width=cv.style.height='clamp(54px,11vmin,90px)';const x=cv.getContext('2d');const draw=()=>{x.clearRect(0,0,120,120);grocery(x,k,60,60,100)};draw();setTimeout(draw,300);const q=el('div');q.style.cssText='font:700 clamp(20px,3.4vmin,30px)/1 var(--ui);color:#a8232f';q.textContent='×'+qty[k];c.append(cv,q,document.createTextNode(GROC[k]));grid.append(c)});
  const cntEl=el('div','timer','10');memo.append(grid,cntEl);api.stage.append(memo);let left=10;const tick=()=>{left--;cntEl.textContent=left;if(!(window.SFXB&&SFXB.play('7A')))sfx.tick();if(left<=0){memo.remove();race()}else api.later(tick,1000)};api.later(tick,1000);
  function race(){const C=api.canvas(),ctx=C.ctx,fx=Fx();let T=0,lane=1,ly=1,items=[],spawnT=1,wrong=0,lives=3,time=0,done=false,fin=0,bump=0,dist=0,say=null;
   const LX=[-1.1,0,1.1],S=2.15,FAR=15;let HS=2.3,HC=3.3;
   const PAL=['#d84a4a','#f2b33d','#4a8fd8','#56b06a','#e27ab0','#8a6ad0','#f08a3c','#3bb3b0','#f4e3b0'];
   const laneOfX=px=>px<C.w*.38?0:px>C.w*.62?2:1;
   api.on(C.c,'pointerdown',e=>{lane=laneOfX(C.pos(e)[0])});api.on(C.c,'pointermove',e=>{if(e.buttons)lane=laneOfX(C.pos(e)[0])});
   api.key((e,down)=>{const l=e.key==='ArrowLeft'||e.key==='ArrowUp',r=e.key==='ArrowRight'||e.key==='ArrowDown';if(l||r){if(down)lane=clamp(lane+(l?-1:1),0,2);return true}});
   function cartBack(x,y,s,t,moving){ctx.save();ctx.translate(x,y);const jig=moving?Math.sin(t*18)*s*.008:0;ctx.translate(0,jig);
    ctx.fillStyle='rgba(40,40,70,.25)';ctx.beginPath();ctx.ellipse(0,0,s*.5,s*.06,0,0,6.283);ctx.fill();
    for(const wx of[-.36,.36]){ctx.fillStyle='#2a2a33';rr(ctx,wx*s-s*.04,-s*.1,s*.08,s*.1,s*.02);ctx.fill()}
    ctx.strokeStyle='#8f98a8';ctx.lineWidth=Math.max(2,s*.02);ctx.beginPath();ctx.moveTo(-s*.38,-s*.08);ctx.lineTo(-s*.42,-s*.3);ctx.moveTo(s*.38,-s*.08);ctx.lineTo(s*.42,-s*.3);ctx.moveTo(-s*.38,-s*.12);ctx.lineTo(s*.38,-s*.12);ctx.stroke();
    // goodies piled in the basket
    const all=[...got,...Array(Math.min(wrong,3)).fill('brush')];all.forEach((k,i)=>grocery(ctx,k,(i%3-1)*s*.2+(i>2?s*.1:0),-s*.66-Math.floor(i/3)*s*.1,s*.28));
    const bk=new Path2D();bk.moveTo(-s*.5,-s*.72);bk.lineTo(s*.5,-s*.72);bk.lineTo(s*.42,-s*.3);bk.lineTo(-s*.42,-s*.3);bk.closePath();ctx.fillStyle='rgba(205,215,232,.35)';ctx.fill(bk);
    ctx.save();ctx.clip(bk);ctx.strokeStyle='rgba(150,160,178,.9)';ctx.lineWidth=Math.max(1,s*.012);for(let i=-6;i<=6;i++){ctx.beginPath();ctx.moveTo(i*s*.08,-s*.75);ctx.lineTo(i*s*.068,-s*.28);ctx.stroke()}for(let j=0;j<5;j++){const yy=-s*(.32+j*.09);ctx.beginPath();ctx.moveTo(-s*.5,yy);ctx.lineTo(s*.5,yy);ctx.stroke()}ctx.restore();
    ctx.strokeStyle='#b8c0ce';ctx.lineWidth=Math.max(2,s*.025);ctx.stroke(bk);
    ctx.fillStyle='#c62f3a';rr(ctx,-s*.56,-s*.86,s*1.12,s*.07,s*.035);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';rr(ctx,-s*.54,-s*.855,s*1.08,s*.02,s*.01);ctx.fill();
    ctx.strokeStyle='#8f98a8';ctx.lineWidth=Math.max(2,s*.02);ctx.beginPath();ctx.moveTo(-s*.5,-s*.72);ctx.lineTo(-s*.52,-s*.8);ctx.moveTo(s*.5,-s*.72);ctx.lineTo(s*.52,-s*.8);ctx.stroke();
    for(const sg of[-1,1]){ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.ellipse(sg*s*.3,-s*.83,s*.08,s*.06,0,0,6.283);ctx.fill();ctx.fillStyle='#f4f8ff';ctx.fillRect(sg*s*.3-s*.08,-s*.79,s*.16,s*.035)}
    ctx.restore()}
   api.loop(dt=>{const w=C.w,h=C.h,U=Math.min(w,h);T+=dt;const go=T>1.6&&!done;if(go)time+=dt;const prog=clamp(Math.max(list.reduce((a,k)=>a+cnt[k],0)/list.reduce((a,k)=>a+qty[k],0),time/75),0,1);
    const steer=Math.max(3,9-wrong*1.5);ly+=(lane-ly)*Math.min(1,dt*steer);const v=go?lerp(3.1,4.8,prog):0;dist+=v*dt;const off=dist%1;
    const L=w<h*.8?w*.3:Math.min(w*.21,h*.3),yN=h*.97,vy=yN-1.8*L;HC=Math.max(3.3,yN/L*1.02);HS=HC>3.4?HC*.72:2.3;const LV=Math.max(4,Math.floor((HS-.12)/.56));
    const P=(X,d,Y=0)=>{const k=1/(1+Math.max(d,-.85));return[w/2+X*L*k,vy+(yN-vy)*k-Y*L*k]};
    const quad=(a,b,c,d,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill()};
    // back wall, ceiling, floor
    ctx.fillStyle='#24304f';ctx.fillRect(0,0,w,h);
    const bw0=P(-S,FAR+1,0),bw1=P(S,FAR+1,HC);const cg=ctx.createLinearGradient(0,0,0,vy);cg.addColorStop(0,'#1d2540');cg.addColorStop(1,'#34406a');ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);const c1=P(S,-.85,HC),c2=P(-S,-.85,HC);ctx.lineTo(bw1[0],bw1[1]);ctx.lineTo(bw0[0],bw1[1]);ctx.closePath();ctx.fill();
    quad([bw0[0],bw1[1]],[bw1[0],bw1[1]],[bw1[0],bw0[1]],[bw0[0],bw0[1]],'#a8343c');const bwW=bw1[0]-bw0[0],bwH=bw0[1]-bw1[1];
    ctx.fillStyle='#16224a';rr(ctx,bw0[0]+bwW*.3,bw1[1]+bwH*.2,bwW*.4,bwH*.45,bwW*.03);ctx.fill();ctx.fillStyle='#f4f8ff';ctx.fillRect(bw0[0]+bwW*.3,bw1[1]+bwH*.55,bwW*.4,bwH*.1);ctx.fillStyle='#f6ecd8';ctx.fillRect(bw0[0]+bwW*.495,bw1[1]+bwH*.2,bwW*.01,bwH*.45);ctx.fillRect(bw0[0]+bwW*.3,bw1[1]+bwH*.42,bwW*.4,bwW*.01);
    ctx.fillStyle='#f2c14e';ctx.font=`700 ${Math.max(6,bwH*.12)}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('HOLIDAY TREATS',w/2,bw1[1]+bwH*.1);
    for(let k=FAR;k>=-1;k--){const d0=k-off,d1=d0+1;for(let c=0;c<7;c++){const X0=-S+c*S*2/7,X1=X0+S*2/7;const alt=(c+k+Math.floor(dist))%2;quad(P(X0,d0),P(X1,d0),P(X1,d1),P(X0,d1),alt?'#f3ead8':'#d2e6e4')}}
    // shelves, both sides, far to near
    for(let k=FAR;k>=-1;k--){const d0=k-off,d1=d0+1,id=k+Math.floor(dist);for(const sg of[-1,1]){const X=sg*S,r=seeded(((id*2+(sg>0?1:0))%100000+100000)*7+3);r();
      quad(P(X,d0,0),P(X,d1,0),P(X,d1,HS),P(X,d0,HS),'#e8dcc6');
      quad(P(X,d0,HS),P(X,d1,HS),P(X,d1,HC),P(X,d0,HC),'#2c5a4a');
      for(let lv=0;lv<LV;lv++){const y0=.12+lv*.56,tags=[];for(let b=0;b<3;b++){const da=d0+b/3+.03,db=d0+(b+1)/3-.03,bh=.3+r()*.16,col=PAL[(r()*PAL.length)|0],ty=r();
         if(ty<.45){quad(P(X,da,y0),P(X,db,y0),P(X,db,y0+bh),P(X,da,y0+bh),col);quad(P(X,da,y0+bh*.35),P(X,db,y0+bh*.35),P(X,db,y0+bh*.7),P(X,da,y0+bh*.7),'rgba(255,255,255,.75)');const c=P(X,(da+db)/2,y0+bh*.52),cr=L*.045/(1+Math.max((da+db)/2,0));ctx.fillStyle=col;ctx.beginPath();ctx.arc(c[0],c[1],cr,0,6.283);ctx.fill()}
         else if(ty<.75){for(let q=0;q<2;q++){const a=da+(db-da)*q/2+.02,bb=da+(db-da)*(q+1)/2-.02,m=(a+bb)/2,nw=(bb-a)*.18;quad(P(X,a,y0),P(X,bb,y0),P(X,bb,y0+bh*.62),P(X,a,y0+bh*.62),col);quad(P(X,m-nw,y0+bh*.62),P(X,m+nw,y0+bh*.62),P(X,m+nw,y0+bh*.95),P(X,m-nw,y0+bh*.95),col);quad(P(X,m-nw,y0+bh*.95),P(X,m+nw,y0+bh*.95),P(X,m+nw,y0+bh*1.05),P(X,m-nw,y0+bh*1.05),'#f2c14e');quad(P(X,a,y0+bh*.2),P(X,bb,y0+bh*.2),P(X,bb,y0+bh*.45),P(X,a,y0+bh*.45),'rgba(255,250,235,.85)')}}
         else{for(let q=0;q<3;q++){const a=da+(db-da)*q/3+.01,bb=da+(db-da)*(q+1)/3-.01,ch=bh*.55;quad(P(X,a,y0),P(X,bb,y0),P(X,bb,y0+ch),P(X,a,y0+ch),col);quad(P(X,a,y0+ch*.3),P(X,bb,y0+ch*.3),P(X,bb,y0+ch*.65),P(X,a,y0+ch*.65),'rgba(255,255,255,.6)');quad(P(X,a,y0+ch*.88),P(X,bb,y0+ch*.88),P(X,bb,y0+ch),P(X,a,y0+ch),'#c8ccd6')}}
         if(r()<.3)tags.push([(da+db)/2,r()<.35?'#ffe14a':'#ffffff'])}
       quad(P(X,d0,y0),P(X,d1,y0),P(X-sg*.28,d1,y0),P(X-sg*.28,d0,y0),'#f7f1e4');quad(P(X-sg*.28,d0,y0),P(X-sg*.28,d1,y0),P(X-sg*.28,d1,y0-.06),P(X-sg*.28,d0,y0-.06),lv%2?'#c62f3a':'#2f6b45');tags.forEach(([m,tc])=>quad(P(X-sg*.29,m-.06,y0+.01),P(X-sg*.29,m+.06,y0+.01),P(X-sg*.29,m+.06,y0-.07),P(X-sg*.29,m-.06,y0-.07),tc))}
      const a=P(X,d0,0),b=P(X,d0,HS);ctx.strokeStyle='#b9a888';ctx.lineWidth=Math.max(1,L*.03/(1+Math.max(d0,0)));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
      // garland and baubles along the shelf tops
      ctx.strokeStyle='#2f7a4a';ctx.lineWidth=Math.max(1.5,L*.07/(1+Math.max(d0,0)));ctx.beginPath();for(let j=0;j<=6;j++){const dd=d0+j/6,p=P(X,dd,HS+.12-Math.sin(j/6*Math.PI)*.18);j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke();
      const bp=P(X,d0+.5,HS-.08),br=L*.07/(1+Math.max(d0+.5,0));ctx.fillStyle=(id%3===0)?'#f2c14e':(id%3===1)?'#d23b3b':'#5aa8ff';ctx.beginPath();ctx.arc(bp[0],bp[1],br,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(bp[0]-br*.3,bp[1]-br*.3,br*.3,0,6.283);ctx.fill()}
     if(id%2===0){const l0=P(-.7,d0+.3,HC-.01),l1=P(.7,d0+.3,HC-.01),l2=P(.7,d0+.7,HC-.01),l3=P(-.7,d0+.7,HC-.01);quad(l0,l1,l2,l3,'#fff6dc')}
     if(id%3===0&&d0>-.5)for(const sg of[-1,1]){const q=P(sg*(S-.35),d0+.5,HS);pineV(ctx,q[0],q[1],L*.6/(1+Math.max(d0+.5,0)),'#17503a','#3d8f5e','#f4f8ff')}
     if(id%3===1&&d0>-.3){ctx.strokeStyle='#e8c050';ctx.lineWidth=Math.max(1.5,L*.05/(1+Math.max(d0,0)));ctx.beginPath();for(let j=0;j<=12;j++){const q=P(-S+2*S*j/12,d0,HS+.55-Math.sin(j/12*Math.PI)*.4);j?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();for(let j=1;j<12;j+=2){const q=P(-S+2*S*j/12,d0,HS+.5-Math.sin(j/12*Math.PI)*.4);ctx.fillStyle=['#e8404a','#5aa8ff','#4ad07a'][j%3];ctx.beginPath();ctx.arc(q[0],q[1],L*.035/(1+Math.max(d0,0)),0,6.283);ctx.fill()}}
     if(id%4===2&&d0>.6){const dd=d0+.5,k=1/(1+dd),c=P(0,dd,HC-.75),sw=1.5*L*k,sh=.42*L*k,tp=P(0,dd,HC)[1];ctx.strokeStyle='rgba(220,220,230,.6)';ctx.lineWidth=Math.max(1,L*k*.012);ctx.beginPath();ctx.moveTo(c[0]-sw*.35,tp);ctx.lineTo(c[0]-sw*.35,c[1]-sh/2);ctx.moveTo(c[0]+sw*.35,tp);ctx.lineTo(c[0]+sw*.35,c[1]-sh/2);ctx.stroke();
      const SN=[['Cookies & Cocoa','#a8343c'],['Toys & Games','#2f6b45'],['Dairy','#3a6fb0'],['Fresh Fruit','#d0692a'],['Bakery','#8a5a32'],['Frozen Treats','#2f9a9a']][((id/4|0)%6+6)%6];
      ctx.fillStyle=SN[1];rr(ctx,c[0]-sw/2,c[1]-sh/2,sw,sh,sh*.2);ctx.fill();ctx.strokeStyle='#f6ecd8';ctx.lineWidth=Math.max(1,sh*.06);rr(ctx,c[0]-sw/2+sh*.08,c[1]-sh/2+sh*.08,sw-sh*.16,sh-sh*.16,sh*.15);ctx.stroke();
      if(sh>9){ctx.fillStyle='#fffaf0';ctx.font=`700 ${sh*.4}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(SN[0],c[0],c[1]+sh*.02)}}
     if(id%5===0&&d0>.5){const p=P(0,d0+.5,HC-.55),s=L*.6/(1+d0+.5);ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p[0],p[1]-s*.5);ctx.lineTo(p[0],P(0,d0+.5,HC)[1]);ctx.stroke();ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(Math.sin(T+id)*.15);img(ctx,'snowflake',0,0,s*.9);ctx.restore()}}
    const hz=ctx.createRadialGradient(w/2,vy+(yN-vy)*.06,0,w/2,vy+(yN-vy)*.06,L*1.6);hz.addColorStop(0,'rgba(255,236,200,.35)');hz.addColorStop(1,'rgba(255,236,200,0)');ctx.fillStyle=hz;ctx.fillRect(0,0,w,h);
    // shoppingitems roll toward the cart
    if(go){spawnT-=dt;if(spawnT<=0){spawnT=lerp(1.05,.62,prog);const need=list.filter(k=>!got.has(k)),others=keys.filter(k=>!list.includes(k));const l1=(R()*3)|0;
      const k1=(R()<.55&&need.length)?pick(need):pick(others);items.push({k:k1,lane:l1,d:FAR});if(prog>.25&&R()<.45){const l2=(l1+1+((R()*2)|0))%3;items.push({k:list.includes(k1)?pick(others):(need.length?pick(need):pick(others)),lane:l2,d:FAR})}}}
    bump=Math.max(0,bump-dt);const cX=lerp(LX[0],LX[2],ly/2)+(bump>0?Math.sin(T*50)*.03:0),cartP=P(cX,.3,0),cTop=P(cX,.3,1.45);
    for(let i=items.length-1;i>=0;i--){const it=items[i];it.d-=v*dt;
     if(it.d<1.25&&it.d>.4&&Math.abs(it.lane-ly)<.5){items.splice(i,1);const sy=cTop[1];if(list.includes(it.k)&&!got.has(it.k)){cnt[it.k]++;if(cnt[it.k]>=qty[it.k])got.add(it.k);if(!(window.SFXB&&SFXB.play('7B'))){sfx.good();sfx.note(660+got.size*80,.15);}fx.add(cartP[0],sy,`${GROC[it.k]} ${cnt[it.k]}/${qty[it.k]}`,'#dff7e2');say={t:T,s:pick(['Got it!','Yes, '+GROC[it.k].toLowerCase()+'!','Check!'])}}
      else if(list.includes(it.k)){sfx.pop();fx.add(cartP[0],sy,'Already got it','#fff3c4')}
      else{wrong++;lives--;bump=.4;if(!(window.SFXB&&SFXB.play('7C'))){sfx.bad();noiseS(.25,.2,'lowpass',500);}fx.add(cartP[0],sy,'Not on the list!','#ffd0d0');say={t:T,s:pick(['Oops!','Who wanted '+GROC[it.k].toLowerCase()+'?','That’s not on the list!'])}}continue}
     if(it.d<-.8)items.splice(i,1)}
    items.slice().sort((a,b)=>b.d-a.d).forEach(it=>{const p=P(LX[it.lane],it.d,0),s=L*.95/(1+Math.max(it.d,-.5));ctx.fillStyle='rgba(40,40,70,.22)';ctx.beginPath();ctx.ellipse(p[0],p[1],s*.4,s*.08,0,0,6.283);ctx.fill();grocery(ctx,it.k,p[0],p[1]-s*.45+Math.sin(T*4+it.d)*s*.03,s)});
    {const cx=cX,j=go?Math.abs(Math.sin(T*16))*.012:0,B0=.12,B1=1.12,yb=.55+j,yt=1.05+j,wn=.48,wf=.4,p=(x,d,y)=>P(cx+x,d,y),k0=L/(1+B0),lw=Math.max(1,k0*.01);
     const line=(a,b,col,w2)=>{ctx.strokeStyle=col;ctx.lineWidth=w2;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()};
     const grid=(A,B,Cc,D,nu,nv,col,w2)=>{ctx.strokeStyle=col;ctx.lineWidth=w2;ctx.beginPath();for(let i=0;i<=nu;i++){const t=i/nu;ctx.moveTo(lerp(A[0],B[0],t),lerp(A[1],B[1],t));ctx.lineTo(lerp(D[0],Cc[0],t),lerp(D[1],Cc[1],t))}for(let i=0;i<=nv;i++){const t=i/nv;ctx.moveTo(lerp(A[0],D[0],t),lerp(A[1],D[1],t));ctx.lineTo(lerp(B[0],Cc[0],t),lerp(B[1],Cc[1],t))}ctx.stroke()};
     quad(p(-wn,B0,0),p(wn,B0,0),p(wf,B1,0),p(-wf,B1,0),'rgba(30,30,60,.12)');
     for(const [x,d] of[[-wf*.9,B1-.05],[wf*.9,B1-.05],[-wn*.9,B0+.05],[wn*.9,B0+.05]]){const q=p(x,d,.06),r=L*.065/(1+d);ctx.fillStyle='#9aa2ae';ctx.fillRect(q[0]-r*.15,q[1]-r*1.7,r*.3,r*.9);ctx.fillStyle='#2a2a33';ctx.beginPath();ctx.ellipse(q[0],q[1],r*.5,r,0,0,6.283);ctx.fill()}
     const rk=[p(-wn*.9,B0+.05,.18),p(wn*.9,B0+.05,.18),p(wf*.9,B1-.05,.18),p(-wf*.9,B1-.05,.18)];quad(...rk,'rgba(150,160,178,.3)');grid(rk[0],rk[1],rk[2],rk[3],6,5,'#8f98a8',lw);
     for(const [x,d,xx,dd] of[[-wn,B0,-wn*.9,B0+.05],[wn,B0,wn*.9,B0+.05],[-wf,B1,-wf*.9,B1-.05],[wf,B1,wf*.9,B1-.05]])line(p(x,d,yb),p(xx,dd,.1),'#8f98a8',Math.max(1.5,L*.02/(1+d)));
     const NBL=p(-wn,B0,yb),NBR=p(wn,B0,yb),NTL=p(-wn,B0,yt),NTR=p(wn,B0,yt),FBL=p(-wf,B1,yb+.06),FBR=p(wf,B1,yb+.06),FTL=p(-wf,B1,yt),FTR=p(wf,B1,yt);
     quad(FBL,FBR,FTR,FTL,'rgba(200,210,228,.25)');grid(FBL,FBR,FTR,FTL,8,4,'#a3acbb',lw*.8);
     quad(NBL,NBR,FBR,FBL,'rgba(190,200,220,.35)');grid(NBL,NBR,FBR,FBL,8,7,'#a3acbb',lw*.8);
     const all=[...got,...Array(Math.min(wrong,3)).fill('brush')];all.forEach((kk,i)=>{const d=lerp(B1-.22,B0+.3,(i%4)/3),x=(((i*3)%5)/4-.5)*wn*1.1,q=p(x,d,yb+.08),s2=L*.42/(1+d);grocery(ctx,kk,q[0],q[1]-s2*.3,s2)});
     quad(NBL,FBL,FTL,NTL,'rgba(200,210,228,.18)');grid(NBL,FBL,FTL,NTL,10,4,'#b3bccb',lw);
     quad(NBR,FBR,FTR,NTR,'rgba(200,210,228,.18)');grid(NBR,FBR,FTR,NTR,10,4,'#b3bccb',lw);
     quad(NBL,NBR,NTR,NTL,'rgba(200,210,228,.22)');grid(NBL,NBR,NTR,NTL,9,4,'#b3bccb',lw);
     ctx.strokeStyle='#dfe4ec';ctx.lineWidth=Math.max(2,k0*.022);ctx.beginPath();[NTL,NTR,FTR,FTL,NTL].forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();
     const HL=p(-wn*1.03,B0-.26,yt+.2),HR=p(wn*1.03,B0-.26,yt+.2);line(NTL,HL,'#c4cbd6',Math.max(2,k0*.022));line(NTR,HR,'#c4cbd6',Math.max(2,k0*.022));
     ctx.lineCap='round';line(HL,HR,'#c62f3a',Math.max(5,k0*.08));ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(1,k0*.02);ctx.beginPath();ctx.moveTo(HL[0],HL[1]-k0*.022);ctx.lineTo(HR[0],HR[1]-k0*.022);ctx.stroke();ctx.lineCap='butt';
     for(const t of[.27,.73]){const m=[lerp(HL[0],HR[0],t),lerp(HL[1],HR[1],t)],r=k0*.08;ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.ellipse(m[0],m[1]+r*.25,r*1.1,r*.85,0,0,6.283);ctx.fill();ctx.fillStyle='#f4f8ff';rr(ctx,m[0]-r*1.05,m[1]+r*.85,r*2.1,r*.65,r*.3);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.ellipse(m[0]-r*.35,m[1],r*.4,r*.22,0,0,6.283);ctx.fill()}}
    if(say&&T-say.t<1.4)bubble(ctx,cTop[0],cTop[1],say.s,clamp(U*.032,13,24),clamp((1.4-(T-say.t))*3,0,1));
    const lw=clamp(U*.055,28,52);list.forEach((k,i)=>{const x=U*.02+lw*.6+i*lw*1.15,y=U*.02+lw*.6;ctx.fillStyle='rgba(255,250,238,.95)';rr(ctx,x-lw*.55,y-lw*.55,lw*1.1,lw*1.1,lw*.2);ctx.fill();if(got.has(k)){grocery(ctx,k,x,y,lw*.8);ctx.strokeStyle='#2f8a4f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-lw*.3,y);ctx.lineTo(x-lw*.05,y+lw*.25);ctx.lineTo(x+lw*.35,y-lw*.3);ctx.stroke()}else if(cnt[k]>0){grocery(ctx,k,x,y-lw*.08,lw*.62);text(ctx,`${cnt[k]}/${qty[k]}`,x,y+lw*.36,lw*.32,'#a8232f','#fff')}else text(ctx,'?',x,y,lw*.6,'#a8232f','#fff')});
    heartsHUD(ctx,w-U*.05-U*.035*2.6,U*.06,U*.035,lives);
    fx.draw(ctx,dt,U/100);readyGo(ctx,w,h,T);api.score(`Found ${got.size} of 5 · ${Math.floor(time)}s`);
    if(T>1.6&&T<5){ctx.globalAlpha=clamp(5-T,0,1);text(ctx,'Tap left, middle or right (or the arrows) to steer',w/2,h*.55,clamp(U*.032,14,28));ctx.globalAlpha=1}
    if(!done&&(got.size>=5||time>100||lives<=0)){done=true;if(got.size>=5)sfx.win()}
    if(done){fin+=dt;if(fin>1&&fin-dt<=1){const all=got.size>=5;api.end({stars:!all?1:wrong===0&&time<70?3:wrong<=1?2:1,title:all?'Shopping done!':lives<=0?'The cart’s too full!':'Time to head home',text:all?`You found everything on the list in <b>${Math.round(time)}</b> seconds${wrong?`, with ${wrong} extra thing${wrong>1?'s':''} sneaking into the cart`:', and nothing extra'}!`:lives<=0?`Too many extras jumped in! You found <b>${got.size}</b> of the 5 things on the list.`:`You found <b>${got.size}</b> of the 5 things on the list.`})}}});}
 }};

/* ===================== Door 21: Stocking Slingshot ===================== */
function cat(ctx,x,y,s,awake,t){ctx.save();ctx.translate(x,y);ctx.fillStyle='#4a4048';ctx.beginPath();ctx.ellipse(0,-s*.25,s*.6,s*.3,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.arc(s*.5,-s*.38+(awake?-s*.15:0),s*.22,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(s*.34,-s*.5+(awake?-s*.15:0));ctx.lineTo(s*.4,-s*.72+(awake?-s*.15:0));ctx.lineTo(s*.5,-s*.56+(awake?-s*.15:0));ctx.moveTo(s*.56,-s*.56+(awake?-s*.15:0));ctx.lineTo(s*.66,-s*.72+(awake?-s*.15:0));ctx.lineTo(s*.68,-s*.48+(awake?-s*.15:0));ctx.fill();
  ctx.strokeStyle='#4a4048';ctx.lineWidth=s*.1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-s*.55,-s*.2);ctx.quadraticCurveTo(-s*.9,-s*.1+Math.sin(t*2)*s*.08,-s*.7,s*.0);ctx.stroke();
  const ey=-s*.4+(awake?-s*.15:0);if(awake){ctx.fillStyle='#e8d84a';for(const dx of[.43,.58]){ctx.beginPath();ctx.arc(dx*s,ey,s*.05,0,6.283);ctx.fill()}}else{ctx.strokeStyle='#e8e0d0';ctx.lineWidth=s*.03;for(const dx of[.43,.58]){ctx.beginPath();ctx.arc(dx*s,ey,s*.04,.2,Math.PI-.2);ctx.stroke()}
   ctx.fillStyle='#fff';ctx.font=`600 ${s*.25}px Fredoka, sans-serif`;ctx.globalAlpha=.5+.5*Math.sin(t*2);ctx.fillText('z',s*.7,-s*.8-((t*.6)%1)*s*.3)}ctx.restore()}
function stockingShape(ctx,x,y,s,col,swing,name){ctx.save();ctx.translate(x,y);ctx.rotate(swing);ctx.lineJoin='round';
  ctx.strokeStyle='#5a3a1c';ctx.lineWidth=Math.max(1,s*.04);ctx.beginPath();ctx.moveTo(0,-s*.18);ctx.lineTo(0,0);ctx.stroke();
  const p=new Path2D();p.moveTo(-s*.28,0);p.lineTo(s*.28,0);p.lineTo(s*.28,s*.75);p.quadraticCurveTo(s*.3,s*1.05,s*.02,s*1.05);p.lineTo(-s*.42,s*1.05);p.quadraticCurveTo(-s*.62,s*1.0,-s*.55,s*.82);p.quadraticCurveTo(-s*.45,s*.7,-s*.28,s*.66);p.closePath();
  ctx.fillStyle=col;ctx.fill(p);ctx.save();ctx.clip(p);const g=ctx.createLinearGradient(-s*.5,0,s*.3,0);g.addColorStop(0,'rgba(255,240,220,.28)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(30,10,30,.28)');ctx.fillStyle=g;ctx.fillRect(-s,-s,s*2,s*3);
  ctx.fillStyle='rgba(255,250,240,.75)';for(const yy of[.42,.58])ctx.fillRect(-s,s*yy,s*2,s*.07);ctx.fillStyle='rgba(255,250,240,.55)';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(-s*.2+i*s*.11,s*.5,s*.025,0,6.283);ctx.fill()}ctx.restore();
  ctx.strokeStyle='rgba(32,26,30,.9)';ctx.lineWidth=Math.max(1.2,s*.035);ctx.stroke(p);
  const cuff=new Path2D();for(let i=0;i<=8;i++){const xx=-s*.34+i*s*.085;const yy=-s*.03+Math.sin(i*1.7)*s*.02;i?cuff.lineTo(xx,yy):cuff.moveTo(xx,yy)}for(let i=8;i>=0;i--){const xx=-s*.34+i*s*.085;cuff.lineTo(xx,s*.22+Math.sin(i*2.3)*s*.025)}cuff.closePath();
  ctx.fillStyle='#fbf6ec';ctx.fill(cuff);ctx.fillStyle='rgba(150,170,210,.4)';ctx.fillRect(-s*.34,s*.15,s*.68,s*.08);ctx.stroke(cuff);
  ctx.fillStyle='#fbf6ec';ctx.beginPath();ctx.ellipse(-s*.47,s*.93,s*.12,s*.1,0,0,6.283);ctx.fill();ctx.stroke();
  if(name){ctx.fillStyle='#7a3b12';ctx.font=`700 ${s*.14}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,0,s*.1)}ctx.restore()}
function sleepyDeer(api,ctx,x,y,s,awake,t){const im=api.pic('reindeer-parts.png');if(!im.complete||!im.naturalWidth){cat(ctx,x,y,s,awake,t);return}
  const k=s/70;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle='rgba(90,110,160,.25)';ctx.beginPath();ctx.ellipse(-2,0,52,7,0,0,6.283);ctx.fill();
  ctx.drawImage(im,0,55,100,51,-50,-46,100,51);
  ctx.save();ctx.translate(30,-30);ctx.rotate(awake?-.25+Math.sin(t*20)*.08:.15+Math.sin(t*1.2)*.04);ctx.drawImage(im,152,2,60,70,-22,-62,60,70);ctx.restore();
  if(!awake){ctx.fillStyle='rgba(60,70,110,.8)';ctx.font='600 16px Fredoka, sans-serif';const z=(t*.6)%1;ctx.globalAlpha=1-z;ctx.fillText('z',50+z*14,-70-z*26);ctx.globalAlpha=1}ctx.restore()}
GAMES[21]={title:'Stocking Slingshot',type:'Aim',icon:'stocking',startLabel:'Start flinging',againLabel:'Fling again',
 how:'The stockings are hung on a garland outside the cottage, and the presents are down in the snow! Pull back on the present to aim, then let go to fling it into a stocking. Land one right in the middle for a SWISH bonus. Watch out for the sleepy reindeer. Take turns, 10 presents. (On a remote: arrows aim, OK flings.)',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),bg=api.pic('day.jpg');
  const COLS=['#c62f3a','#2f7a4a','#3e7fd0','#c62f3a','#2f7a4a'];let T=0,shot=0,SHOTS=10,pts=0,swish=0,proj=null,drag=null,aimA=-.85,aimP=.6,keyAim=false,done=false,fin=0,catAwake=0,catX=.5,catDir=1,landed=[];
  const cam=()=>{const w=C.w,h=C.h,s=h>w?Math.min(w/360,h/560):Math.min(w/640,h/560);let cx=h>w?1840:1880,cy=h>w?1250:1215;const hw=w/2/s,hh=h/2/s;cx=clamp(cx,hw,2752-hw);cy=clamp(cy,hh,1536-hh);return{s,cx,cy,X:x=>(x-cx)*s+w/2,Y:y=>(y-cy)*s+h/2}};
  // the garland is strung between the two lamp posts in the painting
  const ropeL=[1606,1062],ropeR=[2142,1166];const ropeAt=t=>[lerp(ropeL[0],ropeR[0],t),lerp(ropeL[1],ropeR[1],t)+Math.sin(t*Math.PI)*70];
  const geo=()=>{const w=C.w,h=C.h,u=Math.min(w,h)/100,c=cam();const S=clamp(c.s*46,28,90);const st=[.2,.37,.54,.71,.86].map(t=>{const [x,y]=ropeAt(t);return{x:c.X(x),y:c.Y(y)+S*.18}}).filter(s=>s.x>S*.4&&s.x<w-S*.4).slice(0,4);
   const floorY=Math.min(h-u*3,c.Y(1455));return{w,h,u,c,S,st,floorY,launch:{x:Math.max(w*.1,c.X(1640)),y:floorY-S*.35*6/1.8*.55}}};
  const swingOf=(i)=>shot>=3&&(i===1||i===3)?Math.sin(T*(i===1?1.6:2.1))*(.25+Math.min(.2,shot*.02)):Math.sin(T*.8+i)*.03;
  const fire=(vx,vy)=>{const g=geo();proj={x:g.launch.x,y:g.launch.y,vx,vy,rot:0,wrap:pick(WRAPS),t:0,dead:0};sfx.note(520,.15);shot++};
  api.on(C.c,'pointerdown',e=>{if(proj||done||T<1.6)return;keyAim=false;const [px,py]=C.pos(e);drag={x0:px,y0:py,x:px,y:py};C.c.setPointerCapture&&C.c.setPointerCapture(e.pointerId)});
  api.on(C.c,'pointermove',e=>{if(!drag)return;const [px,py]=C.pos(e);drag.x=px;drag.y=py});
  const pull=()=>{const g=geo();const dx=drag.x0-drag.x,dy=drag.y0-drag.y;const L=Math.hypot(dx,dy),M=g.u*24;const k=Math.min(1,L/M);return{dx:dx/(L||1)*k,dy:dy/(L||1)*k,k}};
  const vel=(nx,ny,k)=>{const g=geo();const V=g.u*(52+k*58);return[nx*V,ny*V]};
  api.on(C.c,'pointerup',()=>{if(!drag)return;const p=pull();drag=null;if(p.k<.12)return;const [vx,vy]=vel(p.dx/p.k||0,p.dy/p.k||0,p.k);fire(vx,vy)});
  api.key((e,down)=>{if(!down)return['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key);keyAim=true;
   if(e.key==='ArrowLeft'){aimA=clamp(aimA-.05,-1.45,-.1);return true}if(e.key==='ArrowRight'){aimA=clamp(aimA+.05,-1.45,-.1);return true}if(e.key==='ArrowUp'){aimP=clamp(aimP+.05,.15,1);return true}if(e.key==='ArrowDown'){aimP=clamp(aimP-.05,.15,1);return true}
   if((e.key==='Enter'||e.key===' ')&&!proj&&!done&&T>1.6){const [vx,vy]=vel(Math.cos(aimA),Math.sin(aimA),aimP);fire(vx,vy);return true}});
  api.loop(dt=>{const g=geo(),{w,h,u,floorY,S,c}=g;T+=dt;
   if(!bg.complete||!bg.naturalWidth){ctx.fillStyle='#cfdcf0';ctx.fillRect(0,0,w,h)}else ctx.drawImage(bg,c.cx-w/2/c.s,c.cy-h/2/c.s,w/c.s,h/c.s,0,0,w,h);
   // the garland rope between the lamp posts
   ctx.lineCap='round';ctx.strokeStyle='#26493a';ctx.lineWidth=Math.max(4,c.s*14);ctx.beginPath();for(let k=0;k<=30;k++){const [x,y]=ropeAt(k/30);k?ctx.lineTo(c.X(x),c.Y(y)):ctx.moveTo(c.X(x),c.Y(y))}ctx.stroke();ctx.strokeStyle='rgba(28,30,40,.6)';ctx.lineWidth=Math.max(1,c.s*2.5);ctx.stroke();
   ctx.strokeStyle='#3d6e55';ctx.lineWidth=Math.max(2,c.s*5);for(let k=0;k<60;k++){const [x,y]=ropeAt(k/60);const X=c.X(x),Y=c.Y(y);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+Math.cos(k*2.1)*c.s*10,Y+Math.sin(k*2.1)*c.s*8);ctx.stroke()}
   for(let k=1;k<30;k+=2){const [x,y]=ropeAt(k/30);ctx.fillStyle=['#e8404a','#f6c945','#fffaf0'][k%3];ctx.beginPath();ctx.arc(c.X(x),c.Y(y)+c.s*4,Math.max(2,c.s*5),0,6.283);ctx.fill();ctx.strokeStyle='rgba(28,30,40,.6)';ctx.lineWidth=1;ctx.stroke()}
   // the sleepy reindeer wanders across the snow
   if(shot>=5&&!catAwake){catX+=catDir*dt*.03;if(catX>.62||catX<.36)catDir*=-1}catAwake=Math.max(0,catAwake-dt);const catPX=w*catX,catPY=floorY-u*1;sleepyDeer(api,ctx,catPX,catPY,S*1.3,catAwake>0,T);
   g.st.forEach((s,i)=>{const sw=swingOf(i);s.sw=sw;stockingShape(ctx,s.x,s.y,S,COLS[i],sw,'')});
   landed.forEach(l=>{l.t+=dt});
   const L=g.launch;let aim=null;if(drag){const p=pull();aim={nx:p.dx/(p.k||1),ny:p.dy/(p.k||1),k:p.k}}else if(keyAim&&!proj){aim={nx:Math.cos(aimA),ny:Math.sin(aimA),k:aimP}}
   // a forked-branch slingshot stuck in the snow
   const v=S/18;ctx.lineCap='round';ctx.strokeStyle='#5a3a24';ctx.lineWidth=v*1.4;ctx.beginPath();ctx.moveTo(L.x,floorY+v*2);ctx.lineTo(L.x,L.y+v*1);ctx.lineTo(L.x-v*3,L.y-v*2.5);ctx.moveTo(L.x,L.y+v*1);ctx.lineTo(L.x+v*3,L.y-v*2.5);ctx.stroke();ctx.strokeStyle='rgba(28,30,40,.8)';ctx.lineWidth=Math.max(1,v*.25);ctx.stroke();
   ctx.fillStyle='#f5f8fd';ctx.beginPath();ctx.ellipse(L.x,floorY+v*1.5,v*4,v*1.2,0,0,6.283);ctx.fill();
   const px=aim?L.x-aim.nx*aim.k*v*10:L.x,py=aim?L.y-aim.ny*aim.k*v*10:L.y;ctx.strokeStyle='#c62f3a';ctx.lineWidth=v*.5;ctx.beginPath();ctx.moveTo(L.x-v*3,L.y-v*2.5);ctx.lineTo(px,py);ctx.lineTo(L.x+v*3,L.y-v*2.5);ctx.stroke();
   if(!proj&&!done)present(ctx,px,py,S*.62,S*.52,WRAPS[shot%WRAPS.length][0],WRAPS[shot%WRAPS.length][1],0);
   if(aim&&aim.k>.1){const [vx,vy]=vel(aim.nx,aim.ny,aim.k);for(let i=1;i<9;i++){const t=i*.06;const x=L.x+vx*t,y=L.y+vy*t+.5*u*130*t*t;ctx.fillStyle=`rgba(255,248,220,${1-i/9})`;ctx.strokeStyle=`rgba(40,40,60,${(1-i/9)*.5})`;ctx.beginPath();ctx.arc(x,y,u*.7,0,6.283);ctx.fill();ctx.stroke()}}
   if(proj){const p=proj;p.t+=dt;const py0=p.y;if(!p.dead){p.vy+=u*130*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=dt*5;
     if(p.vy>0)g.st.forEach((s,i)=>{const top=s.y+S*.02;if(py0<top&&p.y>=top){const mx=s.x+Math.sin(s.sw||0)*S*.05,d=Math.abs(p.x-mx);if(d<S*.3){p.dead=1;p.inS=i;const sw=d<S*.1;pts+=sw?2:1;if(sw)swish++;sfx.good();if(sw)sfx.note(1320,.3);fx.add(mx,top-S*.3,sw?'SWISH! +2':'+1',sw?'#ffe27a':'#fff3c4');landed.push({i,t:0})}}});
     if(!p.dead&&Math.abs(p.x-catPX)<S*.8&&p.y>catPY-S*.9&&p.y<catPY){p.vy=-Math.abs(p.vy)*.5;p.vx*=-.4;catAwake=1.6;sfx.note(300,.15);sfx.note(240,.2);fx.add(catPX,catPY-S*1.2,'Hrmph!','#fff3c4')}
     if(p.y>floorY&&p.vy>0){p.vy*=-.3;p.vx*=.5;if(Math.abs(p.vy)<u*8){p.dead=2}}
     if(p.x>w+S||p.x<-S)p.dead=2;
     if(p.y<-S*3)p.vy=Math.abs(p.vy)*.2}
    if(p.dead===1){p.t2=(p.t2||0)+dt;const s=g.st[p.inS];if(p.t2>.35)proj=null;else present(ctx,s.x,s.y+S*.2+p.t2*S*.8,S*.36*(1-p.t2*1.5),S*.3*(1-p.t2*1.5),p.wrap[0],p.wrap[1],p.rot)}
    else{present(ctx,p.x,p.y,S*.62,S*.52,p.wrap[0],p.wrap[1],p.rot);if(p.dead===2){p.t3=(p.t3||0)+dt;if(p.t3>.5){proj=null;sfx.bad()}}}}
   landed=landed.filter(l=>l.t<.6);
   ctx.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<30;i++){const x=(i*97.3+T*10*(1+i%3))%w,y=(i*53.1+T*26*(1+i%2))%h;ctx.beginPath();ctx.arc(x,y,1+i%2,0,6.283);ctx.fill()}
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Present ${Math.min(shot+(proj?0:1),SHOTS)} of ${SHOTS} · ${pts} points`);
   if(T>1.6&&T<5&&shot===0&&!drag){ctx.globalAlpha=clamp(5-T,0,1);text(ctx,'Pull back on the present, then let go!',w*.5,h*.1,clamp(u*3.4,14,28));ctx.globalAlpha=1}
   if(!done&&shot>=SHOTS&&!proj){done=true}
   if(done){fin+=dt;if(fin>.5&&fin-dt<=.5)api.end({stars:pts>=11?3:pts>=5?2:1,title:pts>=11?'Stocking superstars!':'Stockings stuffed!',text:`You scored <b>${pts}</b> points with ${swish} perfect swish${swish===1?'':'es'}.`})}});
 }};

/* ===================== Spare: Word Scramble (was door 5, then 22; Hudson dropped it Nov 30) ===================== */
SPARE_GAMES['Word Scramble']={title:'Word Scramble',type:'Puzzle',icon:'candy',
 how:'The letters are all mixed up! Look at the picture and tap the letters in the right order to spell the word. Stuck? Press Hint.',
 start(api){const sparkleOn=GKIT.sparkleOn||(()=>{});const words=[['TREE','tree'],['STAR','star'],['BELL','bell'],['GIFT','gift'],['HOLLY','holly'],['CANDLE','candle'],['MITTEN','mitten'],['COOKIE','cookie'],['SNOWMAN','snowman'],['STOCKING','stocking'],['REINDEER','reindeer']];
  const list=shuffle(words).slice(0,8).sort((a,b)=>a[0].length-b[0].length);let k=0,solved=0;
  const wrap=el('div','pz');api.stage.append(wrap);
  function round(){wrap.innerHTML='';const [word,icon]=list[k];api.score(`Word ${k+1} of ${list.length}`);
   let letters;do{letters=shuffle(word.split(''))}while(letters.join('')===word);
   const pic=el('img');pic.src=ICON(icon);pic.alt='';pic.style.width='clamp(80px,22vmin,200px)';
   const slots=el('div','slots'),tiles=el('div','tiles');const fill=[];
   word.split('').forEach((_,i)=>{const s=el('button','slot');s.type='button';s.setAttribute('aria-label','Letter '+(i+1));s.onclick=()=>{if(fill[i]){fill[i].t.classList.remove('used');fill[i]=null;s.textContent='';s.classList.remove('full')}};slots.append(s)});
   const tileEls=letters.map(L=>{const t=el('button','ltile',L);t.type='button';t.onclick=()=>place(t,L);tiles.append(t);return t});
   function place(t,L){const idx=[...Array(word.length).keys()].find(ii=>!fill[ii]);if(idx==null)return;fill[idx]={t,L};t.classList.add('used');slots.children[idx].textContent=L;slots.children[idx].classList.add('full');sfx.tick();check()}
   function check(){if(fill.filter(Boolean).length<word.length)return;const guess=fill.map(f=>f.L).join('');
    if(guess===word){slots.classList.add('ok');sfx.good();sparkleOn(slots);solved++;api.later(next,1100)}
    else{slots.classList.remove('shake');void slots.offsetWidth;slots.classList.add('shake');sfx.bad();api.later(()=>{fill.forEach((f,i)=>{if(f&&f.L!==word[i]){f.t.classList.remove('used');fill[i]=null;slots.children[i].textContent='';slots.children[i].classList.remove('full')}})},500)}}
   const hint=api.btn('Hint','ghost small',()=>{const i=[...Array(word.length).keys()].find(ii=>!fill[ii]||fill[ii].L!==word[ii]);if(i==null)return;if(fill[i]){fill[i].t.classList.remove('used');fill[i]=null}
     const t=tileEls.find(t=>!t.classList.contains('used')&&t.textContent===word[i]);if(!t)return;fill[i]={t,L:word[i]};t.classList.add('used');slots.children[i].textContent=word[i];slots.children[i].classList.add('full');check()});
   const skip=api.btn('Skip','ghost small',()=>{slots.querySelectorAll('.slot').forEach((s,i)=>s.textContent=word[i]);api.later(next,900)});
   const row=el('div','grow');row.append(hint,skip);wrap.append(pic,slots,tiles,row);setTimeout(()=>tileEls[0].focus({preventScroll:true}),50)}
  function next(){k++;if(k>=list.length)api.end({stars:solved>=7?3:solved>=4?2:1,title:'Super spellers!',text:`You unscrambled <b>${solved}</b> of ${list.length} words.`});else round()}
  round()}};

/* ===================== Door 22: Reindeer Bake-Off (Hudson's idea) ===================== */
function rrp(p,x,y,w,h,r){r=Math.min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()}
const CK_SHAPES=['round','star','tree','man'];const CK_PATH={};
function ckPath(shape){if(CK_PATH[shape])return CK_PATH[shape];const p=new Path2D(),S=100;
 if(shape==='round'){p.arc(0,0,S*.95,0,6.283)}
 else if(shape==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?S*.52:S*1.05;i?p.lineTo(Math.cos(a)*q,Math.sin(a)*q+S*.06):p.moveTo(Math.cos(a)*q,Math.sin(a)*q+S*.06)}p.closePath()}
 else if(shape==='tree'){const P=[[0,-1],[.42,-.46],[.24,-.46],[.64,.08],[.4,.08],[.84,.62],[-.84,.62],[-.4,.08],[-.64,.08],[-.24,-.46],[-.42,-.46]];P.forEach(([x,y],i)=>i?p.lineTo(x*S,y*S):p.moveTo(x*S,y*S));p.closePath();rrp(p,-S*.17,S*.55,S*.34,S*.4,S*.06)}
 else{p.arc(0,-S*.62,S*.34,0,6.283);const q=new Path2D();rrp(q,-S*.34,-S*.38,S*.68,S*.78,S*.24);p.addPath(q);const a=new Path2D();rrp(a,-S*.8,-S*.32,S*1.6,S*.28,S*.14);p.addPath(a);
  const leg=new Path2D();rrp(leg,-S*.14,0,S*.28,S*.62,S*.14);p.addPath(leg,new DOMMatrix().translate(-S*.2,S*.28).rotate(14));p.addPath(leg,new DOMMatrix().translate(S*.2,S*.28).rotate(-14))}
 return CK_PATH[shape]=p}
const ckHit=(()=>{let hc=null;return(shape,nx,ny)=>{if(!hc)hc=document.createElement('canvas').getContext('2d');return hc.isPointInPath(ckPath(shape),nx*100,ny*100)}})();
const doughCol=(b,k=0)=>{const m=(a,c)=>Math.round(lerp(a,c,b)*(1+k));return`rgb(${m(242,206)},${m(221,138)},${m(176,70)})`};
const ICING={white:'#fffaf0',red:'#d8343f',green:'#2f8a52',pink:'#f49ab8'};
function drawDecor(ctx,d,r){ctx.save();
 if(d.t==='line'&&d.pts.length){ctx.lineCap='round';ctx.lineJoin='round';const path=()=>{ctx.beginPath();d.pts.forEach(([x,y],i)=>i?ctx.lineTo(x*r,y*r):ctx.moveTo(x*r,y*r));if(d.pts.length===1)ctx.lineTo(d.pts[0][0]*r+.1,d.pts[0][1]*r)};
  path();ctx.strokeStyle='rgba(60,30,10,.25)';ctx.lineWidth=r*.1;ctx.translate(0,r*.012);ctx.stroke();ctx.translate(0,-r*.012);path();ctx.strokeStyle=ICING[d.col];ctx.lineWidth=r*.085;ctx.stroke();ctx.translate(-r*.012,-r*.016);path();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=r*.025;ctx.stroke()}
 else if(d.t==='spr'){d.s.forEach(([x,y,a,c])=>{ctx.save();ctx.translate(x*r,y*r);ctx.rotate(a);ctx.fillStyle=c;rr(ctx,-r*.045,-r*.014,r*.09,r*.028,r*.014);ctx.fill();ctx.restore()})}
 else if(d.t==='dot'){ctx.fillStyle='rgba(60,30,10,.25)';ctx.beginPath();ctx.arc(d.x*r,d.y*r+r*.015,r*.075,0,6.283);ctx.fill();ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(d.x*r,d.y*r,r*.07,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(d.x*r-r*.022,d.y*r-r*.022,r*.022,0,6.283);ctx.fill()}
 else if(d.t==='star'){ctx.translate(d.x*r,d.y*r);ctx.rotate(d.a);star5(ctx,0,0,r*.12);ctx.fillStyle='#f6c945';ctx.fill();ctx.strokeStyle='#b8862a';ctx.lineWidth=r*.015;ctx.stroke();star5(ctx,-r*.015,-r*.02,r*.05);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill()}
 else if(d.t==='chip'){ctx.translate(d.x*r,d.y*r);ctx.rotate(d.a);ctx.fillStyle='#4a2a16';ctx.beginPath();ctx.moveTo(0,-r*.07);ctx.quadraticCurveTo(r*.07,r*.03,r*.05,r*.05);ctx.lineTo(-r*.05,r*.05);ctx.quadraticCurveTo(-r*.07,r*.03,0,-r*.07);ctx.fill();ctx.fillStyle='rgba(255,220,180,.35)';ctx.beginPath();ctx.arc(-r*.012,-r*.005,r*.014,0,6.283);ctx.fill()}
 ctx.restore()}
function drawCookie(ctx,ck,x,y,r,bake,rot=0,shadow=true){const p=ckPath(ck.shape),k=r/100;ctx.save();ctx.translate(x,y);ctx.rotate(rot);
 if(shadow){ctx.save();ctx.translate(r*.04,r*.07);ctx.scale(k,k);ctx.fillStyle='rgba(40,20,8,.28)';ctx.fill(p);ctx.restore()}
 ctx.save();ctx.scale(k,k);ctx.lineJoin='round';ctx.lineWidth=13;ctx.strokeStyle=doughCol(bake,-.18);ctx.stroke(p);
 const g=ctx.createRadialGradient(-20,-25,5,0,0,110);g.addColorStop(0,doughCol(bake,.06));g.addColorStop(1,doughCol(bake,-.06));ctx.fillStyle=g;ctx.fill(p);ctx.clip(p);
 ctx.fillStyle=`rgba(120,60,20,${.08+bake*.1})`;for(let i=0;i<26;i++){const a=(ck.seed+i*2.39)%6.283,d=((ck.seed*7+i*37)%90);ctx.beginPath();ctx.arc(Math.cos(a)*d,Math.sin(a)*d,1.6+(i%3),0,6.283);ctx.fill()}
 ctx.scale(1/k,1/k);ck.dec.forEach(d=>drawDecor(ctx,d,r));ctx.restore();ctx.restore()}
function deer(ctx,x,y,s,st){ctx.save();ctx.translate(x,y+(st.bob||0)*s);ctx.rotate(st.tilt||0);const T=st.t||0;
 const brown='#9a6334',dk='#5e3718',cream='#efd9b4';ctx.lineCap='round';ctx.lineJoin='round';
 // neck and chest
 ctx.fillStyle=brown;ctx.beginPath();ctx.moveTo(-s*.3,s*.2);ctx.quadraticCurveTo(-s*.42,s*.8,-s*.62,s*1.3);ctx.lineTo(s*.62,s*1.3);ctx.quadraticCurveTo(s*.42,s*.8,s*.3,s*.2);ctx.fill();ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1.2,s*.012);ctx.stroke();ctx.strokeStyle='rgba(60,30,12,.25)';ctx.lineWidth=Math.max(1,s*.008);for(let i=0;i<14;i++){const fx=(i%7-3)*s*.12,fy=s*(.45+Math.floor(i/7)*.35);ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+s*.02,fy+s*.07);ctx.stroke()}
 ctx.fillStyle=cream;ctx.beginPath();ctx.moveTo(-s*.16,s*.5);ctx.quadraticCurveTo(0,s*.62,s*.16,s*.5);ctx.quadraticCurveTo(s*.26,s*.95,0,s*1.3);ctx.quadraticCurveTo(-s*.26,s*.95,-s*.16,s*.5);ctx.fill();
 // antlers
 const ant=(m)=>{ctx.save();ctx.scale(m,1);const ap=()=>{ctx.beginPath();ctx.moveTo(s*.2,-s*.36);ctx.quadraticCurveTo(s*.32,-s*.75,s*.52,-s*1.02);ctx.moveTo(s*.29,-s*.62);ctx.quadraticCurveTo(s*.46,-s*.66,s*.6,-s*.78);ctx.moveTo(s*.4,-s*.86);ctx.quadraticCurveTo(s*.36,-s*1.02,s*.34,-s*1.12);ctx.moveTo(s*.26,-s*.5);ctx.quadraticCurveTo(s*.16,-s*.68,s*.14,-s*.8)};ap();ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=s*.075+Math.max(2.4,s*.022);ctx.stroke();ctx.strokeStyle='#7a4f2a';ctx.lineWidth=s*.075;ctx.beginPath();ctx.moveTo(s*.2,-s*.36);ctx.quadraticCurveTo(s*.32,-s*.75,s*.52,-s*1.02);ctx.moveTo(s*.29,-s*.62);ctx.quadraticCurveTo(s*.46,-s*.66,s*.6,-s*.78);ctx.moveTo(s*.4,-s*.86);ctx.quadraticCurveTo(s*.36,-s*1.02,s*.34,-s*1.12);ctx.moveTo(s*.26,-s*.5);ctx.quadraticCurveTo(s*.16,-s*.68,s*.14,-s*.8);ctx.stroke();ctx.strokeStyle='rgba(255,230,190,.35)';ctx.lineWidth=s*.022;ctx.beginPath();ctx.moveTo(s*.19,-s*.38);ctx.quadraticCurveTo(s*.3,-s*.74,s*.49,-s*.99);ctx.stroke();ctx.restore()};ant(1);ant(-1);
 // ears
 const ear=(m)=>{ctx.save();ctx.scale(m,1);ctx.translate(s*.34,-s*.2);ctx.rotate(.5+(st.ear||0)+(m<0?(st.earL||0):0));ctx.fillStyle=brown;ctx.beginPath();ctx.ellipse(s*.14,0,s*.2,s*.085,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1.2,s*.012);ctx.stroke();ctx.fillStyle='#e8a6a0';ctx.beginPath();ctx.ellipse(s*.15,0,s*.13,s*.045,0,0,6.283);ctx.fill();ctx.restore()};ear(1);ear(-1);
 // head
 const hg=ctx.createRadialGradient(-s*.1,-s*.2,s*.05,0,0,s*.55);hg.addColorStop(0,'#b07642');hg.addColorStop(1,'#8a5528');ctx.fillStyle=hg;ctx.beginPath();ctx.ellipse(0,0,s*.4,s*.46,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1.2,s*.012);ctx.stroke();
 ctx.fillStyle=cream;ctx.beginPath();ctx.moveTo(-s*.08,-s*.44);ctx.quadraticCurveTo(0,-s*.56,s*.1,-s*.44);ctx.quadraticCurveTo(0,-s*.38,-s*.08,-s*.44);ctx.fill();
 const puff=st.puff||0;ctx.fillStyle=cream;ctx.beginPath();ctx.ellipse(0,s*.24,s*(.27+puff*.12),s*(.2+puff*.03),0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(34,26,30,.5)';ctx.lineWidth=Math.max(1,s*.008);ctx.stroke();
 if(puff>0){ctx.fillStyle=`rgba(240,150,140,${puff*.5})`;[-1,1].forEach(m=>{ctx.beginPath();ctx.arc(m*s*.24,s*.24,s*.09*puff+s*.02,0,6.283);ctx.fill()})}
 if(st.blush){ctx.fillStyle=`rgba(240,120,130,${st.blush*.55})`;[-1,1].forEach(m=>{ctx.beginPath();ctx.ellipse(m*s*.26,s*.08,s*.08,s*.05,0,0,6.283);ctx.fill()})}
 // eyes
 const ex=s*.16,ey=-s*.08,look=(st.look||0)*s*.03;
 [-1,1].forEach(m=>{const X=m*ex,Y=ey;const e=st.eyes||'open';
  if(e==='heart'){const hs=s*(.1+.015*Math.sin(T*12));ctx.fillStyle='#e0303f';ctx.beginPath();ctx.moveTo(X,Y+hs*.9);ctx.bezierCurveTo(X-hs*1.4,Y-hs*.1,X-hs*.6,Y-hs*1.1,X,Y-hs*.35);ctx.bezierCurveTo(X+hs*.6,Y-hs*1.1,X+hs*1.4,Y-hs*.1,X,Y+hs*.9);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(X-hs*.4,Y-hs*.35,hs*.16,0,6.283);ctx.fill()}
  else if(e==='closed'||e==='happy'){ctx.strokeStyle=dk;ctx.lineWidth=s*.03;ctx.beginPath();if(e==='happy')ctx.arc(X,Y+s*.03,s*.06,Math.PI*1.15,Math.PI*1.85);else ctx.arc(X,Y-s*.02,s*.06,Math.PI*.15,Math.PI*.85);ctx.stroke()}
  else if(e==='squeeze'){ctx.strokeStyle=dk;ctx.lineWidth=s*.03;ctx.beginPath();ctx.moveTo(X-m*s*.06,Y-s*.04);ctx.lineTo(X+m*s*.04,Y);ctx.lineTo(X-m*s*.06,Y+s*.04);ctx.stroke()}
  else{const big=e==='wide'?1.25:1;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(X,Y,s*.085*big,s*.1*big,0,0,6.283);ctx.fill();ctx.fillStyle='#2a1608';ctx.beginPath();ctx.arc(X+look,Y+s*.012,s*(e==='wide'?.04:.058),0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X+look-s*.018,Y-s*.012,s*.018,0,6.283);ctx.fill();
   const lid=e==='half'?.55:(st.blink||0);if(lid>0){ctx.fillStyle='#9a6334';ctx.beginPath();ctx.ellipse(X,Y,s*.095*big,s*.11*big,0,Math.PI,0);ctx.rect(X-s*.1,Y-s*.12,s*.2,s*.12+(lid-.5)*s*.22);ctx.fill();ctx.strokeStyle=dk;ctx.lineWidth=s*.02;ctx.beginPath();ctx.moveTo(X-s*.09,Y+(lid-.5)*s*.22);ctx.lineTo(X+s*.09,Y+(lid-.5)*s*.22);ctx.stroke()}}
  if(st.brow){ctx.strokeStyle=dk;ctx.lineWidth=s*.025;ctx.beginPath();const b=st.brow;ctx.moveTo(X-m*s*.08,Y-s*.15-(b>0?0:s*.03));ctx.lineTo(X+m*s*.06,Y-s*.15-(b>0?s*.03*b:0));ctx.stroke()}});
 // nose
 ctx.fillStyle='#3a2416';ctx.beginPath();ctx.ellipse(0,s*.13,s*.1,s*.065,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.ellipse(-s*.03,s*.11,s*.03,s*.016,-.3,0,6.283);ctx.fill();
 // mouth
 const my=s*.31,mo=st.mouth||'smile',ch=st.chew||0;ctx.strokeStyle=dk;ctx.lineWidth=s*.022;
 if(mo==='open'||mo==='chomp'){const o=mo==='open'?1:ch;ctx.fillStyle='#5a2216';ctx.beginPath();ctx.ellipse(0,my,s*.11,s*(.015+.08*o),0,0,6.283);ctx.fill();if(o>.4){ctx.fillStyle='#e07a80';ctx.beginPath();ctx.ellipse(0,my+s*.05*o,s*.06,s*.03*o,0,0,6.283);ctx.fill()}}
 else if(mo==='munch'){ctx.beginPath();ctx.moveTo(-s*.1,my);ctx.quadraticCurveTo(-s*.03,my+s*(.02+.03*ch),0,my+s*.01*ch);ctx.quadraticCurveTo(s*.03,my+s*(.02+.03*ch),s*.1,my);ctx.stroke()}
 else if(mo==='flat'){ctx.beginPath();ctx.moveTo(-s*.08,my+s*.005*Math.sin(T*6));ctx.lineTo(s*.08,my-s*.005*Math.sin(T*6));ctx.stroke()}
 else if(mo==='pucker'){ctx.fillStyle='#5a2216';ctx.beginPath();ctx.ellipse(0,my,s*.03,s*.03,0,0,6.283);ctx.fill()}
 else if(mo==='bleh'){ctx.beginPath();ctx.moveTo(-s*.1,my+s*.02);ctx.quadraticCurveTo(0,my-s*.03,s*.1,my+s*.02);ctx.stroke();ctx.fillStyle='#e07a80';ctx.beginPath();ctx.ellipse(s*.02,my+s*.07,s*.05,s*.07,.2,0,6.283);ctx.fill();ctx.strokeStyle='#b85860';ctx.lineWidth=s*.012;ctx.beginPath();ctx.moveTo(s*.025,my+s*.02);ctx.lineTo(s*.03,my+s*.1);ctx.stroke()}
 else if(mo==='grin'){ctx.fillStyle='#5a2216';ctx.beginPath();ctx.moveTo(-s*.14,my-s*.02);ctx.quadraticCurveTo(0,my+s*.16,s*.14,my-s*.02);ctx.quadraticCurveTo(0,my+s*.04,-s*.14,my-s*.02);ctx.fill();ctx.fillStyle='#e07a80';ctx.beginPath();ctx.ellipse(0,my+s*.07,s*.05,s*.025,0,0,6.283);ctx.fill()}
 else{ctx.beginPath();ctx.moveTo(-s*.09,my);ctx.quadraticCurveTo(0,my+s*.06,s*.09,my);ctx.stroke()}
 ctx.restore()}
function nightView(ctx,x,y,w,h,T){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();skyG(ctx,w+x,y,y+h,['#101c44','#25407a','#4a6aa2']);ctx.fillStyle='rgba(255,250,230,.8)';for(let i=0;i<14;i++)ctx.fillRect(x+(i*53.3)%w,y+(i*31.7)%(h*.5),1.4,1.4);
  ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(x+w*.75,y+h*.22,h*.09,0,6.283);ctx.fill();
  ctx.fillStyle='#8aa3cc';ctx.beginPath();ctx.moveTo(x,y+h*.75);ctx.quadraticCurveTo(x+w*.3,y+h*.48,x+w*.6,y+h*.66);ctx.quadraticCurveTo(x+w*.8,y+h*.55,x+w,y+h*.62);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.fill();
  ctx.fillStyle='#e9f0fa';ctx.beginPath();ctx.moveTo(x,y+h*.85);ctx.quadraticCurveTo(x+w*.5,y+h*.72,x+w,y+h*.82);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.fill();
  pineV(ctx,x+w*.18,y+h*.86,h*.42,'#1d4a3c','#2f6b52');pineV(ctx,x+w*.86,y+h*.84,h*.3,'#1d4a3c','#2f6b52');
  const cx=x+w*.52,cy=y+h*.8,cs=h*.16;ctx.fillStyle='#7c2a30';ctx.fillRect(cx-cs*.6,cy-cs*.7,cs*1.2,cs*.7);ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(cx-cs*.8,cy-cs*.65);ctx.lineTo(cx,cy-cs*1.25);ctx.lineTo(cx+cs*.8,cy-cs*.65);ctx.fill();ctx.fillStyle=`rgba(255,205,110,${.8+.2*Math.sin(T*2)})`;ctx.fillRect(cx-cs*.2,cy-cs*.5,cs*.3,cs*.25);
  ctx.restore()}
function stableBack(ctx,w,h,u,T,g){const pg=ctx.createLinearGradient(0,0,0,h);pg.addColorStop(0,'#5e3a22');pg.addColorStop(1,'#7f5232');ctx.fillStyle=pg;ctx.fillRect(0,0,w,h);
  const pw=Math.max(34,u*8);for(let x=0,i=0;x<w;x+=pw,i++){ctx.fillStyle=i%2?'rgba(255,220,170,.05)':'rgba(0,0,0,.06)';ctx.fillRect(x,0,pw,h);ctx.fillStyle='rgba(40,20,8,.35)';ctx.fillRect(x,0,Math.max(1,u*.25),h)}
  const ws=Math.min(w*.2,h*.26),wx=w*.8-ws/2,wy=h*.12;ctx.fillStyle='#4a2c18';rr(ctx,wx-ws*.08,wy-ws*.08,ws*1.16,ws*.86,ws*.05);ctx.fill();nightView(ctx,wx,wy,ws,ws*.7,T);ctx.fillStyle='#4a2c18';ctx.fillRect(wx+ws*.48,wy,ws*.04,ws*.7);ctx.fillRect(wx,wy+ws*.33,ws,ws*.04);ctx.fillStyle='#fbfdff';ctx.beginPath();ctx.ellipse(wx+ws/2,wy+ws*.72,ws*.6,ws*.06,0,Math.PI,0);ctx.fill();
  const lx=w*.17,ly=h*.2,lr=Math.min(w,h)*.035;const lg=ctx.createRadialGradient(lx,ly,0,lx,ly,lr*12);lg.addColorStop(0,'rgba(255,214,140,.5)');lg.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#2a1a10';ctx.lineWidth=Math.max(1.5,lr*.12);ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx,ly-lr*1.4);ctx.stroke();ctx.fillStyle='#2a2a33';rr(ctx,lx-lr*.7,ly-lr*1.5,lr*1.4,lr*.35,lr*.1);ctx.fill();ctx.fillStyle='#ffd987';rr(ctx,lx-lr*.55,ly-lr*1.15,lr*1.1,lr*1.5,lr*.2);ctx.fill();ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.ellipse(lx,ly-lr*.3,lr*.18,lr*.32,0,0,6.283);ctx.fill();ctx.fillStyle='#2a2a33';ctx.fillRect(lx-lr*.7,ly+lr*.35,lr*1.4,lr*.3);
  ctx.fillStyle='#3e2414';ctx.fillRect(0,0,w,u*3.2);ctx.strokeStyle='#2f6b47';ctx.lineWidth=u*1.3;ctx.beginPath();for(let k=0;k<=24;k++){const x=w*k/24,y=u*3+Math.sin(k/24*Math.PI*4)**2*u*3;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();for(let k=1;k<24;k+=2){const x=w*k/24,y=u*3+Math.sin(k/24*Math.PI*4)**2*u*3;ctx.fillStyle=['#e8404a','#f6c945','#5aa8e0'][k%3];ctx.beginPath();ctx.arc(x,y+u,u*.8,0,6.283);ctx.fill()}
  // a horseshoe and a strap of bells on the wall
  const hx=w*.8,hy=h*.12+ws*.95;ctx.strokeStyle='#9aa2ae';ctx.lineWidth=u*.9;ctx.lineCap='round';ctx.beginPath();ctx.arc(hx,hy,u*2.2,Math.PI*.15,Math.PI*.85,true);ctx.stroke();
  const bx=w*.12;ctx.fillStyle='#7a2a2a';rr(ctx,bx-u*.8,h*.3,u*1.6,h*.2,u*.6);ctx.fill();for(let i=0;i<4;i++){ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(bx,h*.33+i*h*.045,u*1.3,0,6.283);ctx.fill();ctx.fillStyle='#8a5a0c';ctx.fillRect(bx-u*.6,h*.33+i*h*.045+u*.3,u*1.2,u*.25)}
  // hay piled behind the half door
  for(const [hx2,hw2] of[[w*.1,w*.18],[w*.88,w*.2]]){ctx.fillStyle='#d9a94a';ctx.beginPath();ctx.ellipse(hx2,g.fenceY,hw2*.6,hw2*.28,0,Math.PI,0);ctx.fill();ctx.strokeStyle='#f0c868';ctx.lineWidth=Math.max(1,u*.25);for(let i=0;i<14;i++){const a=Math.PI+i/13*Math.PI,r0=hw2*.5;ctx.beginPath();ctx.moveTo(hx2+Math.cos(a)*r0*.6,g.fenceY+Math.sin(a)*hw2*.2);ctx.lineTo(hx2+Math.cos(a)*r0*1.15,g.fenceY+Math.sin(a)*hw2*.3);ctx.stroke()}}}
function kitchen(ctx,w,h,u,T){const wall=ctx.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#f3e4c6');wall.addColorStop(1,'#e2c9a0');ctx.fillStyle=wall;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='rgba(190,60,60,.07)';for(let x=-u*2;x<w;x+=u*7)ctx.fillRect(x,0,u*3,h*.6);for(let i=0;i<10;i++){const bx=(i*211.7)%w,by=(i*97.3)%(h*.45),br=u*(8+i%4*4);const bl=ctx.createRadialGradient(bx,by,0,bx,by,br);bl.addColorStop(0,i%2?'rgba(170,110,60,.10)':'rgba(255,250,235,.22)');bl.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bl;ctx.fillRect(bx-br,by-br,br*2,br*2)}
 const cy=h*.6;ctx.fillStyle='#f8f1e2';ctx.fillRect(0,cy-h*.2,w,h*.2);ctx.strokeStyle='rgba(150,120,80,.25)';ctx.lineWidth=1;const ts=Math.max(16,u*5);for(let y=cy-h*.2;y<cy;y+=ts){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}for(let x=0;x<w;x+=ts){ctx.beginPath();ctx.moveTo(x,cy-h*.2);ctx.lineTo(x,cy);ctx.stroke()}
 // window with falling snow
 const ww=Math.min(w*.2,h*.3),wx=w*.07,wy=h*.07,wh=ww*.85;nightView(ctx,wx,wy,ww,wh,T);
 ctx.fillStyle='#fff';for(let i=0;i<16;i++){ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(wx+((i*41+T*6*(1+i%3))%ww),wy+((i*29+T*18*(1+i%2))%wh),1.3+i%2,0,6.283);ctx.fill()}ctx.globalAlpha=1;
 ctx.fillStyle='#fbfbff';ctx.beginPath();ctx.moveTo(wx,wy+wh);for(let i=0;i<=8;i++)ctx.quadraticCurveTo(wx+ww*(i-.5)/8,wy+wh-u*1.6,wx+ww*i/8,wy+wh-u*.6);ctx.lineTo(wx+ww,wy+wh);ctx.fill();
 ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=u*.9+3;ctx.strokeRect(wx,wy,ww,wh);ctx.strokeStyle='#fffaf0';ctx.lineWidth=u*.9;ctx.strokeRect(wx,wy,ww,wh);ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.stroke();
 ctx.fillStyle='#c94a4a';ctx.beginPath();ctx.moveTo(wx-u*1.5,wy-u);ctx.lineTo(wx+ww+u*1.5,wy-u);ctx.lineTo(wx+ww+u*1.5,wy+u*3);for(let i=8;i>=0;i--)ctx.quadraticCurveTo(wx-u*1.5+(ww+u*3)*(i+.5)/8,wy+u*5,wx-u*1.5+(ww+u*3)*i/8,wy+u*3);ctx.fill();
 // garland across the top
 ctx.strokeStyle='#2f6b47';ctx.lineWidth=u*1.4;ctx.beginPath();for(let k=0;k<=30;k++){const x=w*k/30,y=u*1.5+Math.sin(k/30*Math.PI*3)**2*u*4;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();for(let k=1;k<30;k+=2){const x=w*k/30,y=u*1.5+Math.sin(k/30*Math.PI*3)**2*u*4;ctx.fillStyle=['#e8404a','#f6c945','#5aa8e0'][k%3];ctx.globalAlpha=.75+.25*Math.sin(T*3+k);ctx.beginPath();ctx.arc(x,y+u*1.2,u*.75,0,6.283);ctx.fill()}ctx.globalAlpha=1;
 // counter
 ctx.fillStyle='#b98352';ctx.fillRect(0,cy,w,h-cy);ctx.strokeStyle='rgba(34,26,30,.8)';ctx.lineWidth=Math.max(1.5,u*.3);ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.moveTo(0,cy+u*3);ctx.lineTo(w,cy+u*3);ctx.stroke();ctx.fillStyle='rgba(255,240,210,.08)';for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse((i*173)%w,cy+((i*61)%(h-cy)),u*14,u*2.5,0,0,6.283);ctx.fill()}const cg=ctx.createLinearGradient(0,cy,0,cy+u*3);cg.addColorStop(0,'#dcae7a');cg.addColorStop(1,'#b98352');ctx.fillStyle=cg;ctx.fillRect(0,cy,w,u*3);ctx.strokeStyle='rgba(90,50,20,.25)';ctx.lineWidth=1.5;for(let y=cy+u*6;y<h;y+=u*5){ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(w*.3,y+u,w*.6,y-u,w,y);ctx.stroke()}
 const v=ctx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.3,w/2,h*.45,Math.max(w,h)*.75);v.addColorStop(0,'rgba(60,30,10,0)');v.addColorStop(1,'rgba(60,30,10,.28)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h)}
function plate(ctx,b,on,foc,u){ctx.save();ctx.fillStyle='rgba(60,30,10,.22)';rr(ctx,b.x,b.y+u*.5,b.w,b.h,b.h*.3);ctx.fill();ctx.fillStyle=b.kind==='bake'?'#a8232f':b.kind==='go'?'#2f6b45':'#fffaf0';rr(ctx,b.x,b.y,b.w,b.h,b.h*.3);ctx.fill();
 if(on){ctx.strokeStyle='#e8a92a';ctx.lineWidth=Math.max(3,u*.8);ctx.stroke()}if(foc){ctx.strokeStyle='#2f6fd0';ctx.lineWidth=Math.max(3,u*.6);rr(ctx,b.x-u*.8,b.y-u*.8,b.w+u*1.6,b.h+u*1.6,b.h*.35);ctx.stroke()}ctx.restore()}
GAMES[22]={title:'Reindeer Bake-Off',type:'Baking',icon:'cookie',startLabel:'Start baking',againLabel:'Bake again',
 how:'Take turns baking a cookie for the reindeer! Pick a cookie cutter, decorate it with icing, sprinkles and sweets, then pop it in the oven. When it’s baked, feed it to the reindeer and see what he thinks. He’s VERY picky: some cookies he loves, some he just chews, and some he spits right out! (On a remote: arrows pick, OK adds a topping.)',
 start(api){const C=api.canvas(),ctx=C.ctx;
  let grain=null,T=0,phase='shape',pt=0,n=1,ck=null,tool='white',drawing=null,foc=-1,btns=[],parts=[],react=null,fed=-1,bag=[],last=null,fin=false;const done=[];const MAX=8;
  const nextReact=()=>{if(!bag.length){bag=shuffle(['love','meh','spit']);if(bag[0]===last)bag.push(bag.shift())}return last=bag.shift()};
  const TOOLS=[['white','icing'],['red','icing'],['green','icing'],['pink','icing'],['spr','top'],['dot','top'],['star','top'],['chip','top']];
  const SPRC=['#e8404a','#f6c945','#5aa8e0','#fffaf0','#3a9a5a','#f49ab8'];
  const newCk=shape=>({shape,dec:[],seed:Math.floor(R()*997),bake:0});
  const go=p=>{phase=p;pt=0;foc=-1;drawing=null};
  const geo=()=>{const w=C.w,h=C.h,u=Math.min(w,h)/100,port=h>w*1.05;return{w,h,u,port,fs:clamp(u*3.6,14,30)}};
  const addTop=(t,x,y)=>{if(t==='spr'){const s=[];for(let i=0;i<9;i++)s.push([x+rnd(-.14,.14),y+rnd(-.14,.14),R()*3.14,pick(SPRC)]);ck.dec.push({t:'spr',s})}else if(t==='dot')ck.dec.push({t:'dot',x,y,c:pick(['#e8404a','#3a9a5a','#f6c945','#5aa8e0','#f49ab8'])});else ck.dec.push({t,x,y,a:R()*1.2})};
  const randSpot=()=>{for(let i=0;i<40;i++){const x=rnd(-.8,.8),y=rnd(-.8,.8);if(ckHit(ck.shape,x,y)&&ckHit(ck.shape,x*1.15,y*1.15))return[x,y]}return[0,0]};
  const randIcing=col=>{const pts=[],k=pick([0,1,2]);if(k===0){for(let i=0;i<=40;i++){const a=i/40*6.283;pts.push([Math.cos(a)*.6,Math.sin(a)*.6])}}else if(k===1){const y0=rnd(-.4,.3);for(let i=0;i<=12;i++)pts.push([-.75+i*.125,y0+(i%2?.12:-.12)])}else{const [x,y]=randSpot();for(let i=0;i<=30;i++){const a=i/30*12;pts.push([x+Math.cos(a)*.03*a*.5,y+Math.sin(a)*.03*a*.5])}}
   ck.dec.push({t:'line',col,pts:ck.shape==='round'||k!==0?pts:pts.map(([x,y])=>[x*.55,y*.55])})};
  // layout of the buttons for the current phase
  const layout=()=>{const {w,h,u,port}=geo();btns=[];
   if(phase==='shape'){const r=port?Math.min(w*.2,h*.12):Math.min(w*.09,h*.16);CK_SHAPES.forEach((s,i)=>{const cx=port?w*(i%2?.7:.3):w*(.2+i*.2),cy=port?h*(i<2?.4:.68):h*.55;btns.push({id:s,kind:'shape',x:cx-r*1.25,y:cy-r*1.25,w:r*2.5,h:r*2.5,cx,cy,r})})}
   else if(phase==='decorate'){const one=!port&&w>h*1.3;const ts=one?clamp(Math.min(w/15.5,h/7.5),40,90):clamp(Math.min(w/9.4,h/10),38,80);const gap=ts*.18;
    if(one){const total=8*(ts+gap)+gap*2+ts*1.3+ts*2.6;let x=(w-total)/2;const y=h-ts-u*3;TOOLS.forEach(([id,k])=>{btns.push({id,kind:k,x,y,w:ts,h:ts});x+=ts+gap});x+=gap*2;btns.push({id:'undo',kind:'undo',x,y,w:ts*1.3,h:ts});x+=ts*1.3+gap;btns.push({id:'bake',kind:'bake',x,y,w:ts*2.6,h:ts})}
    else{let x=(w-(8*ts+7*gap))/2;const y2=h-ts-u*3,y1=y2-ts-gap*1.6;TOOLS.forEach(([id,k])=>{btns.push({id,kind:k,x,y:y1,w:ts,h:ts});x+=ts+gap});const bw=ts*3.2;btns.push({id:'undo',kind:'undo',x:w/2-bw-gap,y:y2,w:bw,h:ts});btns.push({id:'bake',kind:'bake',x:w/2+gap,y:y2,w:bw,h:ts})}}
   else if(phase==='feed'&&fed<0){const bw=clamp(w*.36,190,340),bh=clamp(u*9,44,70);btns.push({id:'feed',kind:'go',x:w/2-bw/2,y:h-bh-u*3,w:bw,h:bh})}
   else if(phase==='result'&&pt>.2){const bw=clamp(w*.3,150,280),bh=clamp(u*9,44,70),y=h-bh-u*3;if(done.length<MAX){btns.push({id:'next',kind:'go',x:w/2-bw-u*2,y,w:bw,h:bh});btns.push({id:'end',kind:'ghost',x:w/2+u*2,y,w:bw,h:bh})}else btns.push({id:'end',kind:'go',x:w/2-bw/2,y,w:bw,h:bh})}};
  const ckGeo=()=>{const {w,h,u,port}=geo();const top=u*14,bot=btns.length?Math.min(...btns.map(b=>b.y))-u*3:h*.8;const r=Math.min((bot-top)*.45,w*.32);return{cx:w/2,cy:(top+bot)/2+r*.04,r}};
  const press=(b,viaKey)=>{audioKick();
   if(b.kind==='shape'){ck=newCk(b.id);sfx.pop();go('decorate')}
   else if(b.kind==='icing'||b.kind==='top'){tool=b.id;sfx.tick();if(viaKey){if(b.kind==='icing')randIcing(b.id);else{const [x,y]=randSpot();addTop(b.id,x,y)}sfx.pop()}}
   else if(b.id==='undo'){if(ck.dec.length){ck.dec.pop();sfx.note(400,.12)}}
   else if(b.id==='bake'){sfx.note(660,.2);go('oven')}
   else if(b.id==='feed'){fed=0;sfx.note(700,.15)}
   else if(b.id==='next'){n++;ck=null;fed=-1;react=null;go('shape')}
   else if(b.id==='end')finish()};
  const audioKick=()=>{};
  const finish=()=>{if(fin)return;fin=true;const words={love:'Loved it!',meh:'Meh…',spit:'Spat it out!'};
   const cards=done.map((d,i)=>{const cv=document.createElement('canvas');cv.width=cv.height=150;const c2=cv.getContext('2d');drawCookie(c2,d.ck,75,72,52,1,0,true);return`<div style="text-align:center;width:84px"><img alt="" src="${cv.toDataURL()}" style="width:72px;height:72px;display:block;margin:0 auto"><div style="font-size:13px;line-height:1.2"><b>Cookie ${i+1}</b><br>${words[d.r]}</div></div>`}).join('');
   const best=done.map((d,i)=>d.r==='love'?`Cookie ${i+1}`:null).filter(Boolean);
   api.end({stars:3,title:best.length?'The reindeer has spoken!':'Tough crowd!',text:`${best.length?`His favourite${best.length>1?'s':''}: <b>${best.join(' and ')}</b>.`:'He didn’t love any of them… bake another!'}<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px">${cards}</div>`})};
  const hitB=(px,py)=>btns.find(b=>px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h);
  api.on(C.c,'pointerdown',e=>{const [px,py]=C.pos(e);foc=-1;const b=hitB(px,py);if(b){press(b,false);return}
   if(phase==='decorate'){const g=ckGeo(),nx=(px-g.cx)/g.r,ny=(py-g.cy)/g.r;if(Math.hypot(nx,ny)>1.25)return;
    if(TOOLS.find(t=>t[0]===tool)[1]==='icing'){drawing={t:'line',col:tool,pts:[[nx,ny]]};ck.dec.push(drawing);C.c.setPointerCapture&&C.c.setPointerCapture(e.pointerId)}else{addTop(tool,nx,ny);sfx.pop()}}
   else if(phase==='feed'&&fed<0){const g=feedGeo();if(Math.hypot(px-g.cx,py-g.ky)<g.kr*1.4)press({id:'feed'},false)}});
  api.on(C.c,'pointermove',e=>{if(!drawing)return;const [px,py]=C.pos(e);const g=ckGeo(),nx=(px-g.cx)/g.r,ny=(py-g.cy)/g.r;const l=drawing.pts[drawing.pts.length-1];if(Math.hypot(nx-l[0],ny-l[1])>.025)drawing.pts.push([nx,ny])});
  const up=()=>{drawing=null};api.on(C.c,'pointerup',up);api.on(C.c,'pointercancel',up);
  api.key((e,down)=>{const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(k))return false;if(!down)return true;if(!btns.length)return true;
   if(k==='Enter'||k===' '){if(foc<0)foc=btns.length-1;press(btns[foc],true);return true}
   const d=(k==='ArrowLeft'||k==='ArrowUp')?-1:1;foc=foc<0?(d>0?0:btns.length-1):(foc+d+btns.length)%btns.length;sfx.tick();return true});
  const feedGeo=()=>{const {w,h,u}=geo();const s=Math.min(h*.42,w*.36);const dy=h*.47;const fenceY=dy+s*.62;return{s,dx:w/2,dy,fenceY,cx:w/2,ky:Math.min(h*.8,fenceY+(h-fenceY)*.45),kr:Math.min(s*.3,(h-fenceY)*.32)}};
  const burst=(x,y,kind,cnt,col)=>{for(let i=0;i<cnt;i++)parts.push({x,y,vx:rnd(-1,1),vy:rnd(-1.4,-.2),life:1,kind,col:col||pick(SPRC),r:rnd(.5,1),rot:R()*6,vr:rnd(-6,6)})};
  api.loop(dt=>{const {w,h,u,port,fs}=geo();T+=dt;pt+=dt;layout();
   if(phase==='shape'||phase==='decorate'||phase==='oven')kitchen(ctx,w,h,u,T);
   if(phase==='shape'){text(ctx,`Cookie ${n}: pick a cookie cutter!`,w/2,u*10,fs*1.2);
    btns.forEach((b,i)=>{const hv=foc===i;ctx.fillStyle='rgba(60,30,10,.25)';rr(ctx,b.x+b.w*.08,b.y+b.h*.09,b.w*.88,b.h*.88,b.w*.1);ctx.fill();{const tg=ctx.createLinearGradient(0,b.y,0,b.y+b.h);tg.addColorStop(0,'#c9ccd3');tg.addColorStop(1,'#8d929c');ctx.fillStyle=tg}rr(ctx,b.x+b.w*.06,b.y+b.h*.06,b.w*.88,b.h*.88,b.w*.1);ctx.fill();ctx.strokeStyle='rgba(34,26,30,.7)';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#f4ead6';rr(ctx,b.x+b.w*.11,b.y+b.h*.11,b.w*.78,b.h*.78,b.w*.07);ctx.fill();
     drawCookie(ctx,{shape:b.id,dec:[],seed:i*91},b.cx,b.cy+Math.sin(T*2+i)*u*.4,b.r*(hv?1.1:1),0);if(hv){ctx.strokeStyle='#2f6fd0';ctx.lineWidth=Math.max(3,u*.6);rr(ctx,b.x,b.y,b.w,b.h,b.w*.12);ctx.stroke()}});
    if(n===1&&pt<6){ctx.globalAlpha=clamp(6-pt,0,1);text(ctx,'Take turns: one cookie each!',w/2,h*.9,fs*.9);ctx.globalAlpha=1}}
   else if(phase==='decorate'){const g=ckGeo();ctx.fillStyle='rgba(60,30,10,.25)';rr(ctx,g.cx-g.r*1.3+u,g.cy-g.r*1.15+u*1.5,g.r*2.6,g.r*2.3,g.r*.14);ctx.fill();const tg=ctx.createLinearGradient(0,g.cy-g.r,0,g.cy+g.r);tg.addColorStop(0,'#c9ccd3');tg.addColorStop(1,'#8d929c');ctx.fillStyle=tg;rr(ctx,g.cx-g.r*1.3,g.cy-g.r*1.15,g.r*2.6,g.r*2.3,g.r*.14);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';rr(ctx,g.cx-g.r*1.22,g.cy-g.r*1.07,g.r*2.44,g.r*2.14,g.r*.1);ctx.fill();ctx.fillStyle='#f4ead6';rr(ctx,g.cx-g.r*1.18,g.cy-g.r*1.03,g.r*2.36,g.r*2.06,g.r*.08);ctx.fill();
    const pop=Math.min(1,pt*4);drawCookie(ctx,ck,g.cx,g.cy,g.r*(.7+.3*(1-(1-pop)**3)),0);
    text(ctx,`Decorate cookie ${n}!`,w/2,u*7,fs);
    btns.forEach((b,i)=>{plate(ctx,b,b.id===tool,foc===i,u);const cx=b.x+b.w/2,cy=b.y+b.h/2,q=b.h*.36;
     if(b.kind==='icing'){ctx.fillStyle=ICING[b.id];ctx.strokeStyle='rgba(60,30,10,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-q*.8,cy-q*.6);ctx.lineTo(cx+q*.8,cy-q*.6);ctx.lineTo(cx+q*.15,cy+q*.8);ctx.lineTo(cx-q*.15,cy+q*.8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(cx-q*.5,cy-q*.45,q*.25,q*.6)}
     else if(b.kind==='top'){const s=q*2.4;if(b.id==='spr')for(let k=0;k<6;k++){ctx.save();ctx.translate(cx+Math.cos(k*1.7)*q*.55,cy+Math.sin(k*2.3)*q*.55);ctx.rotate(k);ctx.fillStyle=SPRC[k];rr(ctx,-q*.25,-q*.08,q*.5,q*.16,q*.08);ctx.fill();ctx.restore()}else{ctx.save();ctx.translate(cx,cy);drawDecor(ctx,{t:b.id,x:0,y:0,c:'#e8404a',a:0},b.h*2.6);ctx.restore()}}
     else text(ctx,b.id==='undo'?'Undo':'Bake it!',cx,cy,Math.min(b.h*.36,fs),b.id==='bake'?'#fff':'#3b2414',b.id==='bake'?'#6d141c':'#fffaf0')});
    if(pt<5&&!ck.dec.length){ctx.globalAlpha=clamp(5-pt,0,1)*.9;text(ctx,'Draw with icing, tap to add sweets',w/2,u*12.5,fs*.75);ctx.globalAlpha=1}}
   else if(phase==='oven'){const ow=Math.min(w*.62,h*.95),oh=ow*.78,ox=w/2-ow/2,oy=h*.52-oh/2;
    ctx.fillStyle='rgba(60,30,10,.3)';rr(ctx,ox+u,oy+u*2,ow,oh,ow*.06);ctx.fill();const og=ctx.createLinearGradient(0,oy,0,oy+oh);og.addColorStop(0,'#d84a42');og.addColorStop(1,'#a8302c');ctx.fillStyle=og;rr(ctx,ox,oy,ow,oh,ow*.06);ctx.fill();
    ctx.fillStyle='#f3e8d4';rr(ctx,ox+ow*.04,oy+ow*.03,ow*.92,oh*.17,ow*.03);ctx.fill();
    const bk=clamp((pt-.9)/2.6,0,1),ding=pt>3.5;for(let i=0;i<4;i++){const kx=ox+ow*(.16+i*.14),ky=oy+ow*.03+oh*.085;ctx.fillStyle='#3b2414';ctx.beginPath();ctx.arc(kx,ky,oh*.05,0,6.283);ctx.fill();ctx.strokeStyle='#f3e8d4';ctx.lineWidth=2;ctx.beginPath();const a=(i===0?bk*5:i)*1.2;ctx.moveTo(kx,ky);ctx.lineTo(kx+Math.cos(a)*oh*.04,ky+Math.sin(a)*oh*.04);ctx.stroke()}
    const clx=ox+ow*.8,cly=oy+ow*.03+oh*.085;ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.arc(clx,cly,oh*.065,0,6.283);ctx.fill();ctx.strokeStyle='#3b2414';ctx.stroke();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(clx,cly);ctx.arc(clx,cly,oh*.055,-Math.PI/2,-Math.PI/2+6.283*(1-bk));ctx.fill();
    const gx=ox+ow*.12,gy=oy+oh*.3,gw=ow*.76,gh=oh*.56;ctx.fillStyle='#4a2418';rr(ctx,gx-u,gy-u,gw+u*2,gh+u*2,ow*.04);ctx.fill();
    const heat=pt<.9?0:ding?Math.max(0,1-(pt-3.5)*2):.6+.25*Math.sin(T*6);const ig=ctx.createRadialGradient(gx+gw/2,gy+gh*.8,gw*.05,gx+gw/2,gy+gh*.6,gw*.7);ig.addColorStop(0,`rgba(255,${170-heat*40},60,${.35+heat*.6})`);ig.addColorStop(1,'rgba(40,14,8,.95)');ctx.fillStyle=ig;rr(ctx,gx,gy,gw,gh,ow*.03);ctx.fill();
    ctx.strokeStyle='rgba(200,200,210,.7)';ctx.lineWidth=2;for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(gx+gw*i/6,gy+gh*.72);ctx.lineTo(gx+gw*i/6,gy+gh*.82);ctx.stroke()}ctx.beginPath();ctx.moveTo(gx,gy+gh*.75);ctx.lineTo(gx+gw,gy+gh*.75);ctx.stroke();
    const slide=clamp(pt/.8,0,1),cr=gh*.32;const cyk=lerp(gy-gh*1.2,gy+gh*.75-cr*.75,1-(1-slide)**3);
    ctx.save();ctx.beginPath();ctx.rect(gx,pt<.8?0:gy,gw,pt<.8?gy+gh:gh);ctx.clip();drawCookie(ctx,ck,gx+gw/2,cyk,cr,ck.bake=bk,0,false);ctx.restore();
    ctx.fillStyle=`rgba(255,255,255,${pt<.8?0:.12})`;ctx.beginPath();ctx.moveTo(gx+gw*.1,gy);ctx.lineTo(gx+gw*.3,gy);ctx.lineTo(gx+gw*.15,gy+gh);ctx.lineTo(gx,gy+gh);ctx.fill();
    ctx.fillStyle='#e8e0d0';rr(ctx,gx+gw*.1,gy-u*2.6,gw*.8,u*1.6,u*.8);ctx.fill();
    if(pt>.9&&!ding&&Math.floor(pt*2)!==Math.floor((pt-dt)*2))sfx.tick();
    if(!ding)text(ctx,pt<.9?'Into the oven…':'Baking…',w/2,u*8,fs);
    if(ding){if(pt-dt<=3.5){sfx.note(1568,.5);sfx.note(2093,.6)}const k=Math.min(1,(pt-3.5)*3);text(ctx,'DING!',w/2,u*8+(1-k)*u*3,fs*1.6,'#fff3c4');for(let i=0;i<3;i++){const t=(T*.6+i/3)%1;ctx.strokeStyle=`rgba(255,255,255,${(1-t)*.6})`;ctx.lineWidth=u*.8;ctx.beginPath();const sx=gx+gw*(.35+i*.15);ctx.moveTo(sx,gy-t*u*12);ctx.quadraticCurveTo(sx+u*2*Math.sin(t*6),gy-t*u*12-u*3,sx,gy-t*u*12-u*6);ctx.stroke()}}
    if(pt>4.7){ck.bake=1;go('feed')}}
   else if(phase==='feed'||phase==='result'){const g=feedGeo(),{s}=g;stableBack(ctx,w,h,u,T,g);
    // stall: back wall shadow and the half door
    let st={t:T,eyes:'open',mouth:'smile',blink:(T%3.4)<.12?1:0,look:0};let kx=g.cx,ky=g.ky,kr=g.kr,show=true,rot=Math.sin(T*1.5)*.05;
    if(fed<0){st.look=0;st.eyes='wide';st.mouth=Math.sin(T*3)>.6?'open':'smile';st.bob=Math.sin(T*2)*.02}
    else{fed+=dt;const f=fed;
     if(f<.8){const k=f/.8,e=k*k*(3-2*k);kx=g.cx;ky=lerp(g.ky,g.dy+s*.3,e);kr=lerp(g.kr,s*.16,e);st.mouth='open';st.eyes='wide';st.bob=-.03*e}
     else if(f<2.2){show=false;if(f-dt<.8){sfx.note(180,.1);burst(g.dx,g.dy+s*.32,'crumb',14,doughCol(1));}st.mouth='munch';st.chew=Math.abs(Math.sin(f*9));st.eyes=f<1.4?'closed':'open';st.look=f<1.4?0:Math.sin(f*5);if(Math.floor(f*4.5)!==Math.floor((f-dt)*4.5))sfx.note(200+R()*60,.06)}
     else{show=false;if(!react){react=nextReact();done.push({ck,r:react});
       if(react==='love'){sfx.win()}else if(react==='meh'){sfx.note(330,.3);api.later(()=>sfx.note(294,.4),280)}}
      const r=f-2.2;
      if(react==='love'){st.eyes='heart';st.mouth='grin';st.blush=1;st.bob=-Math.abs(Math.sin(r*7))*.12;st.ear=Math.sin(r*14)*.3;if(Math.floor(r*6)!==Math.floor((r-dt)*6))burst(g.dx+rnd(-s*.5,s*.5),g.dy-s*.2,'heart',1,'#e0303f')}
      else if(react==='meh'){st.eyes='half';st.mouth=r<1.6?'munch':'flat';st.chew=Math.abs(Math.sin(r*3));st.earL=.6;st.brow=-1;st.tilt=Math.sin(r*1.2)*.04}
      else{if(r<.45){st.puff=r/.45;st.eyes='squeeze';st.mouth='pucker'}else{if(r-dt<.45){sfx.bad();sfx.note(150,.25);for(let i=0;i<10;i++){const sd=i%2?1:-1;parts.push({x:g.dx+sd*s*.1,y:g.dy+s*.32,vx:sd*rnd(1.2,2.8),vy:rnd(-1.2,.2),life:1.6,kind:'chunk',col:doughCol(1),r:rnd(.6,1.2),rot:R()*6,vr:rnd(-8,8)})}}st.eyes='squeeze';st.mouth='bleh';st.tilt=r<1.6?Math.sin(r*22)*.12*(1.6-r):0;st.brow=1}}
      if(r>1.2&&phase==='feed')go('result')}}
    deer(ctx,g.dx,g.dy,s,st);
    // the stable half-door in front
    const pw=Math.max(40,u*11);for(let x=0,i=0;x<w;x+=pw,i++){const pg=ctx.createLinearGradient(x,0,x+pw,0);const base=['#8a5a32','#7a4c28','#93623a'][i%3];pg.addColorStop(0,base);pg.addColorStop(.5,'#a47248');pg.addColorStop(1,base);ctx.fillStyle=pg;ctx.fillRect(x,g.fenceY,pw,h-g.fenceY);ctx.strokeStyle='rgba(60,32,14,.35)';ctx.lineWidth=1;for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+pw*(.25+k*.25),g.fenceY+u*2);ctx.bezierCurveTo(x+pw*(.2+k*.25),g.fenceY+(h-g.fenceY)*.4,x+pw*(.3+k*.25),g.fenceY+(h-g.fenceY)*.7,x+pw*(.25+k*.25),h);ctx.stroke()}if(i%2){ctx.fillStyle='rgba(50,26,10,.5)';ctx.beginPath();ctx.ellipse(x+pw*.5,g.fenceY+(h-g.fenceY)*(.35+(i%3)*.15),pw*.08,pw*.05,0,0,6.283);ctx.fill()}ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1.5,u*.3);ctx.strokeRect(x,g.fenceY,pw,h-g.fenceY+4)}ctx.fillStyle='rgba(60,30,10,.25)';ctx.fillRect(0,g.fenceY,w,u*2.5);
    ctx.fillStyle='#6e4422';ctx.fillRect(0,g.fenceY-u*1.2,w,u*3);ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1.5,u*.3);ctx.strokeRect(-2,g.fenceY-u*1.2,w+4,u*3);ctx.fillStyle='#f6f9ff';ctx.beginPath();ctx.moveTo(0,g.fenceY-u*1.2);for(let i=0;i<=16;i++)ctx.quadraticCurveTo(w*(i-.5)/16,g.fenceY-u*2.6,w*i/16,g.fenceY-u*1.4);ctx.lineTo(w,g.fenceY);ctx.lineTo(0,g.fenceY);ctx.fill();ctx.fillStyle='rgba(150,172,214,.45)';ctx.fillRect(0,g.fenceY-u*1.5,w,u*.6);
    const wrx=w*.14,wry=g.fenceY+(h-g.fenceY)*.4,wrr=Math.min(u*7,(h-g.fenceY)*.3);if(wrr>10){ctx.strokeStyle='#2f6b47';ctx.lineWidth=wrr*.45;ctx.beginPath();ctx.arc(wrx,wry,wrr,0,6.283);ctx.stroke();for(let i=0;i<7;i++){ctx.fillStyle='#d8343f';ctx.beginPath();ctx.arc(wrx+Math.cos(i*.9)*wrr,wry+Math.sin(i*.9)*wrr,wrr*.12,0,6.283);ctx.fill()}ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(wrx,wry+wrr);ctx.lineTo(wrx-wrr*.4,wry+wrr*1.5);ctx.lineTo(wrx+wrr*.4,wry+wrr*1.5);ctx.fill()}
    if(show&&ck)drawCookie(ctx,ck,kx,ky,kr,1,rot);
    if(fed<0){text(ctx,`Feed cookie ${n} to the reindeer!`,w/2,u*7,fs)}
    if(react&&fed>2.2){const r=fed-2.2,k=Math.min(1,r*3);const L={love:['MMMMM! The BEST!','#ffe27a'],meh:['Meh. It’s… fine.','#fff3c4'],spit:['PTOOEY! Bleh!','#ffd0c8']}[react];ctx.save();ctx.translate(w/2,u*9);ctx.scale(.6+.4*k,.6+.4*k);text(ctx,L[0],0,0,fs*1.5,L[1]);ctx.restore()}
    }
   // particles
   parts=parts.filter(p=>(p.life-=dt*(p.kind==='heart'?.5:1))>0);parts.forEach(p=>{const sc=Math.min(w,h)/100;p.vy+=dt*(p.kind==='heart'?-.2:3);p.x+=p.vx*dt*sc*30;p.y+=p.vy*dt*sc*30;p.rot+=p.vr*dt;ctx.save();ctx.globalAlpha=Math.min(1,p.life*1.5);ctx.translate(p.x,p.y);ctx.rotate(p.kind==='heart'?Math.sin(p.rot)*.3:p.rot);
    if(p.kind==='heart'){const hs=sc*3*p.r+sc;ctx.fillStyle=p.col;ctx.beginPath();ctx.moveTo(0,hs*.9);ctx.bezierCurveTo(-hs*1.4,-hs*.1,-hs*.6,-hs*1.1,0,-hs*.35);ctx.bezierCurveTo(hs*.6,-hs*1.1,hs*1.4,-hs*.1,0,hs*.9);ctx.fill()}
    else{const cs=sc*(p.kind==='chunk'?3.2:1.2)*p.r;ctx.fillStyle=p.col;ctx.strokeStyle='rgba(120,60,20,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-cs,-cs*.6);ctx.lineTo(cs*.8,-cs);ctx.lineTo(cs,cs*.7);ctx.lineTo(-cs*.5,cs);ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore()});
   btns.forEach((b,i)=>{if(phase==='feed'||phase==='result'){plate(ctx,b,false,foc===i,u);text(ctx,{feed:'Feed him!',next:'Next baker',end:done.length>=MAX?'See the results':'All done'}[b.id],b.x+b.w/2,b.y+b.h/2,Math.min(b.h*.38,fs),b.kind==='ghost'?'#3b2414':'#fff',b.kind==='ghost'?'#fffaf0':'#173f27')}});
   if(!grain){const g=document.createElement('canvas');g.width=g.height=160;const gx=g.getContext('2d');const d=gx.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const q=Math.random();d.data[i]=80;d.data[i+1]=60;d.data[i+2]=50;d.data[i+3]=q<.55?0:Math.pow(q,5)*60}gx.putImageData(d,0,0);grain=ctx.createPattern(g,'repeat')}ctx.fillStyle=grain;ctx.fillRect(0,0,w,h);
   api.score(`Cookie ${n}${done.length?` · Loved ${done.filter(d=>d.r==='love').length}`:''}`);
  });
 }};

/* ===================== Door 23: Wobbly Sleigh ===================== */
/* Door 23 now belongs to the North Pole thread (games_door2324.js); this version is kept as a spare and no longer replaces GAMES[23]. */
SPARE_GAMES['Wobbly Sleigh (mountaintop)']={title:'Wobbly Sleigh',type:'Balance',icon:'gift',startLabel:'Hold on tight!',againLabel:'Balance again',
 how:'The sleigh is piled sky-high with presents and it’s windy on the mountaintop! Tap or hold the left and right sides of the screen (or the arrow keys) to push the stack back up when it leans. More presents keep landing on top. If one tumbles off, tap it quick to catch it! Hold on until sunrise.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();
  let T=0,th=0,om=0,n=5,lost=0,saved=0,push=0,keys={},wind=0,gust=null,gustWait=4,dropWait=5,dropping=null,falling=[],done=false,fin=0,clock=0;const DUR=60;
  const boxes=[...Array(16)].map((_,i)=>({wrap:WRAPS[i%WRAPS.length],w:rnd(.85,1.25),h:rnd(.6,.85)}));
  api.on(C.c,'pointerdown',e=>{const [px,py]=C.pos(e);// catching a tumbling present first
   for(const f of falling){if(!f.caught&&Math.hypot(px-f.x,py-f.y)<f.s*1.1){catchIt(f);return}}push=px<C.w/2?-1:1;C.c.setPointerCapture&&C.c.setPointerCapture(e.pointerId)});
  api.on(C.c,'pointerup',()=>push=0);api.on(C.c,'pointercancel',()=>push=0);
  api.key((e,down)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=down;return true}if((e.key==='Enter'||e.key===' ')&&down){const f=falling.find(f=>!f.caught);if(f)catchIt(f);return true}});
  function catchIt(f){f.caught=1;saved++;n++;sfx.good();fx.add(f.x,f.y,'Caught it!','#dff7e2')}
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;const go=T>1.6&&!done;if(go)clock+=dt;const day=clamp(clock/DUR,0,1);
   // physics: an upside-down pendulum that gets harder as it grows
   const hold=push||(keys.ArrowLeft?-1:0)+(keys.ArrowRight?1:0);
   if(go){gustWait-=dt;if(!gust&&gustWait<=0){gust={dir:R()<.5?-1:1,t:0,len:rnd(1.2,2.2),str:rnd(.6,1.1)*(1+day*.6)};gustWait=rnd(3,5.5)-day*1.2}
    if(gust){gust.t+=dt;if(gust.t>gust.len)gust=null}
    const Lk=1+n*.09;const grav=1.6/Lk*Math.sin(th)*2.2*(.6+.6*day);const gw=gust?gust.dir*gust.str*Math.sin(Math.min(1,gust.t/gust.len)*Math.PI)*.9/Lk:0;const drift=(Math.sin(T*.9)*.15+Math.sin(T*2.3)*.1)*(.4+.6*day);
    om+=(grav+gw+drift/Lk-hold*3.4)*dt;om*=Math.pow(.3,dt);th+=om*dt;
    dropWait-=dt;if(dropWait<=0&&n<16&&!dropping){dropping={y:-u*10,i:n};dropWait=rnd(4,6)}
    if(Math.abs(th)>.72&&n>1){// the top present tumbles off
     n--;lost++;const side=Math.sign(th);falling.push({x:0,y:0,vx:side*u*30,vy:-u*20,rot:0,s:0,b:boxes[n],t:0,init:1,side});th*=.25;om*=.2;sfx.bad()}}
   // its own world: a windy mountaintop at night that slowly turns to dawn
   const hy=h*.62;skyG(ctx,w,0,hy+2,[mixC('#0b1434','#3b4f96',day),mixC('#24305e','#c98a8a',day),mixC('#5a5f8e','#ffcf96',day)]);
   stars(ctx,w,hy*.9,T,1-day*1.3);
   if(day<.85){ctx.save();ctx.globalAlpha=(1-day/.85)*.5;ctx.globalCompositeOperation='lighter';for(let k=0;k<2;k++){const ag=ctx.createLinearGradient(0,h*.05,0,h*.4);ag.addColorStop(0,'rgba(80,255,180,0)');ag.addColorStop(.5,k?'rgba(90,200,255,.35)':'rgba(80,255,170,.4)');ag.addColorStop(1,'rgba(80,255,180,0)');ctx.fillStyle=ag;ctx.beginPath();for(let i=0;i<=40;i++){const X=w*i/40,Y=h*(.12+k*.08)+Math.sin(i*.35+T*.4+k*2)*h*.05;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}for(let i=40;i>=0;i--){const X=w*i/40,Y=h*(.3+k*.06)+Math.sin(i*.3+T*.5+k)*h*.05;ctx.lineTo(X,Y)}ctx.closePath();ctx.fill()}ctx.restore()}
   moon(ctx,w*(.18+day*.25),h*(.14+day*.5),Math.min(w,h)*.045,1-day*1.2);
   if(day>.55){const sy=hy-(day-.55)/.45*h*.16,sr=Math.min(w,h)*.07;const sg2=ctx.createRadialGradient(w*.74,sy,0,w*.74,sy,sr*5);sg2.addColorStop(0,'rgba(255,220,140,.7)');sg2.addColorStop(1,'rgba(255,220,140,0)');ctx.fillStyle=sg2;ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.arc(w*.74,sy,sr,0,6.283);ctx.fill()}
   const wob=gust?gust.dir*Math.sin(Math.min(1,gust.t/gust.len)*Math.PI):0;
   range(ctx,w,hy,h*.2,3,[mixC('#5d6f9e','#c8a0b8',day),mixC('#7d8cb4','#e8c0b0',day)],mixC('#e4ecf8','#fff0e0',day),T*2,6);
   range(ctx,w,hy+h*.08,h*.18,7,[mixC('#3f5584','#9a7a9a',day),mixC('#5a6e9c','#c09aa0',day)],mixC('#f0f5fc','#fff4ea',day),T*5,5);
   // the summit we stand on
   const sumY=h*.78;const sm=ctx.createLinearGradient(0,sumY-h*.05,0,h);sm.addColorStop(0,mixC('#e8f0fb','#fff3e6',day));sm.addColorStop(1,mixC('#9fb3d6','#e0c4c0',day));ctx.fillStyle=sm;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,sumY+h*.06);ctx.bezierCurveTo(w*.2,sumY-h*.02,w*.4,sumY-h*.03,w*.55,sumY-h*.02);ctx.bezierCurveTo(w*.75,sumY,w*.9,sumY+h*.03,w,sumY+h*.05);ctx.lineTo(w,h);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(120,140,190,.25)';ctx.beginPath();ctx.ellipse(w*.2,sumY+h*.12,w*.18,h*.02,0,0,6.283);ctx.ellipse(w*.8,sumY+h*.15,w*.15,h*.018,0,0,6.283);ctx.fill();
   for(const [px,ph,sd] of[[.06,.2,1],[.12,.14,2],[.93,.22,3],[.87,.13,4]]){ctx.save();ctx.translate(w*px,sumY+h*.07);ctx.rotate(wob*.06*(1+sd*.1));pineV(ctx,0,0,h*ph,'#1f4a3a','#2f6b52',mixC('#eef4fb','#fff4ea',day));ctx.restore()}
   // the reindeer team waiting in front of the sleigh
   const ds=clamp(h*.17,40,150);for(let k=0;k<2;k++)deerSide(ctx,w/2+clamp(u*1.1,4,11)*24+k*ds*.95,h*.885-k*ds*.04,ds*(1-k*.08),T+k*1.3,1,gust?Math.min(1,gust.t*2)*(gust.dir>0?1:-1):0);
   ctx.strokeStyle='#8a5a2e';ctx.lineWidth=Math.max(1.5,u*.35);ctx.beginPath();ctx.moveTo(w/2+clamp(u*1.1,4,11)*17,h*.885-clamp(u*1.1,4,11)*5);ctx.quadraticCurveTo(w/2+clamp(u*1.1,4,11)*21,h*.885-ds*.3,w/2+clamp(u*1.1,4,11)*24-ds*.3,h*.885-ds*.55);ctx.stroke();
   // wind streaks during a gust
   if(gust){ctx.strokeStyle=`rgba(255,255,255,${.5*Math.abs(wob)})`;ctx.lineWidth=Math.max(1.5,u*.35);ctx.lineCap='round';for(let i=0;i<9;i++){const yy=h*(.15+i*.08),len=w*.12,xx=(((T*w*.9*gust.dir+i*w*.37)%(w*1.3))+w*1.3)%(w*1.3)-w*.15;ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+len*.5*gust.dir,yy-u,xx+len*gust.dir,yy);ctx.stroke()}}
   snowfall(ctx,w,h,T,70,wob*2,.75);
   // the sleigh and the stack
   const bx=w/2,by=h*.885,bs=clamp(u*1.1,4,11);
   ctx.save();ctx.translate(bx,by);ctx.lineJoin='round';ctx.lineCap='round';const sink=new Path2D();
   ctx.fillStyle='rgba(120,140,190,.3)';ctx.beginPath();ctx.ellipse(0,bs*2.4,bs*19,bs*1.6,0,0,6.283);ctx.fill();
   // runners with a curl at the front
   ctx.strokeStyle='#b8862a';ctx.lineWidth=bs*1.1;ctx.beginPath();ctx.moveTo(-bs*15,bs*2);ctx.lineTo(bs*14,bs*2);ctx.bezierCurveTo(bs*19,bs*2,bs*21,-bs*1,bs*19,-bs*3.5);ctx.bezierCurveTo(bs*18,-bs*5,bs*16,-bs*3.5,bs*17.2,-bs*2.4);ctx.stroke();ctx.strokeStyle='rgba(34,26,30,.85)';ctx.lineWidth=Math.max(1,bs*.25);ctx.stroke();
   ctx.strokeStyle='#8a6420';ctx.lineWidth=bs*.6;for(const sx of[-bs*10,bs*7]){ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,bs*2);ctx.stroke()}
   const body=new Path2D();body.moveTo(-bs*14.5,-bs*7);body.lineTo(bs*11,-bs*6.5);body.bezierCurveTo(bs*14,-bs*6.4,bs*15,-bs*9,bs*14.5,-bs*11);body.bezierCurveTo(bs*17.5,-bs*11.5,bs*19,-bs*8,bs*17,-bs*4);body.bezierCurveTo(bs*15,-bs*.5,bs*12,0,bs*9,0);body.lineTo(-bs*12,0);body.bezierCurveTo(-bs*15,0,-bs*16,-bs*4,-bs*14.5,-bs*7);body.closePath();
   const bgd=ctx.createLinearGradient(0,-bs*11,0,0);bgd.addColorStop(0,'#d8424a');bgd.addColorStop(1,'#8f1e28');ctx.fillStyle=bgd;ctx.fill(body);
   ctx.save();ctx.clip(body);ctx.fillStyle='rgba(255,240,220,.18)';ctx.beginPath();ctx.ellipse(-bs*4,-bs*5.5,bs*12,bs*1.6,0,0,6.283);ctx.fill();ctx.restore();
   ctx.strokeStyle='rgba(34,26,30,.9)';ctx.lineWidth=Math.max(1.4,bs*.35);ctx.stroke(body);
   // gold scrollwork
   ctx.strokeStyle='#f2c14e';ctx.lineWidth=Math.max(1.5,bs*.45);ctx.beginPath();ctx.moveTo(-bs*12.5,-bs*3.2);ctx.lineTo(bs*9,-bs*3.2);ctx.stroke();for(const sx of[-bs*8,-bs*1,bs*6]){ctx.beginPath();ctx.arc(sx,-bs*3.2,bs*1.4,Math.PI,Math.PI*2.2);ctx.stroke()}
   ctx.beginPath();ctx.arc(bs*15.6,-bs*8.4,bs*1.4,0,Math.PI*1.6);ctx.stroke();
   ctx.restore();
   let x=bx,y=by-bs*6,ang=0;const tops=[];for(let i=0;i<n;i++){const b=boxes[i];const bw=bs*12*b.w,bh=bs*12*b.h;ang=th*Math.pow((i+1)/Math.max(n,1),1.3);const cx=x+Math.sin(ang)*bh/2,cy=y-Math.cos(ang)*bh/2;present(ctx,cx,cy,bw,bh,b.wrap[0],b.wrap[1],ang);x+=Math.sin(ang)*bh;y-=Math.cos(ang)*bh;tops.push([x,y,ang])}
   const top=tops[tops.length-1]||[bx,by-bs*6,0];
   // a new present lands on top
   if(dropping){dropping.y+=dt*h*.9;const b=boxes[dropping.i];const ty=top[1]-bs*12*b.h/2;const dx=top[0]+Math.sin(top[2])*bs*6;if(dropping.y>=ty){n++;dropping=null;om+=(R()<.5?-1:1)*.25;sfx.pop();fx.add(top[0],top[1]-bs*8,'Thump!','#fff3c4')}else present(ctx,dx,dropping.y,bs*12*b.w,bs*12*b.h,b.wrap[0],b.wrap[1],0)}
   // tumbling presents (tap to catch)
   for(let i=falling.length-1;i>=0;i--){const f=falling[i];if(f.init){f.x=top[0];f.y=top[1];f.s=bs*12*f.b.w*.6;f.init=0}f.t+=dt;if(f.caught){falling.splice(i,1);continue}f.vy+=u*80*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=dt*6*f.side;
    present(ctx,f.x,f.y,bs*12*f.b.w,bs*12*f.b.h,f.b.wrap[0],f.b.wrap[1],f.rot);if(f.t<1.2){ctx.strokeStyle=`rgba(255,240,150,${.6+.4*Math.sin(T*14)})`;ctx.lineWidth=u*.5;ctx.beginPath();ctx.arc(f.x,f.y,f.s*1.1,0,6.283);ctx.stroke()}
    if(f.y>h+u*20){falling.splice(i,1)}}
   // wind streaks
   if(gust){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=u*.4;ctx.lineCap='round';for(let i=0;i<8;i++){const yy=h*(.15+i*.08),xx=((T*w*.9*gust.dir+i*w*.37)%w+w)%w;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+gust.dir*u*12,yy+Math.sin(T*6+i)*u);ctx.stroke()}if(gust.t<.5)text(ctx,gust.dir<0?'← Gust!':'Gust! →',w/2,h*.12,clamp(u*4,16,34),'#dff1ff')}
   // push hints at the sides
   ctx.globalAlpha=.55+(hold<0?.4:0);text(ctx,'‹',u*5,h*.5,clamp(u*10,40,90));ctx.globalAlpha=.55+(hold>0?.4:0);text(ctx,'›',w-u*5,h*.5,clamp(u*10,40,90));ctx.globalAlpha=1;
   // the lean meter
   const mx=w/2,my=h*.955,mw=clamp(w*.3,120,320);ctx.fillStyle='rgba(255,250,238,.85)';rr(ctx,mx-mw/2,my-u*1.2,mw,u*2.4,u*1.2);ctx.fill();ctx.fillStyle='rgba(198,47,58,.35)';ctx.fillRect(mx-mw/2,my-u*1.2,mw*.12,u*2.4);ctx.fillRect(mx+mw*.38,my-u*1.2,mw*.12,u*2.4);ctx.fillStyle=Math.abs(th)>.45?'#c62f3a':'#2f6b47';ctx.beginPath();ctx.arc(mx+clamp(th/.72,-1,1)*mw*.46,my,u*1.5,0,6.283);ctx.fill();
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);
   const left=Math.max(0,Math.ceil(DUR-clock));api.score(`Presents ${n} · Lost ${lost} · ${left}s to sunrise`);
   if(go&&clock>=DUR){done=true;sfx.win()}
   if(done){fin+=dt;title(ctx,'Sunrise!',w,h*.7,Math.min(1,fin*2));if(fin>1.6&&fin-dt<=1.6)api.end({stars:lost===0?3:lost<=2?2:1,title:lost===0?'Not a single present lost!':'You made it to sunrise!',text:`The sleigh arrived with <b>${n}</b> presents stacked up${lost?` (${lost} tumbled off${saved?`, and you caught ${saved}`:''})`:''}.`})}});
 }};
})();

/* Doors 17 and 21 are built by the forest thread in games_door1721.js; it loads after this file so its GAMES[17] and GAMES[21] win. */
(function(){const s=document.createElement("script");s.src="games_door1721.js";s.charset="utf-8";s.onerror=()=>{};document.head.append(s)})();
