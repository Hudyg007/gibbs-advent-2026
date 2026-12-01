/* ===== Doors 23 and 24 (own file, loaded by a one-line loader at the end of doors.js) =====
   23 Wobbly Sleigh: night sleigh ride to sunrise, keep the tower of presents balanced.
   24 Santa's Big Night: the Christmas Eve finale. */
(function(){
if(!window.GAMES||!window.GKIT||window.__games2324)return;window.__games2324=1;
const {rnd,pick,sfx}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const text=(...a)=>GKIT.text(...a),title=(...a)=>GKIT.title(...a);
const T2=(f,t,d,v,ty)=>{try{tone(f,t,d,v,ty)}catch(e){}};
const jingle=(v=.025)=>{for(let i=0;i<5;i++)T2(rnd(2200,3400),i*.035,.12,v,'triangle')};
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


/* ================= Door 23: Wobbly Sleigh ================= */
const NIGHT=[['#0a1430','#1b2b58','#34477a'],['#27305e','#7d5f93','#e79a86'],['#5d8fd0','#f2b8a0','#ffd9a0']];
const pal=(p,keys)=>{const k=p<.62?0:p<.88?(p-.62)/.26:1+(p-.88)/.12;const i=Math.min(1,Math.floor(k)),t=clamp(k-i,0,1);return keys[i].map((c,j)=>mixC(c,keys[Math.min(2,i+1)][j],t))};
const hexOf=s=>{if(s[0]==='#')return s;const m=s.match(/\d+/g).map(Number);return'#'+m.map(v=>v.toString(16).padStart(2,'0')).join('')};
const palH=(p,keys)=>pal(p,keys).map(hexOf);

/* the sleigh, Santa and the elf, drawn in centi-units (100 = one present width), runners on y=0, facing right */
function sleighBody(ctx,t,nf,elfLean,net){
 const ink='rgba(40,22,18,.65)';ctx.lineJoin='round';ctx.lineCap='round';
 // runners
 ctx.strokeStyle='#2c2230';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-178,-5);ctx.lineTo(118,-5);ctx.quadraticCurveTo(168,-5,162,-42);ctx.stroke();
 ctx.beginPath();ctx.arc(150,-44,11,0,Math.PI*1.4,true);ctx.stroke();
 ctx.strokeStyle='#e6b34a';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-176,-7);ctx.lineTo(118,-7);ctx.quadraticCurveTo(164,-7,159,-42);ctx.stroke();
 ctx.strokeStyle='#2c2230';ctx.lineWidth=6;[-128,-40,48].forEach(x=>{ctx.beginPath();ctx.moveTo(x,-6);ctx.lineTo(x+6,-24);ctx.stroke()});
 // body
 const body=new Path2D();body.moveTo(-170,-76);body.lineTo(-163,-30);body.quadraticCurveTo(-160,-20,-142,-20);body.lineTo(82,-20);body.quadraticCurveTo(142,-20,146,-72);
 body.quadraticCurveTo(150,-124,120,-136);body.quadraticCurveTo(98,-142,102,-122);body.quadraticCurveTo(118,-114,112,-82);body.lineTo(100,-64);body.lineTo(30,-64);
 body.quadraticCurveTo(22,-104,-6,-104);body.lineTo(-14,-104);body.quadraticCurveTo(-22,-78,-34,-76);body.closePath();
 const g=ctx.createLinearGradient(0,-140,0,-20);g.addColorStop(0,'#e2474f');g.addColorStop(.6,'#b8242f');g.addColorStop(1,'#7e1520');ctx.fillStyle=g;ctx.fill(body);
 ctx.save();ctx.clip(body);ctx.fillStyle='rgba(255,230,220,.18)';ctx.beginPath();ctx.ellipse(-60,-62,120,14,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(30,0,10,.2)';ctx.fillRect(-180,-34,340,20);ctx.restore();
 ctx.strokeStyle=ink;ctx.lineWidth=2.6;ctx.stroke(body);
 // gold trim and a swirl
 ctx.strokeStyle='#f2c454';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(-160,-46);ctx.lineTo(96,-46);ctx.quadraticCurveTo(126,-50,128,-84);ctx.stroke();
 ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-150,-32);ctx.lineTo(88,-32);ctx.stroke();
 ctx.beginPath();ctx.moveTo(-40,-46);ctx.bezierCurveTo(-30,-62,-8,-62,-10,-50);ctx.bezierCurveTo(-12,-42,-24,-44,-22,-52);ctx.stroke();
 ctx.beginPath();ctx.moveTo(-80,-46);ctx.bezierCurveTo(-90,-62,-112,-62,-110,-50);ctx.bezierCurveTo(-108,-42,-96,-44,-98,-52);ctx.stroke();
 ctx.fillStyle='#f2c454';ctx.beginPath();ctx.arc(-60,-52,4,0,6.283);ctx.fill();
 // lantern on the front curl
 const lx=118,ly=-128;ctx.strokeStyle='#2c2230';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(lx,ly-12);ctx.lineTo(lx+16,ly-22);ctx.lineTo(lx+22,ly-8);ctx.stroke();
 if(nf>0){const gl=ctx.createRadialGradient(lx+22,ly+6,0,lx+22,ly+6,90);gl.addColorStop(0,`rgba(255,214,120,${.55*nf})`);gl.addColorStop(1,'rgba(255,214,120,0)');ctx.fillStyle=gl;ctx.fillRect(lx-70,ly-84,184,180)}
 ctx.fillStyle='#2c2230';rr(ctx,lx+14,ly-8,16,24,3);ctx.fill();ctx.fillStyle=nf>.05?'#ffdc8a':'#f3d9a2';rr(ctx,lx+16.5,ly-5,11,17,2);ctx.fill();
 // Santa
 const sb=Math.sin(t*9)*1.5;ctx.save();ctx.translate(0,sb);
 ctx.fillStyle='#b8242f';ctx.beginPath();ctx.ellipse(64,-96,30,36,.08,0,6.283);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2.2;ctx.stroke();
 ctx.fillStyle='#22161c';ctx.fillRect(36,-84,56,9);ctx.fillStyle='#f2c454';ctx.fillRect(74,-86,11,13);ctx.fillStyle='#22161c';ctx.fillRect(77,-83,5,7);
 ctx.fillStyle='#f6f1e6';ctx.beginPath();ctx.ellipse(66,-62,34,7,0,0,6.283);ctx.fill();
 // arm and mitten forward to the reins
 ctx.strokeStyle='#b8242f';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(72,-110);ctx.quadraticCurveTo(96,-104,104,-92);ctx.stroke();ctx.fillStyle='#2f6b3e';ctx.beginPath();ctx.arc(106,-90,8,0,6.283);ctx.fill();
 // head
 ctx.fillStyle='#f3cfae';ctx.beginPath();ctx.arc(70,-142,19,0,6.283);ctx.fill();
 ctx.fillStyle='#fbf8f0';ctx.beginPath();ctx.moveTo(56,-140);ctx.quadraticCurveTo(58,-104,80,-102);ctx.quadraticCurveTo(98,-108,90,-140);ctx.quadraticCurveTo(76,-128,56,-140);ctx.fill();ctx.strokeStyle='rgba(60,50,60,.35)';ctx.lineWidth=1.6;ctx.stroke();
 ctx.beginPath();ctx.ellipse(82,-140,9,4,-.2,0,6.283);ctx.fillStyle='#fbf8f0';ctx.fill();
 ctx.fillStyle='#e89a8a';ctx.beginPath();ctx.arc(87,-146,4.5,0,6.283);ctx.fill();ctx.fillStyle='#2a1d1d';ctx.beginPath();ctx.arc(80,-152,2.4,0,6.283);ctx.fill();
 ctx.fillStyle='rgba(230,110,110,.35)';ctx.beginPath();ctx.arc(74,-145,4,0,6.283);ctx.fill();
 ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(52,-152);ctx.quadraticCurveTo(62,-184,30,-178+Math.sin(t*5)*3);ctx.lineTo(28,-170);ctx.quadraticCurveTo(50,-170,88,-154);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fbf8f0';ctx.beginPath();ctx.arc(28,-174+Math.sin(t*5)*3,6.5,0,6.283);ctx.fill();rr(ctx,50,-160,40,10,5);ctx.fill();
 ctx.restore();
 // the elf on the back step with a net
 ctx.save();ctx.translate(-196,-8);ctx.rotate(elfLean*.18);
 ctx.fillStyle='#2f7a48';ctx.beginPath();ctx.moveTo(-14,-10);ctx.lineTo(14,-10);ctx.lineTo(10,-52);ctx.lineTo(-10,-52);ctx.closePath();ctx.fill();
 ctx.fillStyle='#c62f3a';ctx.fillRect(-12,-30,24,5);ctx.strokeStyle='#3a2a20';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-6,-10);ctx.lineTo(-7,0);ctx.moveTo(6,-10);ctx.lineTo(8,0);ctx.stroke();
 ctx.fillStyle='#f3cfae';ctx.beginPath();ctx.arc(2,-63,12,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(12,-66);ctx.lineTo(22,-72);ctx.lineTo(12,-60);ctx.fill();
 ctx.fillStyle='#2a1d1d';ctx.beginPath();ctx.arc(7,-65,1.8,0,6.283);ctx.fill();
 ctx.fillStyle='#2f7a48';ctx.beginPath();ctx.moveTo(-11,-70);ctx.quadraticCurveTo(-4,-96,-24,-104);ctx.lineTo(14,-70);ctx.closePath();ctx.fill();ctx.fillStyle='#f6f1e6';ctx.beginPath();ctx.arc(-24,-104,4.5,0,6.283);ctx.fill();
 // net pole: rests upright, swings out when catching
 ctx.save();ctx.translate(10,-40);ctx.rotate(-.25+net*1.6);ctx.strokeStyle='#8a5a30';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-80);ctx.stroke();
 ctx.strokeStyle='#e8e2d6';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-96,12,17,0,0,6.283);ctx.stroke();ctx.strokeStyle='rgba(240,236,228,.6)';ctx.lineWidth=1.2;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*7,-110);ctx.lineTo(i*4,-82);ctx.stroke()}ctx.restore();
 // arms reach toward the stack when pushing
 ctx.strokeStyle='#2f7a48';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(6,-46);ctx.lineTo(24+Math.max(0,elfLean)*14,-56-Math.abs(elfLean)*6);ctx.stroke();
 ctx.restore();}

/* a galloping reindeer, centi-units, hooves near y=0 */
function reindeerG(ctx,ph,nose,nf){
 const ink='rgba(40,22,18,.6)',dk='#6a4224',bob=-Math.abs(Math.sin(ph))*7;ctx.lineCap='round';ctx.lineJoin='round';
 const leg=(hx,hy,a,b,back)=>{ctx.strokeStyle=back?'#5a361c':dk;ctx.lineWidth=9;const kx=hx+Math.sin(a)*34,ky=hy+Math.cos(a)*34,fx=kx+Math.sin(a+b)*36,fy=ky+Math.cos(a+b)*36;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(kx,ky);ctx.lineTo(fx,fy);ctx.stroke();ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.ellipse(fx,fy+2,6,4,a+b,0,6.283);ctx.fill()};
 ctx.save();ctx.translate(0,bob);
 // far legs
 leg(34,-78,Math.sin(ph+.6)*.75,-Math.max(0,Math.sin(ph+2.2))*1.1,1);leg(-36,-80,-Math.sin(ph+.3)*.8,Math.max(0,Math.sin(ph-1))*1.2,1);
 // tail and body
 ctx.fillStyle='#f6f1e6';ctx.beginPath();ctx.ellipse(-62,-100,9,6,-.5,0,6.283);ctx.fill();
 const g=ctx.createLinearGradient(0,-112,0,-60);g.addColorStop(0,'#b07844');g.addColorStop(1,'#7c4c26');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-88,58,24,-.04,0,6.283);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2.2;ctx.stroke();
 ctx.fillStyle='#e8d2a8';ctx.beginPath();ctx.ellipse(6,-70,36,7,0,0,6.283);ctx.fill();
 // neck and head
 ctx.fillStyle='#9c683a';ctx.beginPath();ctx.moveTo(30,-104);ctx.quadraticCurveTo(52,-140,72,-150);ctx.lineTo(86,-136);ctx.quadraticCurveTo(66,-112,56,-78);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#f0e2c4';ctx.beginPath();ctx.moveTo(48,-96);ctx.quadraticCurveTo(62,-124,78,-136);ctx.lineTo(70,-118);ctx.quadraticCurveTo(60,-104,56,-84);ctx.fill();
 ctx.save();ctx.translate(84,-148);ctx.rotate(.28);ctx.fillStyle='#a8703c';ctx.beginPath();ctx.ellipse(6,0,23,13,0,0,6.283);ctx.fill();ctx.strokeStyle=ink;ctx.stroke();
 ctx.fillStyle='#c99a6a';ctx.beginPath();ctx.ellipse(22,4,10,8,0,0,6.283);ctx.fill();
 if(nose){if(nf>0){const gl=ctx.createRadialGradient(32,3,0,32,3,40);gl.addColorStop(0,`rgba(255,60,60,${.7*nf})`);gl.addColorStop(1,'rgba(255,60,60,0)');ctx.fillStyle=gl;ctx.fillRect(-8,-37,80,80)}ctx.fillStyle='#ff3a3a'}else ctx.fillStyle='#2a1a10';
 ctx.beginPath();ctx.arc(31,2,nose?6.5:4.5,0,6.283);ctx.fill();ctx.fillStyle='#1d1210';ctx.beginPath();ctx.arc(6,-4,2.6,0,6.283);ctx.fill();
 ctx.fillStyle='#8a5a30';ctx.beginPath();ctx.ellipse(-12,-10,10,4,-.7,0,6.283);ctx.fill();
 ctx.strokeStyle='#d9c29a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-10);ctx.quadraticCurveTo(-10,-34,-26,-44);ctx.moveTo(-9,-24);ctx.lineTo(4,-36);ctx.moveTo(-17,-37);ctx.lineTo(-14,-52);ctx.moveTo(-20,-40);ctx.lineTo(-36,-38);ctx.stroke();ctx.restore();
 // harness and bells
 ctx.strokeStyle='#c62f3a';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(30,-108);ctx.quadraticCurveTo(42,-90,36,-68);ctx.stroke();ctx.beginPath();ctx.moveTo(-58,-90);ctx.lineTo(34,-92);ctx.stroke();
 ctx.fillStyle='#f2c454';[[38,-96],[38,-80],[-10,-92],[-34,-92]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,4.5,0,6.283);ctx.fill()});
 // near legs
 leg(28,-76,-Math.sin(ph+.6)*.75+.1,-Math.max(0,Math.sin(ph+5.3))*1.1,0);leg(-30,-78,Math.sin(ph+.3)*.8,Math.max(0,Math.sin(ph+2))*1.2,0);
 ctx.restore();}

function cabin(ctx,nf,t,big){ // centi-units, base at y=0
 const W=big?300:220,H=big?150:120;ctx.lineJoin='round';
 ctx.fillStyle='#5a3a2a';ctx.fillRect(W*.22,-H-86,22,60);
 const g=ctx.createLinearGradient(0,-H,0,0);g.addColorStop(0,'#8a5a3a');g.addColorStop(1,'#5e3a26');ctx.fillStyle=g;ctx.fillRect(-W/2,-H,W,H);
 ctx.strokeStyle='rgba(40,20,10,.35)';ctx.lineWidth=2;for(let y=-H+16;y<0;y+=16){ctx.beginPath();ctx.moveTo(-W/2,y);ctx.lineTo(W/2,y);ctx.stroke()}
 ctx.fillStyle='#3a2a2e';ctx.beginPath();ctx.moveTo(-W/2-22,-H+4);ctx.lineTo(0,-H-92);ctx.lineTo(W/2+22,-H+4);ctx.closePath();ctx.fill();
 ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(-W/2-28,-H+8);ctx.lineTo(0,-H-98);ctx.lineTo(W/2+28,-H+8);ctx.quadraticCurveTo(W/4,-H-4,0,-H+6);ctx.quadraticCurveTo(-W/4,-H-6,-W/2-28,-H+8);ctx.fill();
 const win=(x,y,w,h)=>{if(nf>0){const gl=ctx.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,w*1.6);gl.addColorStop(0,`rgba(255,200,110,${.45*nf})`);gl.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gl;ctx.fillRect(x-w,y-h,w*3,h*3)}
  ctx.fillStyle=mixC('#9fb4d8','#ffd27a',.25+nf*.75);ctx.fillRect(x,y,w,h);ctx.strokeStyle='#3a2418';ctx.lineWidth=4;ctx.strokeRect(x,y,w,h);ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.moveTo(x,y+h/2);ctx.lineTo(x+w,y+h/2);ctx.stroke();
  ctx.fillStyle='#f4f8ff';ctx.fillRect(x-4,y+h,w+8,6)};
 win(-W*.38,-H*.7,40,36);win(W*.38-40,-H*.7,40,36);if(big)win(-20,-H-52,40,30);
 ctx.fillStyle='#7a2a24';ctx.fillRect(-18,-70,36,70);ctx.fillStyle='#f2c454';ctx.beginPath();ctx.arc(10,-34,3,0,6.283);ctx.fill();
 ctx.strokeStyle='#2f6b3e';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,-88,12,0,6.283);ctx.stroke();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(0,-78,4,0,6.283);ctx.fill();
 if(big){ctx.strokeStyle='#2f6b3e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-W/2,-H+6);for(let i=1;i<=8;i++)ctx.quadraticCurveTo(-W/2+W*(i-.5)/8,-H+22,-W/2+W*i/8,-H+6);ctx.stroke();
  for(let i=0;i<9;i++){ctx.fillStyle=['#ff6a5a','#ffd25a','#7ad0ff','#9cff8a'][i%4];ctx.globalAlpha=.6+.4*Math.sin(t*3+i);ctx.beginPath();ctx.arc(-W/2+W*i/8,-H+12,5,0,6.283);ctx.fill()}ctx.globalAlpha=1}
 // smoke
 for(let i=0;i<4;i++){const k=(t*.35+i/4)%1;ctx.fillStyle=`rgba(230,234,245,${.35*(1-k)})`;ctx.beginPath();ctx.arc(W*.22+11+Math.sin(t+i)*8+k*30,-H-92-k*90,10+k*16,0,6.283);ctx.fill()}}

function lampPost(ctx,nf){ctx.fillStyle='#24222e';ctx.fillRect(-4,-230,8,230);ctx.fillRect(-12,-10,24,10);ctx.beginPath();ctx.moveTo(0,-230);ctx.quadraticCurveTo(0,-250,24,-250);ctx.lineTo(24,-244);ctx.quadraticCurveTo(6,-244,6,-230);ctx.fill();
 if(nf>0){const gl=ctx.createRadialGradient(24,-226,0,24,-226,110);gl.addColorStop(0,`rgba(255,214,130,${.5*nf})`);gl.addColorStop(1,'rgba(255,214,130,0)');ctx.fillStyle=gl;ctx.fillRect(-90,-340,230,230)}
 ctx.fillStyle='#24222e';ctx.beginPath();ctx.moveTo(14,-244);ctx.lineTo(34,-244);ctx.lineTo(30,-214);ctx.lineTo(18,-214);ctx.closePath();ctx.fill();ctx.fillStyle=mixC('#c9d2e6','#ffdc8a',nf);ctx.fillRect(19,-240,10,22);
 ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(-4,-150);ctx.lineTo(-22,-140);ctx.lineTo(-4,-132);ctx.fill();ctx.fillStyle='#2f6b3e';ctx.beginPath();ctx.arc(0,-150,9,0,6.283);ctx.fill()}

function rockHaz(ctx,log){if(log){ctx.fillStyle='#6a4428';rr(ctx,-55,-28,110,28,14);ctx.fill();ctx.fillStyle='#c79a6a';ctx.beginPath();ctx.ellipse(52,-14,9,13,0,0,6.283);ctx.fill();ctx.strokeStyle='#6a4428';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(52,-14,4,7,0,0,6.283);ctx.stroke()}
 else{ctx.fillStyle='#5c6478';ctx.beginPath();ctx.moveTo(-46,0);ctx.quadraticCurveTo(-44,-40,-6,-44);ctx.quadraticCurveTo(40,-42,46,0);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.ellipse(-12,-30,16,8,-.3,0,6.283);ctx.fill()}
 ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.ellipse(log?-6:-4,log?-28:-38,log?44:30,9,0,0,6.283);ctx.fill()}

function parachute(ctx,s,sway){ctx.save();ctx.rotate(sway);ctx.strokeStyle='rgba(60,40,40,.7)';ctx.lineWidth=1.4*s;ctx.beginPath();[-1,-.4,.4,1].forEach(k=>{ctx.moveTo(k*30*s,-62*s);ctx.lineTo(k*8*s,-14*s)});ctx.stroke();
 const n=6;for(let i=0;i<n;i++){ctx.fillStyle=i%2?'#f6f1e6':'#d8343f';ctx.beginPath();const a0=Math.PI+i*Math.PI/n,a1=a0+Math.PI/n;ctx.moveTo(0,-62*s);ctx.arc(0,-62*s,34*s,a0,a1);ctx.closePath();ctx.fill()}
 ctx.strokeStyle='rgba(60,30,30,.5)';ctx.lineWidth=1.6*s;ctx.beginPath();ctx.arc(0,-62*s,34*s,Math.PI,0);ctx.stroke();ctx.restore()}

const G23={title:'Wobbly Sleigh',type:'Balance',icon:'gift',startLabel:'Hold on tight!',againLabel:'Ride again',
 how:'Santa is racing home through the night with a wobbly tower of presents. Keep it upright! Hold left or right to push the stack back to the middle. Watch for gusts of wind, bumps in the road and hills. More presents float down on parachutes and the tower gets taller. If one tumbles, tap (or press OK) to catch it with the elf’s net. Hold on until sunrise!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=GKIT.Fx();
  const DUR=80,WR=GKIT.WRAPS;
  let T=0,run=0,d=0,v=3,L=.03,Lv=0,rot=0,hy=0,hyV=0,camH=0,S=0,keyL=0,keyR=0,hearts=3,score=0,steady=0,mult=1,state='ready',endT=0,slow=1,netA=0,tumbleCool=0,flash=0,shake=0,msg=null,nextGust=8,nextChute=4,nextRock=34,gust=null,saved=0,dropped=0,over=false,elfLean=0,windX=0;
  const stack=[],chutes=[],flying=[],lost=[],puffs=[],rocks=[],canopies=[],ptrs=new Map();let air=null,back=null;
  const mk=(gold)=>({w:rnd(.82,1.12),h:rnd(.5,.74),c:gold?[['#ffe08a','#d9a12a'],'#c62f3a']:pick(WR),j:rnd(-.05,.05),sq:0,gold});
  for(let i=0;i<3;i++)stack.push(mk());
  const hgtA=x=>clamp(.25+x/300,.25,1.15);
  const hgt=x=>hgtA(x)*(Math.sin(x*.085)*1.25+Math.sin(x*.2+1.3)*.5+Math.sin(x*.043+2)*.9);
  const slope=x=>(hgt(x+.05)-hgt(x-.05))/.1;
  const stackH=()=>stack.reduce((a,b)=>a+b.h,0);
  /* geometry of the stack in the sleigh's frame (centi-units, y down) */
  const geo=()=>{const H=Math.max(.5,stackH());let px=-96,py=-74,acc=0;const out=[];stack.forEach((b,i)=>{const fr=(acc+b.h/2)/H,a=L*(.55+.9*fr)+Math.sin(T*7+i)*Lv*.015;const cx=px+Math.sin(a)*b.h*50+b.j*100,cy=py-Math.cos(a)*b.h*50;out.push({x:cx,y:cy,a});px+=Math.sin(a)*b.h*100;py-=Math.cos(a)*b.h*100;acc+=b.h});return{list:out,tx:px,ty:py}};
  // sleigh frame -> world (relative x to sleigh, absolute height up)
  const toW=(lx,ly)=>{const c=Math.cos(rot),s=Math.sin(rot);return[(lx*c-ly*s)/100,hgt(d)+hy-(lx*s+ly*c)/100]};
  /* controls */
  const dir=()=>{let t=0;ptrs.forEach(v=>t+=v);return clamp(keyR-keyL+t,-1,1)};
  const tryCatch=()=>{if(!air||air.caught||state!=='go')return false;air.caught=true;back={b:air.b,t:0,x0:air.x,h0:air.h};air=null;netA=1;saved++;msg=null;score+=15;fx.add(SX(d+back.x0),SY(back.h0),'Saved! +15','#bff5c6');sfx.good();jingle();slow=1;return true};
  api.key((e,down)=>{const k=e.key;if(k==='ArrowLeft'){keyL=down?1:0;return true}if(k==='ArrowRight'){keyR=down?1:0;return true}
   if(down&&(k===' '||k==='Enter'||k==='ArrowUp'||k==='ArrowDown')){tryCatch();return true}return false});
  const cv=C.c;cv.style.touchAction='none';
  api.on(cv,'pointerdown',e=>{if(tryCatch())return;const [x]=C.pos(e);ptrs.set(e.pointerId,x<C.w/2?-1:1);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  api.on(cv,'pointermove',e=>{if(ptrs.has(e.pointerId)){const [x]=C.pos(e);ptrs.set(e.pointerId,x<C.w/2?-1:1)}});
  const up=e=>ptrs.delete(e.pointerId);api.on(cv,'pointerup',up);api.on(cv,'pointercancel',up);api.on(window,'blur',()=>{ptrs.clear();keyL=keyR=0});
  /* screen mapping, refreshed each frame */
  let sx=0,gy=0;const SX=x=>sx+(x-d)*S,SY=h=>gy-(h-camH)*S;
  const seedAt=(k,salt)=>{const r=seeded(((k*7919+salt*104729)%2147483646+2147483646)%2147483646+1);r();return r};
  const tumble=()=>{const g=geo(),b=stack.pop(),top=g.list[g.list.length-1];const [x,h]=toW(top.x,top.y);const sgn=Math.sign(L+rot)||1;
   air={b,x,h,vx:sgn*1.5-.4,vh:2.6,r:top.a,vr:sgn*2.4,t:0};L=sgn*.16;Lv=0;tumbleCool=.8;sfx.bad()};
  const bump=(k)=>{hyV=2.4;Lv-=k;shake=.25;jingle(.03);sfx.tick();for(let i=0;i<7;i++)puffs.push({x:d+rnd(-1.5,1.5),h:hgt(d),vx:rnd(-1.5,1),vh:rnd(.5,2),t:0,s:rnd(.07,.14)})};
  const endGame=(crash)=>{if(over)return;over=true;const n=stack.length;
   let stars,ttl,txt;if(crash){stars=run/DUR>.4?1:0;ttl='The tower toppled!';txt=`The presents went flying ${Math.round(run/DUR*100)}% of the way home. You saved <b>${saved}</b> with the net and scored <b>${Math.round(score)}</b>. Have another go!`}
   else{stars=hearts>=2?3:2;ttl='Home by sunrise!';txt=`Santa made it home with <b>${n}</b> present${n===1?'':'s'} still stacked on the sleigh. ${saved?`The elf’s net saved <b>${saved}</b>. `:''}Final score <b>${Math.round(score)}</b>.`}
   api.later(()=>api.end({stars,title:ttl,text:txt}),crash?2300:3200)};
  api.loop(dt0=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt0;
   const p=clamp(run/DUR,0,1),nf=1-smooth(.62,.95,p);
   slow+=((air&&!air.caught?.42:1)-slow)*Math.min(1,dt0*6);const dt=dt0*slow;
   if(state==='ready'&&T>1.6)state='go';
   const playing=state==='go';
   /* --- simulate --- */
   const D=playing?dir():0;elfLean+=(D-elfLean)*Math.min(1,dt0*10);
   if(state!=='end'){
    if(state==='go'){run+=dt;v=3+1.9*p}else if(state==='ready')v=3;else if(state==='arrive')v=Math.max(0,v-dt*1.6);else v=Math.max(0,v-dt*2.5);
    d+=v*dt;
   }
   rot+=(Math.atan(slope(d)*.8)-rot)*Math.min(1,dt*6);
   hyV-=13*dt;hy+=hyV*dt;if(hy<0){hy=0;hyV=0}
   camH+=(hgt(d)-camH)*Math.min(1,dt*5);
   const H=stackH(),wl=L+rot;
   let gA=0;if(gust){gust.t+=dt;if(gust.t>0)gA=gust.dir*gust.k*Math.sin(Math.PI*clamp(gust.t/gust.len,0,1));if(gust.t>gust.len)gust=null}
   windX+=((gust?gust.dir*(gust.t>0?1.6:.5):.15)-windX)*Math.min(1,dt*2);
   if(playing){
    const acc=(1.0+.62*H)*wl+1.6*rot-2.5*Lv+5.4*D+gA+Math.sin(T*1.9)*.25*p;
    Lv+=acc*dt;L+=Lv*dt;tumbleCool-=dt;
    if(Math.abs(L+rot)>.62&&tumbleCool<=0&&!air&&!back&&stack.length)tumble();
    if(Math.abs(L+rot)>.62&&(air||back||!stack.length)){L=clamp(L,-.62-rot,.62-rot);Lv*=-.3}
    if(Math.abs(wl)<.16){steady+=dt}else steady=Math.max(0,steady-dt*3);
    mult=1+Math.min(4,Math.floor(steady/4));score+=stack.length*mult*dt*.5;
    nextGust-=dt;if(nextGust<=0&&!gust){gust={dir:R()<.5?-1:1,k:2.4+3.2*p,len:1.6+.6*p,t:-1.5};nextGust=lerp(9,4.5,p)+rnd(0,2.5)}
    nextChute-=dt;if(nextChute<=0&&stack.length+chutes.length+(air?1:0)<10){const g=geo();const [tx]=toW(g.tx,g.ty);chutes.push({b:mk(R()<.12),x:tx+rnd(-1.6,1.6),h:camH+(gy/S)+1.2,ph:R()*6});nextChute=lerp(6.5,3.6,p)+rnd(0,2)}
    if(d>nextRock-12&&!rocks.some(r=>r.x===nextRock)){rocks.push({x:nextRock,log:R()<.4,hit:false});nextRock+=rnd(20,32)-p*9}
    if(run>=DUR){state='arrive';endT=0;score+=stack.length*20;msg={s:'Sunrise!',t:0};sfx.win();endGame(false)}
   }else if(state!=='ready'){Lv+=(-3*L-2.5*Lv)*dt;L+=Lv*dt}
   rocks.forEach(r=>{if(!r.hit&&r.x<=d+.4&&state==='go'){r.hit=true;bump(1.1+.7*p)}});
   for(let i=rocks.length-1;i>=0;i--)if(rocks[i].x<d-12)rocks.splice(i,1);
   stack.forEach(b=>b.sq=Math.max(0,b.sq-dt*3));
   /* falling present (catch window) */
   if(air){air.t+=dt;air.vh-=6.5*dt;air.x+=air.vx*dt;air.h+=air.vh*dt;air.r+=air.vr*dt;const gh=hgt(d+air.x);
    if(air.h-air.b.h/2<=gh){lost.push({b:air.b,x:d+air.x,r:air.r});for(let i=0;i<10;i++)puffs.push({x:d+air.x+rnd(-.4,.4),h:gh,vx:rnd(-1,1),vh:rnd(.8,2.4),t:0,s:rnd(.15,.3)});
     air=null;hearts--;dropped++;sfx.bad();shake=.3;flash=.4;msg={s:hearts>0?'Oh no!':'Timber!',t:0};
     if(hearts<=0){state='crash';const g=geo();stack.splice(0).forEach((b,i)=>{const q=g.list[i];const [x,hh]=toW(q.x,q.y);flying.push({b,x,h:hh,vx:rnd(-2.5,2.5),vh:rnd(1,4),r:q.a,vr:rnd(-5,5)})});endGame(true)}}}
   if(back){back.t+=dt0/.45;netA=Math.max(netA,1-back.t);if(back.t>=1){back.b.sq=1;stack.push(back.b);back=null}}
   netA=Math.max(0,netA-dt0*1.5);
   for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.vh-=7*dt;f.x+=f.vx*dt;f.h+=f.vh*dt;f.r+=f.vr*dt;const gh=hgt(d+f.x);if(f.h-f.b.h/2<=gh){lost.push({b:f.b,x:d+f.x,r:f.r});flying.splice(i,1)}}
   for(let i=chutes.length-1;i>=0;i--){const c=chutes[i];c.ph+=dt;const g=geo();const [tx,th]=toW(g.tx,g.ty);
    c.h-=dt*(.95+.4*p);c.x+=(tx-c.x)*Math.min(1,dt*(.9+.5*p))+Math.sin(c.ph*1.6)*dt*.5;
    if(state==='go'&&!back&&c.h-c.b.h/2<=th+.05&&Math.abs(c.x-tx)<.9){chutes.splice(i,1);c.b.sq=1;stack.push(c.b);Lv+=rnd(-.35,.35)+(c.x-tx)*.6;score+=c.b.gold?40:10;fx.add(SX(d+c.x),SY(th)-u*3,c.b.gold?'Golden! +40':'+10',c.b.gold?'#ffe08a':'#fff3c4');sfx.pop();
     canopies.push({x:c.x,h:c.h+1,t:0,vx:-1.2});continue}
    if(c.h<hgt(d+c.x)-1)chutes.splice(i,1)}
   for(let i=canopies.length-1;i>=0;i--){const q=canopies[i];q.t+=dt;q.h+=dt*1.4;q.x+=q.vx*dt-v*dt;if(q.t>3)canopies.splice(i,1)}
   for(let i=puffs.length-1;i>=0;i--){const q=puffs[i];q.t+=dt;q.vh-=4*dt;q.x+=q.vx*dt;q.h+=q.vh*dt;if(q.t>.9)puffs.splice(i,1)}
   for(let i=lost.length-1;i>=0;i--)if(lost[i].x<d-14)lost.splice(i,1);
   /* --- camera --- */
   const Ht=stackH()+(air?1:0);const tS=Math.min(w/8.2,h*.8/(Ht+3.4),u*22);S=S?S+(tS-S)*Math.min(1,dt0*2):tS;
   sx=w*.5-1.45*S;gy=h*.87;const shx=shake>0?(R()-.5)*shake*u*3:0;shake=Math.max(0,shake-dt0);
   /* --- draw: sky --- */
   ctx.save();ctx.translate(shx,0);
   const sk=pal(p,NIGHT);skyG(ctx,w,0,h,sk);
   stars(ctx,w,h*.6,T,1-smooth(.5,.82,p),23);
   moon(ctx,w*.16,lerp(h*.14,h*.7,smooth(.3,.9,p)),u*4.5,1-smooth(.75,.92,p));
   if(p>.78){const k=smooth(.78,1,p),sy=lerp(h*.72,h*.3,k),sr=u*7;const g=ctx.createRadialGradient(w*.8,sy,0,w*.8,sy,sr*6);g.addColorStop(0,`rgba(255,226,150,${.6*k})`);g.addColorStop(1,'rgba(255,200,150,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle=`rgba(255,236,170,${k})`;ctx.beginPath();ctx.arc(w*.8,sy,sr,0,6.283);ctx.fill()}
   const far=palH(p,[['#2b3c6c','#1c2b54'],['#5e5788','#6b5a86'],['#9aa0cc','#b6a6c6']]),snowT=hexOf(mixC('#c8d4f0','#fff1e8',smooth(.6,1,p)));
   range(ctx,w,h*.6,h*.24,11,far,snowT,d*S*.06,6);
   const mid=palH(p,[['#21345e','#172648'],['#4a4a78','#3c3c66'],['#7a8cbc','#6a7aa8']]);
   range(ctx,w,h*.72,h*.12,29,mid,hexOf(mixC('#b0bfe0','#fbeee6',smooth(.6,1,p))),d*S*.2,8);
   const pd=hexOf(mixC('#10262c','#1f4a3a',smooth(.55,1,p))),pl=hexOf(mixC('#1b3c3c','#2f6b52',smooth(.55,1,p))),psn=hexOf(mixC('#c8d4ef','#f6f1ee',smooth(.6,1,p)));
   {const sp=u*9,off=d*S*.34,k0=Math.floor(off/sp)-1;for(let i=k0;i<k0+w/sp+3;i++){const r=seedAt(i,3);if(r()<.35)continue;const x=i*sp-off+r()*sp*.6;pineV(ctx,x,h*.76+r()*h*.02,u*(7+r()*7),pd,pl,psn)}}
   // haze
   const hz=ctx.createLinearGradient(0,h*.55,0,h*.85);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(1,hexOf(sk[2])+'88');ctx.fillStyle=hz;ctx.fillRect(0,h*.55,w,h*.3);
   /* near roadside: fence, pines, cabins, lamps (world units) */
   const x0=d+(-sx)/S-3,x1=d+(w-sx)/S+3;
   ctx.strokeStyle=hexOf(mixC('#3a3048','#6a4a38',smooth(.6,1,p)));ctx.lineWidth=Math.max(1.5,S*.05);ctx.beginPath();
   for(let k=Math.floor(x0/1.3);k*1.3<x1;k++){const x=k*1.3,yy=SY(hgt(x)+.18);ctx.moveTo(SX(x),yy);ctx.lineTo(SX(x),yy-S*.55)}ctx.stroke();
   for(const hh of[.3,.48]){ctx.beginPath();for(let px=-10;px<=w+10;px+=10){const x=d+(px-sx)/S;const yy=SY(hgt(x)+.18)-S*hh;px<=-10?ctx.moveTo(px,yy):ctx.lineTo(px,yy)}ctx.stroke()}
   const objs=[];const SL=3.6;for(let k=Math.floor(x0/SL)-1;k*SL<x1+SL;k++){const r=seedAt(k,7),q=r();const x=k*SL+r()*1.2;const pc=.06+.55*smooth(.6,.97,x/316);
    const kind=q<pc?'cabin':q<pc+.42?'pine':q<pc+.52?'lamp':q<pc+.6?'pine2':'';if(kind)objs.push({x,kind,r:r()})}
   objs.forEach(o=>{const X=SX(o.x),Y=SY(hgt(o.x)+.35);ctx.save();ctx.translate(X,Y);ctx.scale(S/100*.9,S/100*.9);
    if(o.kind==='cabin')cabin(ctx,nf,T+o.r*9,o.r<.25);else if(o.kind==='lamp')lampPost(ctx,nf);else{ctx.restore();pineV(ctx,X,Y+S*.1,S*(o.kind==='pine2'?1.8:2.4+o.r*1.2),pd,pl,psn);return}
    ctx.restore()});
   /* the snowy road (ground) */
   const sn=palH(p,[['#c4d0ee','#7f93c4'],['#d9cde0','#9c8fb4'],['#fff4ec','#e2d2d4']]);
   ctx.beginPath();ctx.moveTo(-10,h+10);for(let px=-10;px<=w+10;px+=8){const x=d+(px-sx)/S;ctx.lineTo(px,SY(hgt(x)))}ctx.lineTo(w+10,h+10);ctx.closePath();
   const gg=ctx.createLinearGradient(0,gy-S,0,h);gg.addColorStop(0,sn[0]);gg.addColorStop(1,sn[1]);ctx.fillStyle=gg;ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=Math.max(1.5,S*.04);ctx.stroke();
   {const sp=S*.9,off=d*S,k0=Math.floor((off-sx)/sp)-1;for(let i=k0;i<k0+w/sp+3;i++){const r=seedAt(i,19),X=i*sp-off+sx+r()*sp,x=d+(X-sx)/S,Y=SY(hgt(x))+S*(.3+r()*1.6);if(Y>h)continue;const tw=.5+.5*Math.sin(T*3+i);ctx.fillStyle=`rgba(255,255,255,${(.35+.5*nf)*tw*r()})`;ctx.fillRect(X,Y,1.6,1.6);
     if(r()<.3){ctx.fillStyle='rgba(120,140,200,.12)';ctx.beginPath();ctx.ellipse(X,Y,S*(.3+r()*.5),S*.05,0,0,6.283);ctx.fill()}}}
   ctx.strokeStyle='rgba(90,110,170,.25)';ctx.lineWidth=Math.max(1,S*.03);for(const dd of[.12,.2]){ctx.beginPath();for(let px=-10;px<=w+10;px+=10){const x=d+(px-sx)/S;const yy=SY(hgt(x))+S*dd;px<=-10?ctx.moveTo(px,yy):ctx.lineTo(px,yy)}ctx.stroke()}
   // rocks and logs on the road
   rocks.forEach(r=>{ctx.save();ctx.translate(SX(r.x),SY(hgt(r.x))+S*.04);ctx.scale(S/100,S/100);rockHaz(ctx,r.log);ctx.restore();
    if(!r.hit&&r.x-d<7&&r.x-d>.5&&playing)text(ctx,'Bump!',SX(r.x),SY(hgt(r.x))-S*.8,u*(3+.25*Math.sin(T*10)),'#ffe27a')});
   // lost presents half sunk in the snow
   lost.forEach(l=>{const X=SX(l.x);if(X<-50||X>w+50)return;present(ctx,X,SY(hgt(l.x))+S*l.b.h*.15,l.b.w*S,l.b.h*S,l.b.c[0],l.b.c[1],clamp(l.r,-.6,.6))});
   /* reindeer (two, in a line, each riding its own bit of hill) */
   const deerX=[d+2.35,d+4.05];const harness=[];
   for(let i=deerX.length-1;i>=0;i--){const x=deerX[i];let jump=0;rocks.forEach(r=>{const k=(x-r.x+1.1)/2.2;if(k>0&&k<1)jump=Math.max(jump,Math.sin(k*Math.PI)*.55)});
    const X=SX(x),Y=SY(hgt(x)+jump),a=Math.atan(slope(x)*.8);ctx.save();ctx.translate(X,Y);ctx.rotate(a);ctx.scale(S/100*.95,S/100*.95);reindeerG(ctx,T*(7+v*.9)+i*1.7,i===1,nf);ctx.restore();
    const c=Math.cos(a),s=Math.sin(a),k=S/100*.95;harness.push([X+(-56*c+90*s)*k,Y+(-56*s-90*c)*k])}
   // sleigh frame
   const SXs=SX(d),SYs=SY(hgt(d)+hy);
   // traces to the deer
   {const c=Math.cos(rot),s=Math.sin(rot),k=S/100;const fxp=SXs+(140*c+70*s)*k,fyp=SYs+(140*s-70*c)*k;ctx.strokeStyle='#4a2a16';ctx.lineWidth=Math.max(1.5,S*.035);
    ctx.beginPath();ctx.moveTo(fxp,fyp);ctx.lineTo(harness[1][0],harness[1][1]);ctx.moveTo(harness[1][0]+S*.6,harness[1][1]);ctx.lineTo(harness[0][0],harness[0][1]);ctx.stroke();
    const hx=SXs+(106*c+90*s)*k,hyy=SYs+(106*s-90*c)*k;ctx.strokeStyle='rgba(120,40,30,.9)';ctx.lineWidth=Math.max(1,S*.02);ctx.beginPath();ctx.moveTo(hx,hyy);ctx.quadraticCurveTo((hx+harness[1][0])/2,Math.max(hyy,harness[1][1])+S*.25,harness[1][0]+S*.5,harness[1][1]-S*.3);ctx.stroke()}
   ctx.save();ctx.translate(SXs,SYs);ctx.rotate(rot);ctx.scale(S/100,S/100);
   sleighBody(ctx,T,nf,elfLean,netA);
   // the stack
   const g=geo();const danger=smooth(.3,.6,Math.abs(L+rot));
   g.list.forEach((q,i)=>{const b=stack[i];ctx.save();ctx.translate(q.x,q.y+b.h*50*b.sq*.2);ctx.scale(1+b.sq*.15,1-b.sq*.2);
    if(i===stack.length-1&&danger>0){ctx.shadowColor=`rgba(255,80,60,${danger})`;ctx.shadowBlur=30*danger}
    present(ctx,0,0,b.w*100,b.h*100,b.c[0],b.c[1],q.a);
    if(b.gold){ctx.fillStyle=`rgba(255,250,210,${.5+.5*Math.sin(T*6+i)})`;GKIT.star5&&(GKIT.star5(ctx,b.w*30,-b.h*30,8),ctx.fill())}ctx.restore()});
   ctx.restore();
   // present flying back into place
   if(back){const g2=geo();const [tx,th]=toW(g2.tx,g2.ty);const k=clamp(back.t,0,1),x=lerp(back.x0,tx,k),hh=lerp(back.h0,th+back.b.h/2,k)+Math.sin(k*Math.PI)*1.2;present(ctx,SX(d+x),SY(hh),back.b.w*S,back.b.h*S,back.b.c[0],back.b.c[1],(1-k)*3)}
   // tumbling present + catch ring
   if(air){const X=SX(d+air.x),Y=SY(air.h);present(ctx,X,Y,air.b.w*S,air.b.h*S,air.b.c[0],air.b.c[1],air.r);
    const pr=S*(.9+.12*Math.sin(T*12));ctx.strokeStyle=`rgba(255,240,170,${.75+.25*Math.sin(T*12)})`;ctx.lineWidth=Math.max(2,u*.7);ctx.beginPath();ctx.arc(X,Y,pr,0,6.283);ctx.stroke();
    text(ctx,'Tap to catch!',X,Y-pr-u*2.8,u*(3.6+.3*Math.sin(T*12)),'#ffe27a')}
   flying.forEach(f=>present(ctx,SX(d+f.x),SY(f.h),f.b.w*S,f.b.h*S,f.b.c[0],f.b.c[1],f.r));
   // parachutes
   chutes.forEach(c=>{const X=SX(d+c.x),Y=SY(c.h);const sw=Math.sin(c.ph*1.6)*.12;ctx.save();ctx.translate(X,Y-c.b.h*S/2);parachute(ctx,S/100,sw);ctx.restore();present(ctx,X,Y,c.b.w*S,c.b.h*S,c.b.c[0],c.b.c[1],sw*.6);
    if(c.b.gold){ctx.fillStyle=`rgba(255,240,160,${.6+.4*Math.sin(T*8)})`;GKIT.star5(ctx,X+c.b.w*S*.6,Y-c.b.h*S*.6,u*1.2);ctx.fill()}});
   canopies.forEach(q=>{ctx.save();ctx.globalAlpha=Math.max(0,1-q.t/3);ctx.translate(SX(d+q.x),SY(q.h));parachute(ctx,S/100*.9,Math.sin(q.t*3)*.4);ctx.restore()});
   ctx.fillStyle='#f6f9ff';puffs.forEach(q=>{ctx.globalAlpha=.75*(1-q.t/.9);ctx.beginPath();ctx.arc(SX(q.x),SY(q.h),q.s*S,0,6.283);ctx.fill()});ctx.globalAlpha=1;
   // foreground drifts
   {const fo=d*S*1.35,sp=w*.45;ctx.fillStyle=sn[1];const k0=Math.floor(fo/sp)-1;for(let i=k0;i<k0+4;i++){const r=seedAt(i,11);const x=i*sp-fo+r()*sp*.4,ww=sp*(.5+r()*.4);ctx.beginPath();ctx.ellipse(x,h+u*2,ww/2,u*(4+r()*3),0,Math.PI,0);ctx.fill()}}
   // wind streaks and falling snow
   snowfall(ctx,w,h,T,70,windX,.75);
   if(gust){const k=gust.t<0?(1+gust.t/1.5)*.5:Math.sin(Math.PI*clamp(gust.t/gust.len,0,1));ctx.strokeStyle=`rgba(255,255,255,${.45*k})`;ctx.lineWidth=Math.max(1.5,u*.35);ctx.lineCap='round';
    for(let i=0;i<14;i++){const y=h*(.12+.06*i)%(h*.8)+Math.sin(T*3+i)*u*2,len=w*.12,x=((gust.dir>0?1:-1)*(T*w*1.4+i*w*.37))%(w+len*2);const X=gust.dir>0?(x+w+len*2)%(w+len*2)-len:w+len-((-x+w+len*2)%(w+len*2));
     ctx.beginPath();ctx.moveTo(X,y);ctx.quadraticCurveTo(X+len*.5*gust.dir,y-u*1.5,X+len*gust.dir,y);ctx.stroke()}
    if(gust.t<0&&playing){const ax=gust.dir>0?u*15:w-u*15,ay=h*.4;text(ctx,gust.dir>0?'Wind →':'← Wind',ax,ay,u*(4.2+.4*Math.sin(T*12)),'#bfe8ff')}}
   ctx.restore();
   /* --- HUD --- */
   const u3=Math.max(u,4.4);
   // journey bar: moon to sun
   const bw=Math.min(w-u3*44,u3*60),bx=(w-bw)/2,by=u3*4.2;ctx.fillStyle='rgba(255,255,255,.22)';rr(ctx,bx,by-u3*1.2,bw,u3*2.4,u3*1.2);ctx.fill();
   const pg=ctx.createLinearGradient(bx,0,bx+bw,0);pg.addColorStop(0,'#5a6cc0');pg.addColorStop(.7,'#d88aa0');pg.addColorStop(1,'#ffd27a');ctx.fillStyle=pg;rr(ctx,bx,by-u3*1.2,Math.max(u3*2.4,bw*p),u3*2.4,u3*1.2);ctx.fill();
   ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(bx-u3*3,by,u3*1.8,0,6.283);ctx.fill();ctx.fillStyle=hexOf(sk[0]);ctx.beginPath();ctx.arc(bx-u3*2.2,by-u3*.6,u3*1.5,0,6.283);ctx.fill();
   ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(bx+bw+u3*3,by,u3*1.8,0,6.283);ctx.fill();
   ctx.save();ctx.translate(bx+bw*p,by);ctx.fillStyle='#c62f3a';rr(ctx,-u3*1.6,-u3*1.1,u3*3.2,u3*2,u3*.6);ctx.fill();ctx.strokeStyle='#f2c454';ctx.lineWidth=u3*.4;ctx.beginPath();ctx.moveTo(-u3*1.8,u3*1.4);ctx.lineTo(u3*2,u3*1.4);ctx.stroke();ctx.restore();
   // spirit level showing the lean
   const lw2=Math.min(w*.36,u3*36),lx=(w-lw2)/2,ly=u3*9.6;ctx.fillStyle='#7a4f2a';rr(ctx,lx-u,ly-u3*1.9,lw2+u3*2,u3*3.8,u3*1.9);ctx.fill();
   const lg=ctx.createLinearGradient(lx,0,lx+lw2,0);lg.addColorStop(0,'#e8504a');lg.addColorStop(.22,'#f2c14e');lg.addColorStop(.36,'#a8e08a');lg.addColorStop(.64,'#a8e08a');lg.addColorStop(.78,'#f2c14e');lg.addColorStop(1,'#e8504a');ctx.fillStyle=lg;rr(ctx,lx,ly-u3*1.1,lw2,u3*2.2,u3*1.1);ctx.fill();
   const bxp=lx+lw2/2+clamp((L+rot)/.62,-1,1)*(lw2/2-u3*1.2);ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(bxp,ly,u3*1.6,u3*.95,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(60,40,30,.5)';ctx.lineWidth=u3*.25;ctx.beginPath();ctx.moveTo(lx+lw2/2,ly-u3*1.1);ctx.lineTo(lx+lw2/2,ly+u3*1.1);ctx.stroke();
   if(mult>1)text(ctx,`Steady ×${mult}`,w/2,ly+u3*4.2,u3*3,'#bff5c6');
   heartsHUD(ctx,w-u3*13,u3*5,u3*3,hearts,3);
   text(ctx,`🎁 ${stack.length}`,u3*7,u3*5,u3*3.6,'#fff3c4');
   // hold arrows
   const D2=dir();[-1,1].forEach(s=>{const cx=s<0?u3*8:w-u3*8,cy=h-u3*9,on=D2===s;ctx.fillStyle=on?'rgba(255,243,196,.55)':'rgba(255,255,255,.16)';ctx.beginPath();ctx.arc(cx,cy,u3*5.5,0,6.283);ctx.fill();
    ctx.strokeStyle=on?'#fff':'rgba(255,255,255,.7)';ctx.lineWidth=u3*1;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(cx+s*u3*.8-s*u3*2.2,cy-u3*2.4);ctx.lineTo(cx+s*u3*.8,cy);ctx.lineTo(cx+s*u3*.8-s*u3*2.2,cy+u3*2.4);ctx.stroke()});
   if(flash>0){ctx.fillStyle=`rgba(255,80,60,${flash*.35})`;ctx.fillRect(0,0,w,h);flash=Math.max(0,flash-dt0)}
   if(msg){msg.t+=dt0;title(ctx,msg.s,w,h*.62,msg.t<.2?msg.t/.2:1.6-msg.t);if(msg.t>1.6)msg=null}
   fx.draw(ctx,dt0,u);GKIT.readyGo(ctx,w,h,T);
   api.score(`Presents ${stack.length} · Score ${Math.round(score)}`);
   window.__d23={wl:L+rot,Lv,air:!!air,state,N:stack.length,hearts,p,score};
  });
 }};

/* ================= Door 24: Santa's Big Night (the finale) ================= */
function sack(ctx){ // on the sleigh's flat bed, centi-units
 const g=ctx.createLinearGradient(-150,-150,-40,-70);g.addColorStop(0,'#c39a62');g.addColorStop(1,'#7d5a30');ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(-160,-74);ctx.quadraticCurveTo(-176,-140,-130,-158);ctx.quadraticCurveTo(-96,-170,-62,-156);ctx.quadraticCurveTo(-30,-130,-40,-74);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(60,36,16,.6)';ctx.lineWidth=2.5;ctx.stroke();ctx.strokeStyle='rgba(60,36,16,.3)';ctx.beginPath();ctx.moveTo(-120,-150);ctx.quadraticCurveTo(-130,-110,-118,-80);ctx.moveTo(-80,-150);ctx.quadraticCurveTo(-72,-110,-82,-80);ctx.stroke();
 present(ctx,-122,-168,40,30,['#e0474f','#a3202b'],'#f5d36a',-.3);present(ctx,-84,-170,34,30,['#4a9a63','#22603a'],'#f8f1e0',.25);present(ctx,-104,-186,30,24,['#4f86cf','#2a5296'],'#f5d36a',.05);
 ctx.strokeStyle='#c62f3a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-148,-150);ctx.quadraticCurveTo(-100,-140,-52,-150);ctx.stroke()}

const HOUSE_COL=['#8a4a3c','#4f6a8a','#8a6a48','#56785a','#a0584a','#6a5a8a','#3f6f78','#9a7a50'];
function building(ctx,b,X,G,Z,T,dark){ // X = left edge on screen, G = ground y
 const W=b.w*Z,Hw=b.wall*Z,R=b.roofH*Z,ov=.18*Z,lit=b.delivered||b.lit;ctx.lineJoin='round';
 // chimneys behind the roof
 b.chim.forEach(c=>{const cx=X+c.dx*Z,top=G-c.top*Z,cw=.62*Z,base=G-(roofAt(b,c.dx)-.2)*Z;
  ctx.fillStyle=c.kind==='target'&&!b.delivered?'#8a3a2c':'#6a3a30';ctx.fillRect(cx-cw/2,top,cw,base-top);
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(cx+cw*.15,top,cw*.35,base-top);ctx.strokeStyle='rgba(40,20,20,.35)';ctx.lineWidth=1;for(let y=top+Z*.2;y<base;y+=Z*.2){ctx.beginPath();ctx.moveTo(cx-cw/2,y);ctx.lineTo(cx+cw/2,y);ctx.stroke()}
  ctx.fillStyle='#4a2620';ctx.fillRect(cx-cw/2-Z*.06,top-Z*.12,cw+Z*.12,Z*.16);ctx.fillStyle='#1a0e0e';ctx.fillRect(cx-cw/2+Z*.04,top-Z*.1,cw-Z*.08,Z*.06);
  ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.ellipse(cx,top-Z*.12,cw*.62,Z*.07,0,Math.PI,0);ctx.fill()});
 // walls
 const wg=ctx.createLinearGradient(X,0,X+W,0);wg.addColorStop(0,b.col);wg.addColorStop(1,shadeHex(b.col,-.35));ctx.fillStyle=wg;ctx.fillRect(X,G-Hw,W,Hw);
 ctx.fillStyle=`rgba(10,16,40,${.35*dark})`;ctx.fillRect(X,G-Hw,W,Hw);
 // windows
 const rows=Math.max(1,Math.floor(b.wall/1.15)),cols=Math.max(2,Math.round(b.w/1.05));
 for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const ww=Z*.42,wh=Z*.5,wx=X+W*(k+.5)/cols-ww/2,wy=G-Hw+Z*.35+r*Z*1.1;if(b.door&&r===rows-1&&k===Math.floor(cols/2))continue;
  const on=lit&&((k+r+b.seed)%5!==1);if(on){const gl=ctx.createRadialGradient(wx+ww/2,wy+wh/2,0,wx+ww/2,wy+wh/2,Z*.9);gl.addColorStop(0,'rgba(255,200,110,.38)');gl.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gl;ctx.fillRect(wx-Z,wy-Z,ww+2*Z,wh+2*Z)}
  ctx.fillStyle=on?'#ffd27a':'#26304d';ctx.fillRect(wx,wy,ww,wh);ctx.strokeStyle='#2a1a14';ctx.lineWidth=Math.max(1,Z*.05);ctx.strokeRect(wx,wy,ww,wh);ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.moveTo(wx,wy+wh/2);ctx.lineTo(wx+ww,wy+wh/2);ctx.stroke();
  ctx.fillStyle='#f4f8ff';ctx.fillRect(wx-Z*.04,wy+wh,ww+Z*.08,Z*.06)}
 if(b.door){const dx=X+W/2-Z*.26;ctx.fillStyle=b.delivered?'#a8232f':'#4a2a20';ctx.fillRect(dx,G-Z*.95,Z*.52,Z*.95);ctx.fillStyle='#f2c454';ctx.beginPath();ctx.arc(dx+Z*.4,G-Z*.48,Z*.035,0,6.283);ctx.fill();
  if(b.delivered){ctx.strokeStyle='#2f6b3e';ctx.lineWidth=Z*.08;ctx.beginPath();ctx.arc(dx+Z*.26,G-Z*.72,Z*.13,0,6.283);ctx.stroke()}}
 // roof
 ctx.fillStyle=shadeHex('#3a3048',-.1*dark);ctx.beginPath();
 if(b.roof==='flat'){ctx.rect(X-ov,G-Hw-R,W+ov*2,R)}else{ctx.moveTo(X-ov,G-Hw);ctx.lineTo(X+W/2,G-Hw-R);ctx.lineTo(X+W+ov,G-Hw)}ctx.closePath();ctx.fill();
 ctx.fillStyle='#eef4ff';ctx.beginPath();
 if(b.roof==='flat'){ctx.rect(X-ov,G-Hw-R-Z*.12,W+ov*2,Z*.2)}else{ctx.moveTo(X-ov-Z*.04,G-Hw+Z*.02);ctx.lineTo(X+W/2,G-Hw-R-Z*.1);ctx.lineTo(X+W+ov+Z*.04,G-Hw+Z*.02);ctx.lineTo(X+W+ov-Z*.12,G-Hw+Z*.02);ctx.quadraticCurveTo(X+W*.75,G-Hw-R*.4,X+W/2,G-Hw-R+Z*.16);ctx.quadraticCurveTo(X+W*.25,G-Hw-R*.4,X-ov+Z*.12,G-Hw+Z*.02)}ctx.closePath();ctx.fill();
 // icicles and garland on delivered houses
 ctx.fillStyle='rgba(220,236,255,.85)';for(let i=0;i<b.w*3;i++){const ix=X+Z*.2+i*Z*.33;if(ix>X+W-Z*.1)break;ctx.beginPath();ctx.moveTo(ix-Z*.04,G-Hw);ctx.lineTo(ix,G-Hw+Z*(.1+((i*7+b.seed)%3)*.06));ctx.lineTo(ix+Z*.04,G-Hw);ctx.fill()}
 if(b.delivered){for(let i=0;i<=b.w*3;i++){const ix=X+i*W/(b.w*3);ctx.fillStyle=['#ff6a5a','#ffd25a','#7ad0ff','#9cff8a'][(i+b.seed)%4];ctx.globalAlpha=.65+.35*Math.sin(T*4+i);ctx.beginPath();ctx.arc(ix,G-Hw+Z*.12+Math.sin(i*1.7)*Z*.03,Z*.05,0,6.283);ctx.fill()}ctx.globalAlpha=1}
 // number plaque on target houses
 if(b.num){const px=X+W/2,py=G-Hw-(b.roof==='flat'?-Z*.35:R*.38);ctx.fillStyle=b.delivered?'#2f6b3e':'#fbf3dc';ctx.beginPath();ctx.arc(px,py,Z*.26,0,6.283);ctx.fill();ctx.strokeStyle=b.delivered?'#bff5c6':'#c99a3e';ctx.lineWidth=Z*.05;ctx.stroke();
  ctx.font=`600 ${Z*.3}px Fredoka, "Trebuchet MS", sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=b.delivered?'#fff':'#7a2a24';ctx.fillText(b.num,px,py+Z*.02)}
 // snow drift at the base
 ctx.fillStyle='#e8eefc';ctx.beginPath();ctx.ellipse(X+W/2,G,W*.6,Z*.16,0,Math.PI,0);ctx.fill()}
function roofAt(b,dx){if(b.roof==='flat')return b.wall+b.roofH;const half=b.w/2+.18;return b.wall+b.roofH*Math.max(0,1-Math.abs(dx-b.w/2)/half)}
function shadeHex(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}

function homeHouse(ctx,X,G,Z,T){ // the family's house at the end of the night (X = centre)
 const W=6.2*Z,H=2.9*Z,R=1.9*Z,L=X-W/2;
 ctx.fillStyle='#5a2e26';ctx.fillRect(L+W*.72,G-H-R-.4*Z,.7*Z,1.4*Z);
 for(let i=0;i<5;i++){const k=(T*.3+i/5)%1;ctx.fillStyle=`rgba(230,234,245,${.35*(1-k)})`;ctx.beginPath();ctx.arc(L+W*.72+.35*Z+Math.sin(T+i)*Z*.2+k*Z*.6,G-H-R-.5*Z-k*Z*2.2,Z*(.2+k*.4),0,6.283);ctx.fill()}
 const wg=ctx.createLinearGradient(L,0,L+W,0);wg.addColorStop(0,'#a8583e');wg.addColorStop(1,'#6e3428');ctx.fillStyle=wg;ctx.fillRect(L,G-H,W,H);
 ctx.strokeStyle='rgba(40,16,10,.28)';ctx.lineWidth=1.2;for(let y=G-H+Z*.25;y<G;y+=Z*.25){ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+W,y);ctx.stroke()}
 ctx.fillStyle='#3a3048';ctx.beginPath();ctx.moveTo(L-.3*Z,G-H);ctx.lineTo(X,G-H-R);ctx.lineTo(L+W+.3*Z,G-H);ctx.closePath();ctx.fill();
 ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(L-.35*Z,G-H+2);ctx.lineTo(X,G-H-R-.12*Z);ctx.lineTo(L+W+.35*Z,G-H+2);ctx.quadraticCurveTo(X+W*.25,G-H-R*.35,X,G-H-R+.25*Z);ctx.quadraticCurveTo(X-W*.25,G-H-R*.35,L-.35*Z,G-H+2);ctx.fill();
 const win=(x,y,w,h,tree)=>{const gl=ctx.createRadialGradient(x+w/2,y+h/2,0,x+w/2,y+h/2,w*1.4);gl.addColorStop(0,'rgba(255,200,110,.5)');gl.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gl;ctx.fillRect(x-w,y-h,w*3,h*3);
  ctx.fillStyle='#ffd27a';ctx.fillRect(x,y,w,h);if(tree){ctx.fillStyle='#2f6b3e';ctx.beginPath();ctx.moveTo(x+w/2,y+h*.12);ctx.lineTo(x+w*.82,y+h*.92);ctx.lineTo(x+w*.18,y+h*.92);ctx.fill();
   for(let i=0;i<7;i++){ctx.fillStyle=['#ff6a5a','#ffd25a','#7ad0ff'][i%3];ctx.globalAlpha=.6+.4*Math.sin(T*4+i*2);ctx.beginPath();ctx.arc(x+w*(.35+((i*37)%30)/100),y+h*(.35+i*.08),Math.max(1.5,w*.04),0,6.283);ctx.fill()}ctx.globalAlpha=1;ctx.fillStyle='#ffe27a';star5(ctx,x+w/2,y+h*.12,w*.07);ctx.fill()}
  ctx.strokeStyle='#2a1a14';ctx.lineWidth=Z*.06;ctx.strokeRect(x,y,w,h);ctx.fillStyle='#f4f8ff';ctx.fillRect(x-Z*.05,y+h,w+Z*.1,Z*.08)};
 win(L+W*.1,G-H+Z*.5,Z*1.2,Z*1.1,true);win(L+W*.71,G-H+Z*.5,Z*1.2,Z*1.1,false);win(X-Z*.4,G-H-R*.62,Z*.8,Z*.6,false);
 ctx.fillStyle='#a8232f';ctx.fillRect(X-Z*.45,G-Z*1.6,Z*.9,Z*1.6);ctx.strokeStyle='#2f6b3e';ctx.lineWidth=Z*.14;ctx.beginPath();ctx.arc(X,G-Z*1.15,Z*.22,0,6.283);ctx.stroke();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(X,G-Z*.95,Z*.07,0,6.283);ctx.fill();
 for(let i=0;i<=20;i++){const ix=L+i*W/20;ctx.fillStyle=['#ff6a5a','#ffd25a','#7ad0ff','#9cff8a'][i%4];ctx.globalAlpha=.6+.4*Math.sin(T*5+i);ctx.beginPath();ctx.arc(ix,G-H+Z*.14+Math.sin(i*1.3)*Z*.05,Z*.07,0,6.283);ctx.fill()}ctx.globalAlpha=1;
 ctx.fillStyle='#e8eefc';ctx.beginPath();ctx.ellipse(X,G,W*.7,Z*.25,0,Math.PI,0);ctx.fill()}
const star5=(ctx,x,y,r)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}ctx.closePath()};

const NOTE='Thank you for opening every door this year. I wish I could be there with you tonight, but I hope this little calendar made December feel a bit closer. Love you all, and I’ll see you soon.';
const G24={title:'Santa’s Big Night',type:'Finale',icon:'reindeer',startLabel:'Help Santa!',againLabel:'Fly again',
 how:'It’s Christmas Eve! Fly Santa’s sleigh over the sleeping town and drop a present down every glowing chimney. There are 24 houses waiting, one for every door. Tap (or press OK) to let go of a present, and drop it a little early because it keeps flying forward as it falls. Watch out for chimneys with smoke coming out: the fire is lit! The sleigh speeds up as the night goes on, and the wind picks up near the end. Then it’s time to go home…',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=GKIT.Fx();
  const NT=24,WR=GKIT.WRAPS;
  let T=0,d=0,v=2.6,state='ready',sackN=34,score=0,combo=0,best=0,delivered=0,spawned=0,lastX=4,cool=0,msg=null,partyT=0,homeX=0,over=false,wind=0,gust=null,nextGust=6,guide=1,shakeT=0,cardK=0;
  const B=[],drops=[],bits=[],works=[],puffs=[];let sinceTarget=0,gapNeed=1;
  let Z=1,G=1,sx0=1,sY=1;const R2=Math.random;
  const seedR=seeded(2412);
  const addBuilding=()=>{const prog=spawned/NT;const tgt=spawned<NT&&B.length>0&&sinceTarget>=gapNeed;
   const w=2.2+seedR()*1.6,tall=prog>.6&&seedR()<.4,wall=tall?2.6+seedR()*1.2:1.3+seedR()*1.1,roof=seedR()<.25?'flat':'gable',roofH=roof==='flat'?.3:.8+seedR()*.6;
   const b={x:lastX,w,wall,roof,roofH,col:HOUSE_COL[Math.floor(seedR()*HOUSE_COL.length)],door:seedR()<.7,seed:Math.floor(seedR()*9),chim:[],num:0,delivered:false,lit:false};
   const ch=(dx,kind)=>{const top=roofAt(b,dx)+.45+seedR()*.35;b.chim.push({dx,top,kind,ph:seedR()*6})};
   if(tgt){spawned++;sinceTarget=0;b.num=spawned;gapNeed=(seedR()<.3?0:1)+(prog>.45&&seedR()<.4?1:0);
    if(prog>.25&&seedR()<.55){const a=b.w*(.22+seedR()*.1),c=b.w*(.7+seedR()*.1);const first=seedR()<.5;ch(a,first?'target':'smoke');ch(c,first?'smoke':'target')}else ch(b.w*(.25+seedR()*.5),'target')}
   else{sinceTarget++;b.lit=seedR()<.3;const k=seedR();if(k<.45)ch(b.w*(.3+seedR()*.4),seedR()<.5?'smoke':'plain')}
   B.push(b);lastX+=w+.7+seedR()*1.3};
  for(let i=0;i<6;i++)addBuilding();
  /* controls */
  const drop=()=>{if(state==='card'){if(cardK>.9)finish();return}if(state!=='go'||cool>0||sackN<=0)return;cool=.32;sackN--;
   const p=dropPoint();drops.push({x:p[0],y:p[1],vx:v,vy:.6,r:0,vr:rnd(-2,2),wrap:pick(WR),t:0,state:'fall'});sfx.tick()};
  api.key((e,down)=>{if(!down)return false;if(e.key===' '||e.key==='Enter'||e.key==='ArrowDown'){drop();return true}return false});
  api.on(C.c,'pointerdown',e=>{e.preventDefault();drop()});C.c.style.touchAction='none';
  // sleigh drop point in world units (x along the street, y = height above the ground)
  const dropPoint=()=>[d-.95,(G-sY)/Z+.8];
  const finish=()=>{if(over)return;over=true;const st=delivered>=20?3:delivered>=12?2:1;
   api.end({stars:st,title:'Merry Christmas!',text:`Santa delivered <b>${delivered}</b> of 24 presents tonight${best>2?`, with a best streak of <b>${best}</b>`:''}. Score <b>${score}</b>.<br><br><i>${NOTE}</i><br>— Hudson`})};
  const sky=(ctx,w,h)=>{skyG(ctx,w,0,h,['#060b22','#13214a','#2a3b6c']);
   // aurora ribbons
   ctx.save();ctx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){ctx.beginPath();for(let i=0;i<=40;i++){const x=i/40*w,y=h*(.16+k*.05)+Math.sin(i*.35+T*.3+k*2)*h*.03+Math.sin(i*.13-T*.2)*h*.04;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.strokeStyle=`rgba(${k===1?'120,220,200':'90,200,170'},${.06+.03*Math.sin(T+k)})`;ctx.lineWidth=h*.05;ctx.stroke()}ctx.restore();
   stars(ctx,w,h*.7,T,1,24);moon(ctx,w*.8,h*.17,Math.min(w,h)*.07,1)};
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;
   const port=w<h*.8;Z=Math.min(w/(port?8.6:10),h/8);G=h-.35*Z;sY=Math.max(u*16+1.6*Z,G-8.2*Z);sx0=w*(port?.27:.3);
   const SXw=x=>sx0+(x-d)*Z,SYw=y=>G-y*Z;
   if(state==='ready'&&T>1.6)state='go';
   cool-=dt;
   /* world */
   const prog=Math.min(1,delivered/NT+0*0),pT=Math.min(1,spawned/NT);
   if(state==='go'||state==='ready'){v=2.3+1.8*pT;
    while(lastX<d+w/Z+4)addBuilding();
    const lastT=B.filter(b=>b.num).slice(-1)[0];
    if(spawned>=NT&&lastT&&lastT.x+lastT.w<d-sx0/Z-.5){state='home';homeX=lastX+8;msg=null}
   }else if(state==='home'){const target=homeX-(w*.5-sx0)/Z;v=Math.max(0,Math.min(v,(target-d)*1.1+.02));if(target-d<.02){v=0;state='party';partyT=0;sfx.win()}}
   d+=v*dt;
   // wind gusts in the last third
   if(state==='go'&&pT>.5){nextGust-=dt;if(nextGust<=0&&!gust){gust={dir:R2()<.5?-1:1,t:-1.2,len:2.2,k:1.4+1.4*pT};nextGust=4+R2()*3}}
   if(gust){gust.t+=dt;if(gust.t>gust.len)gust=null}
   wind=gust&&gust.t>0?gust.dir*gust.k*Math.sin(Math.PI*gust.t/gust.len):0;
   /* presents in flight */
   for(let i=drops.length-1;i>=0;i--){const p=drops[i];p.t+=dt;
    if(p.state==='fall'){const py=p.y;p.vx+=(-p.vx*1.15+wind)*dt;p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
     let done=false;
     for(const b of B){if(p.x<b.x-.5||p.x>b.x+b.w+.5)continue;
      for(const c of b.chim){const cx=b.x+c.dx;if(py>=c.top+.2&&p.y<=c.top+.2){const off=Math.abs(p.x-cx);
        if(off<.36){if(c.kind==='target'&&!b.delivered){b.delivered=true;delivered++;combo++;best=Math.max(best,combo);const perfect=off<.14;const pts=100+(perfect?50:0)+Math.min(4,combo-1)*25;score+=pts;
           fx.add(SXw(cx),SYw(c.top)-Z*.6,perfect?`Perfect! +${pts}`:`+${pts}`,perfect?'#ffe27a':'#fff3c4');sfx.good();jingle(.03);
           for(let k=0;k<16;k++)bits.push({x:cx,y:c.top+.1,vx:rnd(-1.6,1.6),vy:rnd(1.5,4),t:0,col:pick(['#ffe27a','#ff8a7a','#bff5c6','#ffffff'])});
           if(combo>=3&&combo%3===0)msg={s:pick(['Ho ho ho!','Brilliant!','On a roll!','Wonderful!']),t:0};drops.splice(i,1);done=true}
         else{p.state='bounce';p.vy=3.2;p.vx=rnd(-1.5,1.5);combo=0;fx.add(SXw(cx),SYw(c.top)-Z*.6,c.kind==='smoke'?'Too hot!':'Oops!','#ffb0a0');sfx.bad();
           if(c.kind==='smoke')for(let k=0;k<8;k++)puffs.push({x:cx,y:c.top,vx:rnd(-.5,.5),vy:rnd(.8,1.6),t:0,s:rnd(.2,.4)});done=true}}
        else if(off<.36+.25){p.state='bounce';p.vy=2.2;p.vx=(p.x<cx?-1:1)*2;combo=0;sfx.tick();done=true}}if(done)break}
      if(done)break;
      if(p.x>=b.x-.18&&p.x<=b.x+b.w+.18){const ry=roofAt(b,p.x-b.x);if(p.y-.2<=ry){p.state='slide';p.vy=0;p.vx=(p.x-b.x<b.w/2?-1:1)*1.2;p.ry=ry;combo=0;done=true;sfx.tick();break}}}
     if(!done&&p.y<.2){p.state='snow';combo=0;for(let k=0;k<6;k++)puffs.push({x:p.x,y:.2,vx:rnd(-.6,.6),vy:rnd(.4,1.2),t:0,s:rnd(.12,.22),snow:1})}}
    else if(p.state==='bounce'){p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=6*dt;if(p.y<-.5)drops.splice(i,1)}
    else if(p.state==='slide'){p.vy-=6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vx*2*dt;if(p.y<-.5)drops.splice(i,1)}
    else if(p.state==='snow'){p.t+=0;p.y=.15;if(p.x<d-sx0/Z-2)drops.splice(i,1)}}
   for(let i=bits.length-1;i>=0;i--){const q=bits[i];q.t+=dt;q.vy-=5*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>1)bits.splice(i,1)}
   for(let i=puffs.length-1;i>=0;i--){const q=puffs[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>1.2)puffs.splice(i,1)}
   while(B.length&&B[0].x+B[0].w<d-sx0/Z-3)B.shift();
   if(state==='go'&&sackN<=0&&!drops.some(p=>p.state==='fall')){state='home';homeX=Math.max(lastX,d+w/Z)+6;msg={s:'Out of presents!',t:0}}
   /* --- draw --- */
   sky(ctx,w,h);
   // distant hills with a sleeping village
   range(ctx,w,h*.78,h*.18,7,['#1d2c58','#142246'],'#9fb2dc',d*Z*.05,6);
   {const sp=Z*.9,off=d*Z*.12,k0=Math.floor(off/sp)-1;for(let i=k0;i<k0+w/sp+3;i++){const r=seeded(i*31+7);r();const x=i*sp-off,hh=Z*(.5+r()*.9),y=h*.86;ctx.fillStyle='#16244a';ctx.fillRect(x,y-hh,sp*.8,hh+h);ctx.beginPath();ctx.moveTo(x-sp*.05,y-hh);ctx.lineTo(x+sp*.4,y-hh-Z*.35);ctx.lineTo(x+sp*.85,y-hh);ctx.fill();
     if(r()<.6){ctx.fillStyle=`rgba(255,210,120,${.5+.3*Math.sin(T+i)})`;ctx.fillRect(x+sp*.25,y-hh*.6,Z*.1,Z*.12)}}}
   const hz=ctx.createLinearGradient(0,h*.6,0,h);hz.addColorStop(0,'rgba(40,60,110,0)');hz.addColorStop(1,'rgba(40,60,110,.35)');ctx.fillStyle=hz;ctx.fillRect(0,h*.6,w,h*.4);
   // street snow
   ctx.fillStyle='#d9e3f6';ctx.fillRect(0,G,w,h-G);
   // trees and lamps between houses
   {const sp=1.7,k0=Math.floor((d-sx0/Z)/sp)-1;for(let i=k0;i<k0+w/Z/sp+3;i++){const r=seeded(i*17+3);r();if(r()<.45)continue;const x=i*sp+r();if(B.some(b=>x>b.x-.4&&x<b.x+b.w+.4))continue;
     if(r()<.7)pineV(ctx,SXw(x),G+Z*.05,Z*(1.3+r()*1.2),'#173a34','#24584a','#eaf2ff');else lampPost2(ctx,SXw(x),G,Z)}}
   // home house at the end
   if(state==='home'||state==='party'||state==='card')homeHouse(ctx,SXw(homeX),G,Z,T);
   B.forEach(b=>{const X=SXw(b.x);if(X>w+Z*2||X+b.w*Z<-Z*2)return;building(ctx,b,X,G,Z,T,0);
    b.chim.forEach(c=>{const cx=SXw(b.x+c.dx),top=SYw(c.top);
     if(c.kind==='smoke'){for(let k=0;k<5;k++){const q=(T*.45+k/5+c.ph)%1;ctx.fillStyle=`rgba(190,196,214,${.5*(1-q)})`;ctx.beginPath();ctx.arc(cx+Math.sin(T*1.3+k)*Z*.12-q*Z*.3,top-Z*.2-q*Z*1.6,Z*(.16+q*.3),0,6.283);ctx.fill()}}
     if(c.kind==='target'&&!b.delivered){const pul=.6+.4*Math.sin(T*5+c.ph);const gl=ctx.createRadialGradient(cx,top,0,cx,top,Z*1.3);gl.addColorStop(0,`rgba(255,220,120,${.55*pul})`);gl.addColorStop(1,'rgba(255,200,100,0)');ctx.fillStyle=gl;ctx.fillRect(cx-Z*1.3,top-Z*1.3,Z*2.6,Z*2.6);
      ctx.fillStyle='#ffe27a';ctx.beginPath();const ay=top-Z*(.75+.12*Math.sin(T*6+c.ph));ctx.moveTo(cx,ay+Z*.3);ctx.lineTo(cx-Z*.2,ay);ctx.lineTo(cx-Z*.08,ay);ctx.lineTo(cx-Z*.08,ay-Z*.25);ctx.lineTo(cx+Z*.08,ay-Z*.25);ctx.lineTo(cx+Z*.08,ay);ctx.lineTo(cx+Z*.2,ay);ctx.closePath();ctx.fill()}
     if(b.delivered&&c.kind==='target'){for(let k=0;k<3;k++){const q=(T*.5+k/3)%1;ctx.fillStyle=`rgba(255,190,200,${.6*(1-q)})`;const hx=cx+Math.sin(T+k)*Z*.1,hy=top-Z*.3-q*Z*1.2,s=Z*(.08+q*.1);ctx.beginPath();ctx.moveTo(hx,hy+s);ctx.bezierCurveTo(hx-s*2,hy-s*.5,hx-s*.8,hy-s*1.8,hx,hy-s*.6);ctx.bezierCurveTo(hx+s*.8,hy-s*1.8,hx+s*2,hy-s*.5,hx,hy+s);ctx.fill()}}})});
   // family in front of home
   if((state==='party'||state==='card'||state==='home')&&window.FAMILY){try{FAMILY.use(ctx);const hx=SXw(homeX),order=['kevin','cali','hudson','sterling','jasper','mattia','bowen'],base=Math.min(1.7*Z,h*.2),gap=Math.min(.78*Z,w*.12);
     order.forEach((id,i)=>{const s=FAMILY.byId[id];if(!s)return;const x=hx+(i-3)*gap,hop=state==='party'||state==='card'?Math.max(0,Math.sin(T*6+i*1.3))*Z*.12:0;FAMILY.drawPerson(s,x,G+Z*.15-hop,base*(s.ht||1),T+i,{pose:'stand'})});
     FAMILY.drawDog(hx+3.9*gap,G+Z*.15,Z*.55,T,false)}catch(e){}}
   // sleigh and team
   const bob=Math.sin(T*1.6)*Z*.12,sk=Z/100*.95,tilt=Math.sin(T*1.1)*.03;
   const deerP=[[3.4,.0],[5.0,.15]];
   if(state!=='card'){
    const sxS=sx0,syS=sY+bob;const hp=[];
    for(let i=deerP.length-1;i>=0;i--){const [dx,dy]=deerP[i];const X=sxS+dx*Z*.95,Y=syS-dy*Z+Math.sin(T*1.6+i*.7)*Z*.08;ctx.save();ctx.translate(X,Y);ctx.rotate(-.05);ctx.scale(sk*.92,sk*.92);reindeerG(ctx,T*9+i*1.7,i===1,1);ctx.restore();hp.push([X-56*sk*.92,Y-90*sk*.92])}
    ctx.strokeStyle='#4a2a16';ctx.lineWidth=Math.max(1.5,Z*.035);ctx.beginPath();ctx.moveTo(sxS+140*sk,syS-70*sk);ctx.lineTo(hp[1][0],hp[1][1]);ctx.moveTo(hp[1][0]+Z*.6,hp[1][1]);ctx.lineTo(hp[0][0],hp[0][1]);ctx.stroke();
    ctx.save();ctx.translate(sxS,syS);ctx.rotate(tilt);ctx.scale(sk,sk);sack(ctx);sleighBody(ctx,T,1,0,0);ctx.restore();
    // sparkle trail
    for(let k=0;k<10;k++){const q=(T*1.5+k/10)%1;ctx.fillStyle=`rgba(255,240,180,${.5*(1-q)})`;star5(ctx,sxS-2*Z-q*Z*2.5,syS-Z*.1+Math.sin(k*2.3+T)*Z*.25+q*Z*.4,Z*.06*(1-q)+1);ctx.fill()}
   }
   // aim guide for the first few houses
   if(state==='go'){guide=Math.max(0,1-Math.max(0,delivered-3)/3);if(guide>0){let [x,y]=dropPoint(),vx=v,vy=.6;ctx.fillStyle=`rgba(255,240,180,${.55*guide})`;
     for(let s=0;s<90&&y>.2;s++){const st=1/60;vx+=(-vx*1.15)*st;vy-=9*st;x+=vx*st;y+=vy*st;let hit=false;for(const b of B){if(x>=b.x-.18&&x<=b.x+b.w+.18&&y<=roofAt(b,x-b.x)+.15){hit=true;break}for(const c of b.chim){if(Math.abs(x-(b.x+c.dx))<.4&&y<=c.top+.2){hit=true;break}}if(hit)break}
      if(s%5===0){ctx.beginPath();ctx.arc(SXw(x),SYw(y),Math.max(1.5,Z*.05),0,6.283);ctx.fill()}if(hit){ctx.strokeStyle=`rgba(255,240,180,${.8*guide})`;ctx.lineWidth=Math.max(1.5,Z*.05);ctx.beginPath();ctx.ellipse(SXw(x),SYw(y),Z*.3,Z*.1,0,0,6.283);ctx.stroke();break}}}}
   // presents and particles
   drops.forEach(p=>present(ctx,SXw(p.x),SYw(p.y),Z*.5,Z*.42,p.wrap[0],p.wrap[1],p.r));
   bits.forEach(q=>{ctx.fillStyle=q.col;ctx.globalAlpha=1-q.t;star5(ctx,SXw(q.x),SYw(q.y),Z*.08);ctx.fill()});ctx.globalAlpha=1;
   puffs.forEach(q=>{ctx.fillStyle=q.snow?`rgba(245,250,255,${.8*(1-q.t/1.2)})`:`rgba(170,176,196,${.6*(1-q.t/1.2)})`;ctx.beginPath();ctx.arc(SXw(q.x),SYw(q.y),Z*q.s*(1+q.t),0,6.283);ctx.fill()});
   // snow and wind
   snowfall(ctx,w,h,T,60,wind*.4+.1,.7);
   if(gust){const k=gust.t<0?(1+gust.t/1.2)*.5:Math.sin(Math.PI*clamp(gust.t/gust.len,0,1));ctx.strokeStyle=`rgba(255,255,255,${.4*k})`;ctx.lineWidth=Math.max(1.5,u*.35);ctx.lineCap='round';
    for(let i=0;i<12;i++){const y=h*(.15+.065*i),len=w*.12,raw=((T*w*1.2+i*w*.41)%(w+len*2));const X=gust.dir>0?raw-len:w+len-raw;ctx.beginPath();ctx.moveTo(X,y);ctx.quadraticCurveTo(X+len*.5*gust.dir,y-u*1.4,X+len*gust.dir,y);ctx.stroke()}
    if(gust.t<0)text(ctx,gust.dir>0?'Wind →':'← Wind',gust.dir>0?u*16:w-u*16,h*.45,u*(4.2+.4*Math.sin(T*12)),'#bfe8ff')}
   // fireworks at home
   if(state==='party'||state==='card'){partyT+=dt;if(R2()<dt*2.2){const cx=rnd(w*.12,w*.88),cy=rnd(h*.1,h*.42),col=pick(['#ff6a5a','#ffd25a','#7ad0ff','#bff5c6','#ff9ae0']);for(let k=0;k<36;k++){const a=k/36*6.283;works.push({x:cx,y:cy,vx:Math.cos(a)*rnd(.8,1.2)*u*14,vy:Math.sin(a)*rnd(.8,1.2)*u*14,t:0,col})}T2(rnd(180,260),0,.4,.04,'triangle')}
    if(state==='party'&&partyT>5.5){state='card'}}
   for(let i=works.length-1;i>=0;i--){const q=works[i];q.t+=dt;q.vy+=u*10*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.985;ctx.fillStyle=q.col;ctx.globalAlpha=Math.max(0,1-q.t/1.4);ctx.beginPath();ctx.arc(q.x,q.y,u*.45,0,6.283);ctx.fill();if(q.t>1.4)works.splice(i,1)}ctx.globalAlpha=1;
   if(state==='party')title(ctx,'Merry Christmas!',w,h*.55,Math.min(1,partyT/.8));
   /* HUD */
   if(state==='go'||state==='ready'||state==='home'){const U=Math.max(u,4.4);
    // 24 little houses that light up
    const n=NT,bw=Math.min(w-U*30,U*80),gx=(w-bw)/2,dy=U*4.5;for(let i=0;i<n;i++){const x=gx+bw*(i+.5)/n,on=i<delivered,s=Math.min(U*1.4,bw/n*.38);ctx.fillStyle=on?'#ffd27a':'rgba(255,255,255,.22)';ctx.beginPath();ctx.moveTo(x-s,dy+s);ctx.lineTo(x-s,dy-s*.2);ctx.lineTo(x,dy-s*1.1);ctx.lineTo(x+s,dy-s*.2);ctx.lineTo(x+s,dy+s);ctx.closePath();ctx.fill()}
    text(ctx,`${delivered} of 24 houses`,w/2,dy+U*4.2,U*3,'#fff3c4');
    text(ctx,`🎁 ${sackN}`,U*8,U*5,U*3.6,'#fff3c4','#3b2414');text(ctx,`${score}`,w-U*8,U*5,U*3.6,'#fff3c4');if(combo>1)text(ctx,`Streak ×${combo}`,w-U*10,U*10,U*2.8,'#bff5c6')}
   if(msg){msg.t+=dt;title(ctx,msg.s,w,h*.5,msg.t<.2?msg.t/.2:1.6-msg.t);if(msg.t>1.6)msg=null}
   fx.draw(ctx,dt,u);
   // the thank-you card
   if(state==='card'){cardK=Math.min(1,cardK+dt*1.2);const cw=Math.min(w*.86,u*120),chh=Math.min(h*.62,cw*.6);ctx.save();ctx.globalAlpha=cardK;ctx.fillStyle='rgba(6,10,30,.3)';ctx.fillRect(0,0,w,h*.75);
    ctx.translate(w/2,h*.4+(1-cardK)*u*10);ctx.fillStyle='#fbf3dc';ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=u*4;rr(ctx,-cw/2,-chh/2,cw,chh,u*3);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#c99a3e';ctx.lineWidth=u*.6;rr(ctx,-cw/2+u*2,-chh/2+u*2,cw-u*4,chh-u*4,u*2);ctx.stroke();
    const fs=Math.min(chh*.15,cw*.09);ctx.font=`400 ${fs}px "IM Fell English SC", Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#a8232f';ctx.fillText('Merry Christmas!',0,-chh/2+fs*1.1);
    const bf=Math.max(13,Math.min(chh*.065,cw*.045));ctx.font=`500 ${bf}px Fredoka, "Trebuchet MS", sans-serif`;ctx.fillStyle='#2a1d14';const words=NOTE.split(' ');let line='',lines=[];for(const wd of words){const t2=line?line+' '+wd:wd;if(ctx.measureText(t2).width>cw*.8){lines.push(line);line=wd}else line=t2}lines.push(line);
    const y0=-chh/2+fs*2.1;lines.forEach((l,i)=>ctx.fillText(l,0,y0+i*bf*1.45));ctx.font=`600 ${bf*1.1}px Fredoka, "Trebuchet MS", sans-serif`;ctx.fillStyle='#7a2a24';ctx.fillText('— Hudson',cw*.2,y0+lines.length*bf*1.45+bf*.6);
    if(cardK>.9){ctx.globalAlpha=.6+.4*Math.sin(T*4);ctx.font=`600 ${bf*.9}px Fredoka, "Trebuchet MS", sans-serif`;ctx.fillStyle='#2f6b3e';ctx.fillText('Tap to see how you did',0,chh/2-bf*1.3)}ctx.restore()}
   GKIT.readyGo(ctx,w,h,T);
   api.score(`${delivered} of 24 delivered · Score ${score}`);
   window.__d24={state,delivered,spawned,sackN,score,drops:drops.length,next:(()=>{const b=B.find(b=>b.num&&!b.delivered&&b.x+b.w>d-1);if(!b)return null;const c=b.chim.find(c=>c.kind==='target');return{cx:b.x+c.dx,top:c.top}})(),d,v,drop:dropPoint()};
  });
  window.__drop24=drop;
 }};
function lampPost2(ctx,X,G,Z){ctx.save();ctx.translate(X,G);ctx.scale(Z/100*.75,Z/100*.75);lampPost(ctx,1);ctx.restore()}
/* register (a getter so an older file loading later can't replace these) */
const lock=(n,g)=>{try{Object.defineProperty(GAMES,n,{get:()=>g,set:()=>{},configurable:true,enumerable:true})}catch(e){GAMES[n]=g}};
lock(23,G23);if(typeof G24!=="undefined")lock(24,G24);
})();
