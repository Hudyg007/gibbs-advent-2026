/* Door 4 and doors 9-12 (thread: door 4 + 9-12). Loaded by a small loader at the end of doors.js. Replaced games are kept in window.SPARE_GAMES. */
window.SPARE_GAMES=window.SPARE_GAMES||{};if(!SPARE_GAMES.popOrnaments)SPARE_GAMES.popOrnaments=GAMES[4];
/* ===== Door 4: Curling on the Frozen Lake ===== */
(()=>{const {rnd,pick,sfx}=GKIT;const {text,title,Fx}=GKIT;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TEAMS=[{n:'Red team',c:'#c62f3a',d:'#7e1720',hi:'#ff8a8a'},{n:'Gold team',c:'#e8a21a',d:'#8a5a0a',hi:'#ffe08a'}];
const PER=4;                       // stones per team
const TZ=8, RINGS=[1.8,1.2,.62,.22], PTS=[1,2,3,3], SR=.34; // world units: target 8 m out, ring radii, stone radius
const MU=.62, MU_SWEEP=.47;        // friction (m/s²) normal vs swept
GAMES[4]={title:'Curling on the Frozen Lake',type:'Party',icon:'mitten',startLabel:'Split into teams',againLabel:'Play again',
 how:'Split into two teams, Red and Gold, and take turns sliding stones across the frozen lake. Tap once to aim, tap again to set the power, then everyone shout “SWEEP!” and tap as fast as you can to help it glide further. Bullseye is 3 points, the middle ring 2, the outside ring 1. Knock the other team’s stones out of the way!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),W=window.WK,snow=W.Snow(90);
  const TREES=[];for(let i=0;i<22;i++){const sd=i%2?1:-1;TREES.push({x:sd*rnd(3.6,9),z:rnd(2,22),s:rnd(.8,1.3),k:i})}TREES.sort((a,b)=>b.z-a.z);
  const SCR=Array.from({length:26},()=>({x:rnd(-7,7),z:rnd(1,20),a:rnd(0,6.28),l:rnd(.6,2.5)}));
  let T=0,phase='intro',pt=0,turn=0,thrown=[0,0],stones=[],cur=null,aim=0,aimT=0,pow=0,powT=0,sweepT=0,sweepN=0,held=false,banner=null,result=null,shake=0;
  const brooms=[];const sparks=[];
  /* ---- camera: the painting is zoomed onto the lake; the curling sheet is drawn in perspective on the ice ---- */
  function view(){const w=C.w,h=C.h;const port=h>w;
   const D=3.5,ny=h*(port?.84:.9),yt=h*(port?.48:.45),span=ny-yt;const k=span*D*(TZ+D)/TZ,hy=ny-k/D;   // y = hy + k/(z+D)
   let kx=k/((port?.4:.34)*(TZ+D));kx=Math.min(kx,w*.46*(TZ+D)/(2*RINGS[0]));            // keep the target inside the width
   return{w,h,hy,k,kx,D,cx:w/2,u:Math.min(w,h)/100}}
  const P=(v,x,z)=>{const q=1/(z+v.D);return[v.cx+x*v.kx*q,v.hy+v.k*q,v.kx*q]}; // [screenX, screenY, pixels per metre]
  const ty=v=>P(v,0,TZ)[1];
  /* ---- input ---- */
  function tap(){if(phase==='aim'){phase='power';powT=0;sfx.tick()}
   else if(phase==='power'){launch()}
   else if(phase==='slide'){sweepT=.38;sweepN++;const v=view();const [sx,sy,m]=P(v,cur.x,cur.z+.45);brooms.push({t:0,side:sweepN%2?1:-1});for(let i=0;i<4;i++)sparks.push({x:sx+rnd(-1,1)*m*.3,y:sy,vx:rnd(-40,40),vy:rnd(-60,-20),t:0});if(!(window.SFXB&&SFXB.every('15B',.5,.9,.95+Math.random()*.1))&&sweepN%2)GKIT.sfx.tick()}
   else if(phase==='turnwait'&&pt>.6){startAim()}}
  api.on(C.c,'pointerdown',e=>{held=true;tap()});api.on(window,'pointerup',()=>held=false);
  api.key((e,down)=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowUp'){if(down&&!e.repeat)tap();return true}});
  function nextTurn(){if(thrown[0]+thrown[1]>=PER*2){score();return}
   turn=thrown[0]===thrown[1]?0:1;phase='turnwait';pt=0;banner={t:0,s:`${TEAMS[turn].n}’s turn`,c:TEAMS[turn].c}}
  function startAim(){phase='aim';aimT=rnd(0,6);cur={x:0,z:0,vx:0,vz:0,team:turn,live:true,rot:0,vr:0};stones.push(cur)}
  function launch(){const lo=4.2,hi=10.6;const dist=lo+(hi-lo)*pow;const v0=Math.sqrt(2*MU*dist);
   cur.vz=v0*Math.cos(aim);cur.vx=v0*Math.sin(aim);cur.vr=rnd(-1,1)*.8;thrown[turn]++;phase='slide';pt=0;sweepN=0;if(!(window.SFXB&&SFXB.play('15A')))sfx.note(392,.25)}
  /* ---- physics ---- */
  function physics(dt){const list=stones.filter(s=>s.live);let moving=false;
   const steps=4;for(let n=0;n<steps;n++){const h=dt/steps;
    for(const s of list){const sp=Math.hypot(s.vx,s.vz);if(sp<1e-3){s.vx=s.vz=0;continue}moving=true;
     const mu=(s===cur&&sweepT>0)?MU_SWEEP:MU;const nsp=Math.max(0,sp-mu*h);s.vx*=nsp/sp;s.vz*=nsp/sp;s.x+=s.vx*h;s.z+=s.vz*h;s.rot+=s.vr*h*nsp/(sp||1)}
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
     if(d<SR*2&&d>0){const nx=dx/d,nz=dz/d;const rel=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;const over=SR*2-d;a.x-=nx*over/2;a.z-=nz*over/2;b.x+=nx*over/2;b.z+=nz*over/2;
      if(rel>0){const imp=rel*.95;a.vx-=imp*nx;a.vz-=imp*nz;b.vx+=imp*nx;b.vz+=imp*nz;if(rel>.15){if(!(window.SFXB&&SFXB.play('15C',Math.min(1,.5+rel)))){sfx.note(180+rel*60,.12);GKIT.sfx.tick();}shake=Math.min(.4,rel*.25);const v=view();const [x,y]=P(v,(a.x+b.x)/2,(a.z+b.z)/2);fx.add(x,y,'Clack!','#e6f2ff')}}}}
    for(const s of list){if(s.z>TZ+RINGS[0]+.9||Math.abs(s.x)>RINGS[0]+1||(s.z<1.2&&s!==cur&&s.vz<0)){s.live=false;s.out=1}}}
   return moving}
  function ringPts(s){const d=Math.hypot(s.x,s.z-TZ)-SR*.3;for(let i=RINGS.length-1;i>=0;i--)if(d<=RINGS[i])return PTS[i];return 0}
  function score(){const tot=[0,0];stones.forEach(s=>{if(!s.live)return;s.pts=ringPts(s);tot[s.team]+=s.pts});result={tot,t:0};phase='score';pt=0;
   if(tot[0]!==tot[1])sfx.win();else sfx.good()}
  /* ---- drawing ---- */
  function drawStone(v,s,glow){const [x,y,m]=P(v,s.x,s.z);const r=SR*m;const tm=TEAMS[s.team];ctx.save();ctx.translate(x,y);
   ctx.fillStyle='rgba(20,30,60,.28)';ctx.beginPath();ctx.ellipse(r*.15,r*.35,r*1.15,r*.5,0,0,6.283);ctx.fill();          // shadow
   if(glow){const g=ctx.createRadialGradient(0,0,r*.6,0,0,r*1.7);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r*1.7,r*.8,0,0,6.283);ctx.fill()}
   // granite body seen from a low angle: a squashed puck
   const g=ctx.createLinearGradient(0,-r*.6,0,r*.5);g.addColorStop(0,'#c9ccd2');g.addColorStop(.5,'#8d929c');g.addColorStop(1,'#4d525c');ctx.fillStyle=g;
   ctx.beginPath();ctx.ellipse(0,0,r,r*.42,0,0,Math.PI);ctx.lineTo(-r,-r*.18);ctx.ellipse(0,-r*.18,r,r*.42,0,Math.PI,0,false);ctx.closePath();ctx.fill();
   ctx.fillStyle=tm.c;ctx.fillRect(-r,-r*.2,r*2,r*.16);                                                                    // coloured band
   const tg=ctx.createRadialGradient(-r*.3,-r*.4,0,0,-r*.18,r);tg.addColorStop(0,'#eef0f3');tg.addColorStop(1,'#9aa0aa');ctx.fillStyle=tg;ctx.beginPath();ctx.ellipse(0,-r*.2,r*.92,r*.36,0,0,6.283);ctx.fill();
   for(let i=0;i<14;i++){const a=i*2.4+s.team,rr=r*.8*((i*37%10)/10);ctx.fillStyle=i%2?'rgba(60,60,70,.35)':'rgba(255,255,255,.4)';ctx.fillRect(Math.cos(a)*rr,-r*.2+Math.sin(a)*rr*.38,Math.max(1,r*.06),Math.max(1,r*.04))}
   // handle, turning with the stone
   const hx=Math.cos(s.rot)*r*.45,hz=Math.sin(s.rot)*r*.16;ctx.lineCap='round';ctx.strokeStyle=tm.d;ctx.lineWidth=Math.max(2,r*.26);
   ctx.beginPath();ctx.moveTo(-hx*.2,-r*.2-hz*.2);ctx.lineTo(-hx*.2,-r*.5);ctx.lineTo(hx,-r*.5+hz);ctx.stroke();ctx.strokeStyle=tm.c;ctx.lineWidth=Math.max(1.5,r*.17);ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=Math.max(1,r*.06);ctx.beginPath();ctx.moveTo(-hx*.2,-r*.56);ctx.lineTo(hx,-r*.56+hz);ctx.stroke();
   if(s.pts){text(ctx,'+'+s.pts,0,-r*1.6,clamp(r*1.2,14,40),tm.hi,'#3b2414')}
   ctx.restore()}
  function ring(v,rad,col,alpha){ctx.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.283;const [x,y]=P(v,Math.cos(a)*rad,TZ+Math.sin(a)*rad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.globalAlpha=alpha;ctx.fillStyle=col;ctx.fill();ctx.globalAlpha=1}
  /* ---- the frozen pond at night: sky, far forest, ice, rink boards, lanterns ---- */
  const quad=(v,pts,fill)=>{ctx.beginPath();pts.forEach(([x,z],i)=>{const [X,Y]=P(v,x,z);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
  const EDGE=RINGS[0]+.75,ZEND=TZ+RINGS[0]+1.2;
  function scene(v){const {w,h}=v;const hy=v.hy;
   W.nightSky(ctx,w,h,hy,T,{mx:.78,my:.35,low:'#6a6fa8'});
   // far hills and forest on the far shore
   ctx.fillStyle='#3a4a78';ctx.beginPath();ctx.moveTo(0,hy);for(let i=0;i<=12;i++){const x=i/12*w;ctx.lineTo(x,hy-h*(.04+.035*Math.sin(i*1.9)+.02*Math.sin(i*4.3)))}ctx.lineTo(w,hy);ctx.fill();
   W.treeLine(ctx,w,hy+1,h*.06,.3,11,.4);
   const ig=ctx.createLinearGradient(0,hy,0,h);ig.addColorStop(0,'#8ea3cf');ig.addColorStop(.35,'#b4c7e6');ig.addColorStop(1,'#dfe9f7');ctx.fillStyle=ig;ctx.fillRect(0,hy,w,h-hy);
   // moonlight shimmering on the ice
   const mx=w*.78;const mg=ctx.createLinearGradient(0,hy,0,h);mg.addColorStop(0,'rgba(255,250,230,.3)');mg.addColorStop(1,'rgba(255,250,230,0)');ctx.fillStyle=mg;ctx.beginPath();ctx.moveTo(mx-w*.01,hy);ctx.lineTo(mx+w*.01,hy);ctx.lineTo(mx+w*.12,h);ctx.lineTo(mx-w*.08,h);ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1;for(const c of SCR){const a=P(v,c.x,c.z),b=P(v,c.x+Math.cos(c.a)*c.l,c.z+Math.sin(c.a)*c.l*.4);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
   // the swept curling sheet, a little brighter than the lake
   quad(v,[[-EDGE,-.5],[EDGE,-.5],[EDGE,ZEND],[-EDGE,ZEND]],'rgba(240,247,255,.55)');
   for(let i=0;i<60;i++){const x=((i*73)%100/100-.5)*EDGE*2,z=(i*37%100)/100*ZEND;const [X,Y,m]=P(v,x,z);ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(X,Y,Math.max(1,m*.03),Math.max(1,m*.015))}
   // far board across the end of the sheet
   const fb=[P(v,-EDGE,ZEND),P(v,EDGE,ZEND)];const bh=fb[0][2]*.28;ctx.fillStyle='#6b3f22';ctx.fillRect(fb[0][0],fb[0][1]-bh,fb[1][0]-fb[0][0],bh);ctx.fillStyle='#f4f8ff';ctx.fillRect(fb[0][0],fb[0][1]-bh,fb[1][0]-fb[0][0],Math.max(1,bh*.25))}
  function board(v,sd){const x=sd*EDGE;ctx.beginPath();const a=P(v,x,ZEND),b=P(v,x,-.6);const ha=a[2]*.28,hb=b[2]*.28;ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(b[0],b[1]-hb);ctx.lineTo(a[0],a[1]-ha);ctx.closePath();
   const g=ctx.createLinearGradient(0,a[1],0,b[1]);g.addColorStop(0,'#5a3420');g.addColorStop(1,'#8a5532');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#f4f8ff';ctx.lineWidth=Math.max(1,hb*.2);ctx.beginPath();ctx.moveTo(a[0],a[1]-ha);ctx.lineTo(b[0],b[1]-hb);ctx.stroke()}
  function lantern(v,x,z){const [X,Y,m]=P(v,x,z);const ph=m*1.5;ctx.fillStyle='#2b2230';ctx.fillRect(X-m*.025,Y-ph,m*.05,ph);W.glow(ctx,X,Y-ph,m*.9,'255,200,110',.45+.08*Math.sin(T*4+x+z));ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.roundRect(X-m*.07,Y-ph-m*.12,m*.14,m*.16,m*.03);ctx.fill();ctx.fillStyle='#2b2230';ctx.fillRect(X-m*.09,Y-ph-m*.15,m*.18,m*.04);return[X,Y-ph-m*.12,m]}
  function sideStuff(v,back){// trees on the shore and the lanterns/boards; back pass = things far away, front pass = near ones
   for(const t of TREES){if((t.z>4)!==back)continue;const [X,Y,m]=P(v,t.x,t.z);if(X<-m*3||X>v.w+m*3)continue;W.pine(ctx,X,Y,m*2.6*t.s,.75,t.k)}
   if(back){board(v,-1);board(v,1);const L=[];[-1,1].forEach(sd=>{const row=[];for(let z=ZEND;z>=0;z-=2.6)row.push(lantern(v,sd*(EDGE+.25),z));L.push(row)});
    L.forEach(row=>{for(let i=1;i<row.length;i++){const a=row[i-1],b=row[i];W.bulbs(ctx,a[0],a[1],b[0],b[1],Math.abs(b[1]-a[1])*.1+b[2]*.08,5,T,Math.max(1,b[2]*.03))}})}}
  function drawSheet(v){// pebbled ice lane, then the house painted into the ice
   ctx.save();
   ring(v,RINGS[0],'#3e7fd0',.62);ring(v,RINGS[1],'#fdfcf7',.75);ring(v,RINGS[2],'#c62f3a',.62);ring(v,RINGS[3],'#fdfcf7',.85);
   ctx.strokeStyle='rgba(60,40,30,.35)';ctx.lineWidth=Math.max(1,v.u*.18);[[-RINGS[0]-.5,TZ,RINGS[0]+.5,TZ],[0,TZ-RINGS[0]-.5,0,TZ+RINGS[0]+.5]].forEach(([x1,z1,x2,z2])=>{const p=P(v,x1,z1),q=P(v,x2,z2);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()});
   const h1=P(v,-RINGS[0]-.8,TZ-3.4),h2=P(v,RINGS[0]+.8,TZ-3.4);ctx.strokeStyle='rgba(198,47,58,.55)';ctx.lineWidth=Math.max(1.5,v.u*.3);ctx.beginPath();ctx.moveTo(h1[0],h1[1]);ctx.lineTo(h2[0],h2[1]);ctx.stroke();
   ctx.restore()}
  function aimLine(v){const len=TZ+.2;ctx.save();ctx.setLineDash([v.u*1.4,v.u*1.1]);ctx.lineWidth=v.u*.55;ctx.strokeStyle='rgba(255,250,230,.9)';ctx.beginPath();
   for(let i=0;i<=20;i++){const z=.3+i/20*len;const [x,y]=P(v,Math.sin(aim)*z/Math.cos(aim),z);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.setLineDash([]);
   const [ex,ey,m]=P(v,Math.sin(aim)*(len+.3)/Math.cos(aim),len+.3);ctx.strokeStyle='#fff3c4';ctx.lineWidth=v.u*.5;ctx.beginPath();ctx.ellipse(ex,ey,m*.3,m*.3*.3,0,0,6.283);ctx.stroke();ctx.restore()}
  function meter(v){const w=clamp(v.u*5,22,46),h=v.h*.46,x=v.w-w-v.u*4,y=v.h*.3;ctx.save();
   ctx.fillStyle='rgba(40,24,12,.55)';ctx.beginPath();ctx.roundRect(x-4,y-4,w+8,h+8,w/2);ctx.fill();
   const g=ctx.createLinearGradient(0,y+h,0,y);g.addColorStop(0,'#5fbf6a');g.addColorStop(.55,'#f2c14e');g.addColorStop(1,'#e0474f');ctx.fillStyle=g;
   ctx.beginPath();ctx.roundRect(x,y+h*(1-pow),w,h*pow,w/2);ctx.fill();ctx.strokeStyle='#fff3c4';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x,y,w,h,w/2);ctx.stroke();
   text(ctx,'Power',x+w/2,y+h+v.u*4,clamp(v.u*2.6,12,22));ctx.restore()}
  function hud(v){// stones still to throw, bottom corners
   [0,1].forEach(t=>{const left=PER-thrown[t];const r=clamp(v.u*1.6,7,15);for(let i=0;i<PER;i++){const x=t?v.w-v.u*3-r-i*r*2.6:v.u*3+r+i*r*2.6,y=v.h-v.u*3-r;
    ctx.globalAlpha=i<left?1:.25;ctx.fillStyle='#9aa0aa';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.fillStyle=TEAMS[t].c;ctx.beginPath();ctx.arc(x,y,r*.6,0,6.283);ctx.fill();ctx.globalAlpha=1}
    text(ctx,TEAMS[t].n,t?v.w-v.u*3:v.u*3,v.h-v.u*3-r*3.2,clamp(v.u*2.6,12,22),TEAMS[t].hi,'#3b2414',t?'right':'left')})}
  function prompt(v,s){text(ctx,s,v.w/2,v.h*.12,clamp(v.u*4.4,18,40))}
  /* ---- main loop ---- */
  api.loop(dt=>{const v=view();T+=dt;pt+=dt;const w=v.w,h=v.h,u=v.u;
   let sh=0;if(shake>0){shake-=dt;sh=Math.sin(T*70)*shake*u*1.2}
   ctx.save();ctx.translate(sh,0);
   scene(v);drawSheet(v);sideStuff(v,true);
   if(phase==='intro'){if(pt>.3)nextTurn()}
   if(phase==='aim'){aimT+=dt*1.5;aim=Math.sin(aimT)*.24;aimLine(v);prompt(v,'Tap to aim!')}
   if(phase==='power'){powT+=dt*1.25;pow=.5-.5*Math.cos(powT*Math.PI);aimLine(v);meter(v);prompt(v,'Tap to set the power!')}
   if(phase==='slide'){sweepT-=dt;if(held&&sweepT<.15)sweepT=.15;const moving=physics(dt);
    if(pt<4&&cur.live&&Math.hypot(cur.vx,cur.vz)>.05)prompt(v,sweepT>0?'Sweep! Sweep! Sweep!':'Tap fast to SWEEP!');
    if(!moving&&pt>.5){phase='settle';pt=0}}
   if(phase==='settle'&&pt>.7){cur=null;nextTurn()}
   // draw stones far to near so nearer ones overlap
   const order=stones.filter(s=>s.live).sort((a,b)=>b.z-a.z);order.forEach(s=>drawStone(v,s,s===cur&&phase!=='slide'));
   // brooms sweeping just ahead of the moving stone
   if(cur&&cur.live&&phase==='slide'){for(let i=brooms.length-1;i>=0;i--){const b=brooms[i];b.t+=dt;if(b.t>.3){brooms.splice(i,1);continue}
     const [x,y,m]=P(v,cur.x+b.side*.12,cur.z+.42);const sw=Math.sin(b.t/.3*Math.PI)*m*.25*b.side;ctx.save();ctx.translate(x+sw,y);ctx.rotate(b.side*.5);
     ctx.fillStyle='#7b4a22';ctx.fillRect(-m*.015,-m*.55,m*.03,m*.5);ctx.fillStyle=TEAMS[cur.team].c;ctx.beginPath();ctx.roundRect(-m*.12,-m*.07,m*.24,m*.1,m*.03);ctx.fill();ctx.restore()}}
   for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;if(p.t>.5){sparks.splice(i,1);continue}ctx.fillStyle=`rgba(255,255,255,${.9-p.t*1.8})`;ctx.beginPath();ctx.arc(p.x,p.y,u*.45,0,6.283);ctx.fill()}
   sideStuff(v,false);snow.draw(ctx,w,h,dt,T,.75);W.vignette(ctx,w,h,.3);
   if(phase==='power')meter(v);
   hud(v);fx.draw(ctx,dt,u);
   if(banner){banner.t+=dt;const k=Math.min(1,banner.t*3)*(banner.t>1.6?Math.max(0,1-(banner.t-1.6)*3):1);ctx.save();ctx.globalAlpha=k;ctx.fillStyle='rgba(40,24,12,.55)';const bh=clamp(u*12,50,110);ctx.fillRect(0,h*.42-bh/2,w,bh);ctx.restore();
    ctx.save();ctx.globalAlpha=k;text(ctx,banner.s,w/2,h*.42,clamp(u*6,22,56),'#fff8e6',banner.c);ctx.restore();if(banner.t>1.95){banner=null;if(phase==='turnwait')startAim()}}
   if(phase==='turnwait'&&!banner)startAim();
   if(phase==='score'){result.t+=dt;const [a,b]=result.tot;const msg=a===b?'It’s a tie!':`${TEAMS[a>b?0:1].n} wins!`;title(ctx,msg,w,h*.5,Math.min(1,result.t*2));
    if(result.t>2.8&&result.t-dt<=2.8){const pick2=t=>`${TEAMS[t].n} <b>${result.tot[t]}</b>`;api.end({stars:3,title:msg,text:`${pick2(0)} · ${pick2(1)}<br>Swap the teams around and play another round!`})}}
   ctx.restore();
   api.score(phase==='score'?`Red ${result.tot[0]} · Gold ${result.tot[1]}`:`Stone ${Math.min(PER*2,thrown[0]+thrown[1]+(phase==='aim'||phase==='power'?1:0))} of ${PER*2}`)});
 }};
})();
/* ==== DOORS 9-16 (movie games) : start ==== */
(()=>{const {rnd,pick,shuffle,sfx,cover,star5}=GKIT;const {text,title,Fx,readyGo}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
window.SPARE_GAMES=window.SPARE_GAMES||{};
/* ---------- shared drawing ---------- */
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function shadow(ctx,x,y,rx,ry,a=.25){ctx.fillStyle=`rgba(20,25,45,${a})`;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,6.283);ctx.fill()}
/* a little elf, feet at (0,0), about 1 unit tall at s=1 (so pass s = height in px). face: 1 front, -1 back */
function elfRaw(ctx,x,y,s,t,o={}){const sq=o.squash||0,face=o.face==null?1:o.face;ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.scale(s*(1+sq*.25)/100,s*(1-sq*.25)/100);
  const leg=o.walk?Math.sin(t*14)*6:0;ctx.lineCap='round';
  ctx.strokeStyle='#2f6b3a';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-8,-26);ctx.lineTo(-9-leg*.4,-6);ctx.moveTo(8,-26);ctx.lineTo(9+leg*.4,-6);ctx.stroke();       // legs (striped tights)
  ctx.strokeStyle='#f6efe0';ctx.lineWidth=9;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(-8,-26);ctx.lineTo(-9-leg*.4,-6);ctx.moveTo(8,-26);ctx.lineTo(9+leg*.4,-6);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#6b3a1c';[[-1,leg],[1,-leg]].forEach(([d,l])=>{ctx.beginPath();ctx.ellipse(d*12+l*.3,-4,9,5,d*.2,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(d*18,-6);ctx.quadraticCurveTo(d*26,-10,d*22,-14);ctx.lineWidth=3;ctx.strokeStyle='#6b3a1c';ctx.stroke()});
  const g=ctx.createLinearGradient(-20,-62,20,-20);g.addColorStop(0,'#3fa055');g.addColorStop(1,'#1f6a35');ctx.fillStyle=g;                                            // tunic
  ctx.beginPath();ctx.moveTo(-14,-60);ctx.quadraticCurveTo(-22,-40,-24,-24);for(let i=0;i<5;i++){ctx.lineTo(-24+i*12+6,-18);ctx.lineTo(-24+(i+1)*12,-24)}ctx.quadraticCurveTo(22,-40,14,-60);ctx.closePath();ctx.fill();
  ctx.fillStyle='#3b2414';ctx.fillRect(-21,-36,42,6);ctx.fillStyle='#f2c14e';ctx.fillRect(-4,-37,8,8);                                                                  // belt
  const arm=o.arms||0;ctx.strokeStyle='#2f8a46';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-14,-54);ctx.lineTo(-24,-40-arm*16);ctx.moveTo(14,-54);ctx.lineTo(24,-40-arm*16);ctx.stroke();
  ctx.fillStyle='#f3c9a4';ctx.beginPath();ctx.arc(-25,-38-arm*17,4.5,0,6.283);ctx.arc(25,-38-arm*17,4.5,0,6.283);ctx.fill();
  ctx.fillStyle='#f6efe0';ctx.beginPath();ctx.ellipse(0,-60,15,5,0,0,6.283);ctx.fill();                                                                                  // collar
  ctx.fillStyle='#f3c9a4';ctx.beginPath();ctx.moveTo(-15,-78);ctx.lineTo(-26,-86);ctx.lineTo(-13,-70);ctx.moveTo(15,-78);ctx.lineTo(26,-86);ctx.lineTo(13,-70);ctx.fill();  // ears
  ctx.beginPath();ctx.arc(0,-74,15,0,6.283);ctx.fill();
  if(face>0){ctx.fillStyle='#2a1d14';if(o.dizzy){ctx.lineWidth=2;ctx.strokeStyle='#2a1d14';[-6,6].forEach(ex=>{ctx.beginPath();ctx.arc(ex,-75,3,0,5);ctx.stroke()})}else{ctx.beginPath();ctx.arc(-5.5,-75,2.2,0,6.283);ctx.arc(5.5,-75,2.2,0,6.283);ctx.fill()}
   ctx.fillStyle='rgba(230,110,110,.5)';ctx.beginPath();ctx.arc(-10,-69,3.4,0,6.283);ctx.arc(10,-69,3.4,0,6.283);ctx.fill();ctx.strokeStyle='#7a3a2a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-70,4.5,.2,Math.PI-.2);ctx.stroke()}
  else{ctx.fillStyle='#8a5a2c';ctx.beginPath();ctx.arc(0,-72,13,0,Math.PI);ctx.fill()}
  const hb=Math.sin(t*6)*4;ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(-17,-82);ctx.quadraticCurveTo(-4,-118,22+hb,-106);ctx.quadraticCurveTo(6,-100,17,-82);ctx.closePath();ctx.fill();  // hat
  ctx.fillStyle='#f6efe0';rr(ctx,-18,-87,36,8,4);ctx.fill();ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(23+hb,-105,4.5,0,6.283);ctx.fill();
  if(o.dizzy){for(let i=0;i<3;i++){const a=t*5+i*2.1;ctx.fillStyle='#ffe27a';star5(ctx,Math.cos(a)*22,-100+Math.sin(a)*6,5);ctx.fill()}}
  ctx.restore()}
/* candy cane, standing, base at (x,y), height s */
function cane(ctx,x,y,s,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.lineCap='round';ctx.lineWidth=s*.16;ctx.strokeStyle='#fdfaf2';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-s*.7);ctx.arc(-s*.16,-s*.7,s*.16,0,Math.PI,true);ctx.stroke();
  ctx.strokeStyle='#d62f3c';ctx.setLineDash([s*.09,s*.09]);ctx.stroke();ctx.setLineDash([]);ctx.restore()}
function sparkle(ctx,x,y,r,t){const k=.5+.5*Math.sin(t);ctx.fillStyle=`rgba(255,248,210,${.4+.6*k})`;star5(ctx,x,y,r*(.6+.4*k));ctx.fill()}

/* ---------- the family labradoodle (curly fur sprites, ported from the pet designs) ---------- */
const DOGK=(()=>{const W=440,H=300,K=1.5;let built=null;
 function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const ell=(p,x,y,rx,ry,rot=0)=>{p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);p.closePath()};
 const rrect=(p,x,y,w,h,r)=>{p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()};
 function fur(shapes,isBlack,seed,st,sb){const c=document.createElement('canvas');c.width=W*K;c.height=H*K;const x=c.getContext('2d');x.scale(K,K);const r=rng(seed);
  for(const s of shapes){x.fillStyle='#f4f4f2';x.fill(s);x.save();x.clip(s);for(let yy=0;yy<H;yy+=3)for(let xx=0;xx<W;xx+=3)if(isBlack(xx,yy)){x.fillStyle='#24242a';x.fillRect(xx,yy,3,3)}x.restore()}
  x.lineCap='round';const pts=[];x.lineWidth=9;for(let yy=0;yy<H;yy+=4)for(let xx=0;xx<W;xx+=4){const px=xx+r()*4,py=yy+r()*4;let ins=false;for(const s of shapes){if(x.isPointInPath(s,px*K,py*K)||x.isPointInStroke(s,px*K,py*K)){ins=true;break}}if(ins)pts.push([px,py,r(),r(),r()])}
  for(const [px,py,a,b,cc] of pts){const blk=isBlack(px,py);const sh=clamp((py-st)/(sb-st),0,1);const rad=3+a*3.2,s0=b*6.28,len=3.4+cc*2.2;
   x.lineWidth=2.4;x.strokeStyle=blk?'rgba(0,0,0,.55)':`rgba(120,128,142,${.25+sh*.35})`;x.beginPath();x.arc(px+.9,py+1.1,rad,s0,s0+len);x.stroke();
   const L=blk?lerp(70,30,sh)+cc*18:lerp(255,205,sh)-cc*18;x.strokeStyle=`rgb(${L|0},${L|0},${Math.min(255,L+5)|0})`;x.lineWidth=2;x.beginPath();x.arc(px,py,rad,s0,s0+len);x.stroke()}
  return c}
 function build(){const P=()=>new Path2D();const D={};
  const tail=P();for(let i=0;i<=10;i++){const t=i/10;ell(tail,lerp(102,62,t)-Math.sin(t*3)*6,lerp(140,70,t)+Math.sin(t*3.1)*8,13-t*3,13-t*3)}
  const farLegs=P();rrect(farLegs,148,182,27,90,12);rrect(farLegs,242,186,26,86,12);
  const body=P();ell(body,190,160,102,52);const nearLegs=P();rrect(nearLegs,112,176,32,98,14);rrect(nearLegs,268,180,30,94,14);const chest=P();ell(chest,272,138,44,56,-.2);
  const head=P();ell(head,306,92,46,44);ell(head,300,58,30,24);ell(head,322,114,34,26);ell(head,350,114,31,22);const ear=P();ell(ear,286,108,17,36,.28);const farEar=P();ell(farEar,334,62,12,16,.6);
  const bb=(x,y)=>((x-172)**2/62**2+(y-128)**2/32**2<1)||((x-122)**2/18**2+(y-168)**2/14**2<1),bh=(x,y)=>((x-350)**2+(y-88)**2<20**2);
  D.tail=fur([tail],()=>false,11,60,150);D.far=fur([farLegs],(x,y)=>x<200&&y<210,12,180,272);D.body=fur([body,nearLegs,chest],bb,13,110,272);D.farEar=fur([farEar],()=>true,15,40,80);D.head=fur([head],bh,14,40,136);D.ear=fur([ear],()=>true,16,72,144);
  // lying down: a long low body with the head resting on the front paws
  const lb=P();ell(lb,200,236,118,36);ell(lb,300,256,40,16);const lh=P();ell(lh,330,214,42,36);ell(lh,368,232,30,20);const le=P();ell(le,312,232,16,30,.5);const lt=P();for(let i=0;i<=8;i++){const t=i/8;ell(lt,lerp(90,40,t),lerp(240,262,t),12-t*2,12-t*2)}
  D.lyBody=fur([lt,lb],(x,y)=>((x-180)**2/58**2+(y-222)**2/22**2<1),21,200,272);D.lyHead=fur([lh],(x,y)=>((x-350)**2+(y-206)**2<18**2),22,180,252);D.lyEar=fur([le],()=>true,23,200,262);
  return D}
 const get=()=>built||(built=build());
 const eyes=(x,list,open)=>{for(const [ex,ey,s] of list){if(!open){x.strokeStyle='#1a1a1a';x.lineWidth=2.2;x.beginPath();x.arc(ex,ey-1,6*s,.2,Math.PI-.2);x.stroke();continue}
   x.fillStyle='#1b120c';x.beginPath();x.ellipse(ex,ey,6.5*s,7*s,0,0,7);x.fill();x.fillStyle='#5a3a22';x.beginPath();x.ellipse(ex+.5,ey+1,4.4*s,4.8*s,0,0,7);x.fill();x.fillStyle='#0c0806';x.beginPath();x.arc(ex+.6,ey+1,2.8*s,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex-1.8*s,ey-2.2*s,1.9*s,0,7);x.fill()}};
 const nose=(x,nx,ny)=>{const g=x.createRadialGradient(nx-4,ny-4,1,nx,ny,12);g.addColorStop(0,'#555');g.addColorStop(1,'#111');x.fillStyle=g;x.beginPath();x.moveTo(nx-12,ny-4);x.quadraticCurveTo(nx,ny-12,nx+10,ny-4);x.quadraticCurveTo(nx+10,ny+6,nx-1,ny+9);x.quadraticCurveTo(nx-12,ny+6,nx-12,ny-4);x.fill()};
 return{
  /* standing dog; feet at (x,y); size = height px; dir 1 faces right */
  stand(ctx,x,y,size,t,o={}){const D=get();const sc=size/300;ctx.save();ctx.translate(x,y);ctx.scale(sc*(o.dir||1),sc);ctx.translate(-205,-276);
   ctx.fillStyle='rgba(30,40,60,.22)';ctx.beginPath();ctx.ellipse(205,276,130,12,0,0,7);ctx.fill();
   const run=o.run||0;const bob=run?-Math.abs(Math.sin(t*14))*18:0;ctx.translate(0,bob);
   const wag=Math.sin(t*(run?24:9))*.32;ctx.save();ctx.translate(102,142);ctx.rotate(wag);ctx.translate(-102,-142);ctx.drawImage(D.tail,0,0,W,H);ctx.restore();
   const leg=run?Math.sin(t*14)*.18:0;ctx.save();ctx.translate(200,190);ctx.rotate(-leg);ctx.translate(-200,-190);ctx.drawImage(D.far,0,0,W,H);ctx.restore();
   ctx.save();ctx.translate(200,170);ctx.rotate(leg*.4);ctx.translate(-200,-170);ctx.drawImage(D.body,0,0,W,H);ctx.restore();
   ctx.strokeStyle='#b8322e';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(260,120);ctx.quadraticCurveTo(282,150,312,140);ctx.stroke();
   ctx.save();ctx.translate(290,140);ctx.rotate(Math.sin(t*.7)*.06+(o.tilt||0));ctx.translate(-290,-140);ctx.drawImage(D.farEar,0,0,W,H);ctx.drawImage(D.head,0,0,W,H);
   ctx.save();ctx.translate(290,78);ctx.rotate(Math.sin(t*(run?18:2))*.08);ctx.translate(-290,-78);ctx.drawImage(D.ear,0,0,W,H);ctx.restore();
   eyes(ctx,[[324,94,1],[352,90,.92]],(t%4.3)>.12);nose(ctx,377,106);
   const pant=(Math.sin(t*7)+1)/2;ctx.fillStyle='#e8798a';ctx.beginPath();ctx.moveTo(362,127);ctx.quadraticCurveTo(360,140+pant*5,368,142+pant*5);ctx.quadraticCurveTo(376,140+pant*5,374,127);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#2a2a2a';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(377,117);ctx.lineTo(375,124);ctx.quadraticCurveTo(366,132,352,126);ctx.stroke();ctx.restore();ctx.restore()},
  /* lying dog for naps; ear: 0 flat .. 1 up; awake: eyes open */
  lie(ctx,x,y,size,t,o={}){const D=get();const sc=size/300;ctx.save();ctx.translate(x,y);ctx.scale(sc*(o.dir||1),sc);ctx.translate(-205,-276);
   const br=Math.sin(t*1.6)*.02;ctx.save();ctx.translate(200,272);ctx.scale(1,1+br);ctx.translate(-200,-272);ctx.drawImage(D.lyBody,0,0,W,H);ctx.restore();
   const lift=o.head||0;ctx.save();ctx.translate(320,250);ctx.rotate(-lift*.25);ctx.translate(-320,-250-lift*14);ctx.drawImage(D.lyHead,0,0,W,H);
   ctx.save();ctx.translate(318,206);ctx.rotate(-(o.ear||0)*1.6);ctx.translate(-318,-206);ctx.drawImage(D.lyEar,0,0,W,H);ctx.restore();
   eyes(ctx,[[346,214,.9],[368,210,.8]],!!o.awake);nose(ctx,394,232);ctx.restore();ctx.restore()}}})();


/* ---------- painted deer cut out of the forest painting (deer/*.png), used as Santa's reindeer ---------- */
const PDEER={off:{body:[28,140],head:[149,19],tail:[29,159]},neck:[186,168],tailP:[48,170],foot:[140,318]};
function paintedDeer(ctx,x,y,size,t,o={}){const b=GKIT.pic('deer/d_body.png'),hd=GKIT.pic('deer/d_head.png'),tl=GKIT.pic('deer/d_tail.png');if(!b.complete||!hd.complete||!b.naturalWidth)return;
 const k=size/300,ph=o.ph||0,run=o.run?1:0,walk=o.walk?1:0;const gait=t*(run?13:7)+ph;const bob=-(run?Math.abs(Math.sin(gait))*16:walk?Math.abs(Math.sin(gait))*5:0);
 ctx.save();ctx.translate(x,y);shadow(ctx,0,0,size*.32,size*.05,.25);ctx.scale((o.dir||1)*k,k);ctx.translate(-PDEER.foot[0],-PDEER.foot[1]+bob);
 const rock=run?Math.sin(gait)*.07:walk?Math.sin(gait)*.03:0;ctx.translate(PDEER.foot[0],PDEER.foot[1]);ctx.rotate(rock);ctx.translate(-PDEER.foot[0],-PDEER.foot[1]);
 ctx.save();ctx.translate(PDEER.tailP[0],PDEER.tailP[1]);ctx.rotate(Math.sin(t*(run?14:3)+ph)*.25);ctx.translate(-PDEER.tailP[0],-PDEER.tailP[1]);if(tl.complete)ctx.drawImage(tl,PDEER.off.tail[0],PDEER.off.tail[1]);ctx.restore();
 ctx.drawImage(b,PDEER.off.body[0],PDEER.off.body[1]);
 if(o.col){ctx.save();ctx.lineCap='round';ctx.strokeStyle=o.col;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(176,174);ctx.quadraticCurveTo(195,192,218,170);ctx.stroke();ctx.strokeStyle='rgba(40,20,10,.6)';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(196,186,6,0,6.283);ctx.fill();ctx.strokeStyle='#7a5a1a';ctx.stroke();ctx.restore()}
 const hr=(o.nibble?.55+Math.sin(t*9)*.06:0)+(o.alert?-.12:0)+Math.sin(t*1.3+ph)*.03;ctx.save();ctx.translate(PDEER.neck[0],PDEER.neck[1]);ctx.rotate(hr);ctx.translate(-PDEER.neck[0],-PDEER.neck[1]);ctx.drawImage(hd,PDEER.off.head[0],PDEER.off.head[1]);
 if(o.red){const gl=ctx.createRadialGradient(230,129,0,230,129,16);gl.addColorStop(0,'rgba(255,60,60,.9)');gl.addColorStop(.35,'rgba(230,40,40,.8)');gl.addColorStop(1,'rgba(255,60,60,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(230,129,16,0,6.283);ctx.fill()}
 ctx.restore();ctx.restore()}
/* paper grain over a finished frame so coded shapes sit closer to the watercolour paintings */
let GRAIN=null;function paperGrain(ctx,w,h,a=.1){if(!GRAIN){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const id=g.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=200+Math.random()*55;id.data[i]=v;id.data[i+1]=v*.97;id.data[i+2]=v*.9;id.data[i+3]=255}g.putImageData(id,0,0);
  for(let i=0;i<60;i++){g.fillStyle=`rgba(${120+Math.random()*60},${110+Math.random()*50},${100},${Math.random()*.06})`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,10+Math.random()*40,0,6.283);g.fill()}GRAIN=ctx.createPattern(c,'repeat')}
 ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a;ctx.fillStyle=GRAIN;ctx.fillRect(0,0,w,h);ctx.restore()}

/* ink outline like the paintings: draw a sprite offscreen, then stamp a dark silhouette around it.
   fn(c) draws with its anchor at (0,0); box = [left, top, width, height] around the anchor, in px */
const INK={a:document.createElement('canvas'),b:document.createElement('canvas')};
function inked(ctx,x,y,box,fn,lw=2,col='#2b1d12'){const d=Math.min(2,devicePixelRatio||1);const [l,t,bw,bh]=box;const W=Math.ceil((bw+lw*4)*d),H=Math.ceil((bh+lw*4)*d);if(W<2||H<2||W>2400||H>2400){ctx.save();ctx.translate(x,y);fn(ctx);ctx.restore();return}
 const A=INK.a,B=INK.b;if(A.width<W||A.height<H){A.width=B.width=Math.max(A.width,W);A.height=B.height=Math.max(A.height,H)}
 const a=A.getContext('2d'),b=B.getContext('2d');a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W,H);a.setTransform(d,0,0,d,(-l+lw*2)*d,(-t+lw*2)*d);fn(a);
 if(!INK.wash){const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');for(let i=0;i<90;i++){const r=6+Math.random()*26,x=Math.random()*160,y=Math.random()*160;const gr=g.createRadialGradient(x,y,0,x,y,r);const dark=Math.random()<.6;gr.addColorStop(0,dark?`rgba(70,50,35,${.05+Math.random()*.1})`:`rgba(255,255,245,${.06+Math.random()*.1})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<900;i++){g.fillStyle=`rgba(60,45,30,${Math.random()*.08})`;g.fillRect(Math.random()*160,Math.random()*160,1,1)}INK.wash=a.createPattern(c,'repeat')}
 a.save();a.setTransform(d,0,0,d,0,0);a.globalCompositeOperation='source-atop';a.globalAlpha=.75;a.fillStyle=INK.wash;a.fillRect(0,0,W/d,H/d);a.restore();
 b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);b.globalCompositeOperation='source-over';b.drawImage(A,0,0,W,H,0,0,W,H);b.globalCompositeOperation='source-in';b.fillStyle=col;b.fillRect(0,0,W,H);b.globalCompositeOperation='source-over';
 const ox=x+l-lw*2,oy=y+t-lw*2,sw=W/d,sh=H/d;for(let i=0;i<8;i++){const an=i/8*6.283;ctx.drawImage(B,0,0,W,H,ox+Math.cos(an)*lw,oy+Math.sin(an)*lw,sw,sh)}ctx.drawImage(A,0,0,W,H,ox,oy,sw,sh)}

function elf(ctx,x,y,s,t,o={}){inked(ctx,x,y,[-s*.42,-s*1.25,s*.84,s*1.3],c=>elfRaw(c,0,0,s,t,o),Math.max(1,s*.014))}

/* ---------- standalone-world kit: each game is its own coded scene (no village paintings) ---------- */
function glow(ctx,x,y,r,rgb,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
const STARS=Array.from({length:140},()=>[R(),R(),R()*1.2+.3,R()*6.28]);
/* night sky down to the horizon line hy, with stars and a glowing moon */
function nightSky(ctx,w,h,hy,t,o={}){const g=ctx.createLinearGradient(0,0,0,hy);g.addColorStop(0,o.top||'#0b1230');g.addColorStop(.65,o.mid||'#1d2a5c');g.addColorStop(1,o.low||'#5a5f9a');ctx.fillStyle=g;ctx.fillRect(0,0,w,hy+2);
 for(const [sx,sy,sr,ph] of STARS){if(sy*hy>hy*.92)continue;ctx.globalAlpha=.35+.45*Math.abs(Math.sin(t*.8+ph));ctx.fillStyle='#fff';ctx.fillRect(sx*w,sy*hy*.92,sr,sr)}ctx.globalAlpha=1;
 if(o.moon!==false){const mx=w*(o.mx??.82),my=hy*(o.my??.3),mr=Math.min(w,h)*(o.mr??.05);glow(ctx,mx,my,mr*5,'200,215,255',.22);ctx.fillStyle='#fdf7e3';ctx.beginPath();ctx.arc(mx,my,mr,0,6.283);ctx.fill();ctx.fillStyle='rgba(210,200,170,.35)';[[-.3,-.2,.22],[.25,.15,.16],[-.05,.4,.12]].forEach(([a,b,c])=>{ctx.beginPath();ctx.arc(mx+a*mr,my+b*mr,c*mr,0,6.283);ctx.fill()})}}
/* a snowy pine; (x,y) = base of trunk, hgt = height in px, k = light level 0..1 (far trees darker/bluer) */
function pine(ctx,x,y,hgt,k=1,seed=0){const wd=hgt*.42;const c1=`rgb(${18+30*k},${48+52*k},${58+40*k})`,c2=`rgb(${12+18*k},${32+34*k},${46+30*k})`,sn=`rgba(${200+50*k},${215+40*k},255,${.55+.4*k})`;
 ctx.fillStyle=`rgb(${50*k+20},${32*k+18},${24*k+18})`;ctx.fillRect(x-hgt*.035,y-hgt*.12,hgt*.07,hgt*.13);
 for(let i=0;i<4;i++){const ty=y-hgt*(.1+i*.22),bw=wd*(1-i*.2),th=hgt*.36;ctx.fillStyle=i%2?c2:c1;ctx.beginPath();ctx.moveTo(x,ty-th);ctx.lineTo(x+bw/2,ty);ctx.quadraticCurveTo(x,ty+hgt*.03,x-bw/2,ty);ctx.closePath();ctx.fill();
  ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(x,ty-th);ctx.lineTo(x+bw/2,ty);ctx.quadraticCurveTo(x+bw*.2,ty+hgt*.02,x,ty);ctx.closePath();ctx.fill();
  ctx.fillStyle=sn;ctx.beginPath();ctx.moveTo(x,ty-th);ctx.lineTo(x-bw*.42,ty-hgt*.02);ctx.quadraticCurveTo(x-bw*.15,ty-hgt*.06+((seed+i)%3)*hgt*.01,x+bw*.08,ty-hgt*.03);ctx.lineTo(x+bw*.18,ty-th*.45);ctx.closePath();ctx.fill()}}
/* a row of pines along a horizon */
function treeLine(ctx,w,y,hgt,k,seed,gap=.55){let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;for(let x=-hgt*.3;x<w+hgt*.3;x+=hgt*gap*(.6+r()*.6)){const hh=hgt*(.7+r()*.5);pine(ctx,x,y+r()*hgt*.08,hh,k,Math.floor(r()*9))}}
/* falling snow (positions in 0..1 screen units) */
function Snow(n=120){const f=Array.from({length:n},()=>({x:R(),y:R(),s:R()*.8+.4,p:R()*6.28}));return{draw(ctx,w,h,dt,t,a=.85){ctx.fillStyle='#fff';for(const q of f){q.y+=dt*.05*q.s;q.x+=dt*.012*Math.sin(t+q.p);if(q.y>1.02){q.y=-.02;q.x=R()}ctx.globalAlpha=a*(.4+q.s*.5);ctx.beginPath();ctx.arc(q.x*w,q.y*h,q.s*Math.min(w,h)*.0035+.6,0,6.283);ctx.fill()}ctx.globalAlpha=1}}}
function heartPath(ctx,x,y,s){ctx.beginPath();ctx.moveTo(x,y+s*.35);ctx.bezierCurveTo(x-s*.9,y-s*.2,x-s*.45,y-s*.85,x,y-s*.4);ctx.bezierCurveTo(x+s*.45,y-s*.85,x+s*.9,y-s*.2,x,y+s*.35);ctx.closePath()}
function hearts(ctx,x,y,s,n,max){for(let i=0;i<max;i++){heartPath(ctx,x+i*s*1.3,y,s);ctx.fillStyle=i<n?'#e8344e':'rgba(255,255,255,.18)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=Math.max(1,s*.1);ctx.stroke()}}
/* string of warm bulbs hanging between two points */
function bulbs(ctx,x1,y1,x2,y2,sag,n,t,r){ctx.strokeStyle='rgba(30,25,20,.7)';ctx.lineWidth=Math.max(1,r*.25);ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag*2,x2,y2);ctx.stroke();
 const cols=['255,90,90','255,210,90','120,220,140','120,170,255'];for(let i=1;i<n;i++){const k=i/n,x=(1-k)*(1-k)*x1+2*(1-k)*k*(x1+x2)/2+k*k*x2,y=(1-k)*(1-k)*y1+2*(1-k)*k*((y1+y2)/2+sag*2)+k*k*y2;const c=cols[i%4],tw=.7+.3*Math.sin(t*3+i*1.7);glow(ctx,x,y+r,r*4,c,.35*tw);ctx.fillStyle=`rgb(${c})`;ctx.beginPath();ctx.ellipse(x,y+r,r*.7,r,0,0,6.283);ctx.fill()}}
function vignette(ctx,w,h,a=.45){const g=ctx.createRadialGradient(w/2,h*.55,Math.min(w,h)*.35,w/2,h*.55,Math.max(w,h)*.8);g.addColorStop(0,'rgba(5,8,25,0)');g.addColorStop(1,`rgba(5,8,25,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
window.WK={glow,nightSky,pine,treeLine,Snow,heartPath,hearts,bulbs,vignette};
/* clean look like door 3: drop the ink outline and paper grain used by the earlier painted-village versions */
inked=function(ctx,x,y,box,fn){ctx.save();ctx.translate(x,y);fn(ctx);ctx.restore()};
paperGrain=function(){};
/* ================= Door 9: Big City Crosswalk ================= */
SPARE_GAMES.charades=SPARE_GAMES.charades||GAMES[9];
const CARS=[
 {k:'taxi',len:2.3,col:['#ffd84d','#e0a21a']},{k:'bus',len:4.2,col:['#e0474f','#9c1f2a']},{k:'hotdog',len:2.8,col:['#f6f1e6','#cdbf9f']},{k:'plow',len:3.1,col:['#f08a2a','#b55a10']},{k:'car',len:2.2,col:['#4f86cf','#2a5296']},{k:'car',len:2.2,col:['#4a9a63','#22603a']}];
function vehicleRaw(ctx,v,x,y,L,dir,t){// side view; (x,y)= rear-bottom centre line; L = lane height px; dir 1 = moving right
  const len=v.len*L,h=v.k==='bus'?L*1.25:v.k==='plow'?L*.95:L*.72;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);// draw facing +x
  shadow(ctx,0,-L*.04,len*.52,L*.12,.3);
  const x0=-len/2,top=-h-L*.12,g=ctx.createLinearGradient(0,top,0,-L*.1);g.addColorStop(0,v.col[0]);g.addColorStop(1,v.col[1]);ctx.fillStyle=g;ctx.strokeStyle='rgba(40,20,10,.55)';ctx.lineWidth=Math.max(1.2,L*.03);
  if(v.k==='taxi'||v.k==='car'){ctx.beginPath();ctx.moveTo(x0,-L*.14);ctx.lineTo(x0,top+h*.42);ctx.quadraticCurveTo(x0+len*.05,top+h*.36,x0+len*.2,top+h*.34);ctx.lineTo(x0+len*.3,top+h*.02);ctx.lineTo(x0+len*.68,top+h*.02);ctx.lineTo(x0+len*.82,top+h*.34);ctx.quadraticCurveTo(len/2,top+h*.38,len/2,top+h*.6);ctx.lineTo(len/2,-L*.14);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#bfe0f5';ctx.beginPath();ctx.moveTo(x0+len*.33,top+h*.1);ctx.lineTo(x0+len*.48,top+h*.1);ctx.lineTo(x0+len*.48,top+h*.34);ctx.lineTo(x0+len*.24,top+h*.34);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x0+len*.52,top+h*.1);ctx.lineTo(x0+len*.66,top+h*.1);ctx.lineTo(x0+len*.77,top+h*.34);ctx.lineTo(x0+len*.52,top+h*.34);ctx.closePath();ctx.fill();
   if(v.k==='taxi'){ctx.fillStyle='#2a1d14';for(let i=0;i<8;i++)ctx.fillRect(x0+len*.08+i*len*.105,top+h*.62,len*.05,h*.08);ctx.fillStyle='#fff3c4';rr(ctx,-len*.07,top-h*.14,len*.16,h*.16,3);ctx.fill();ctx.stroke()}
   ctx.fillStyle='#fffbe6';ctx.beginPath();ctx.snowcap=1;ctx.ellipse(0,top+h*.02,len*.2,h*.07,0,Math.PI,0);ctx.fill()}
  else if(v.k==='bus'){rr(ctx,x0,top,len,h-L*.02,L*.16);ctx.fill();ctx.stroke();ctx.fillStyle='#cfe8f7';for(let i=0;i<5;i++){rr(ctx,x0+len*.05+i*len*.155,top+h*.12,len*.12,h*.34,3);ctx.fill()}rr(ctx,len/2-len*.08,top+h*.12,len*.07,h*.55,3);ctx.fill();
   ctx.fillStyle='#f6efe0';ctx.fillRect(x0,top+h*.56,len,h*.06);ctx.fillStyle='#fffbe6';ctx.beginPath();ctx.ellipse(-len*.1,top+L*.02,len*.36,h*.06,0,Math.PI,0);ctx.fill();
   ctx.fillStyle='#2f8a46';ctx.beginPath();ctx.arc(len/2-len*.02,top+h*.78,h*.1,0,6.283);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(len/2-len*.02,top+h*.86,h*.035,0,6.283);ctx.fill()}
  else if(v.k==='hotdog'){rr(ctx,x0,top+h*.15,len,h*.85-L*.02,L*.12);ctx.fill();ctx.stroke();ctx.fillStyle='#c62f3a';ctx.fillRect(x0,top+h*.6,len,h*.1);ctx.fillStyle='#bfe0f5';rr(ctx,x0+len*.66,top+h*.25,len*.26,h*.3,3);ctx.fill();
   ctx.fillStyle='#e8a95c';rr(ctx,x0+len*.12,top-h*.12,len*.46,h*.22,h*.11);ctx.fill();ctx.fillStyle='#c2452d';rr(ctx,x0+len*.06,top-h*.06,len*.58,h*.12,h*.06);ctx.fill();ctx.strokeStyle='#f2c14e';ctx.lineWidth=Math.max(1.5,L*.04);ctx.beginPath();for(let i=0;i<7;i++){const xx=x0+len*(.1+i*.075);ctx.lineTo(xx,top-(i%2?h*.04:-h*.02))}ctx.stroke();
   ctx.save();ctx.translate(x0+len*.32,top+h*.42);ctx.scale(dir,1);text(ctx,'HOT DOGS',0,0,Math.max(9,L*.2),'#c62f3a','#fff8e6');ctx.restore()}
  else{rr(ctx,x0+len*.18,top+h*.2,len*.62,h*.8-L*.02,L*.1);ctx.fill();ctx.stroke();rr(ctx,x0+len*.52,top-h*.06,len*.3,h*.5,L*.08);ctx.fill();ctx.stroke();ctx.fillStyle='#bfe0f5';rr(ctx,x0+len*.56,top+h*.02,len*.22,h*.24,3);ctx.fill();
   ctx.fillStyle='#8a929c';ctx.beginPath();ctx.moveTo(len/2-len*.18,-L*.12);ctx.lineTo(len/2+len*.02,-L*.16);ctx.lineTo(len/2+len*.06,top+h*.2);ctx.lineTo(len/2-len*.1,top+h*.45);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.fillStyle='#fffbe6';ctx.beginPath();ctx.ellipse(len/2+len*.02,-L*.18,len*.12,h*.2,0,Math.PI,0);ctx.fill();ctx.fillStyle='#ffd84d';ctx.beginPath();ctx.arc(x0+len*.67,top-h*.1,h*.07,0,6.283);ctx.fill()}
  // wheels
  [x0+len*.2,len/2-len*.2].forEach(wx=>{ctx.fillStyle='#2a2a30';ctx.beginPath();ctx.arc(wx,-L*.14,L*.17,0,6.283);ctx.fill();ctx.fillStyle='#9aa0aa';ctx.beginPath();ctx.arc(wx,-L*.14,L*.07,0,6.283);ctx.fill();ctx.strokeStyle='#5a606a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(wx+Math.cos(t*dir*0+x/L)*L*.07,-L*.14+Math.sin(x/L)*L*.07);ctx.lineTo(wx-Math.cos(x/L)*L*.07,-L*.14-Math.sin(x/L)*L*.07);ctx.stroke()});
  // headlight beam
  ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.arc(len/2-L*.03,-L*.35,L*.06,0,6.283);ctx.fill();ctx.fillStyle='#e0474f';ctx.fillRect(x0,-L*.42,L*.05,L*.1);
  ctx.restore()}
function vehicle(ctx,v,x,y,L,dir,t){const len=v.len*L;inked(ctx,x,y,[-len*.6-L*.2,-L*1.6,len*1.2+L*.4,L*1.65],c=>vehicleRaw(c,v,0,0,L,dir,t),Math.max(1,L*.025));ctx.save();ctx.translate(x,y);ctx.scale(dir,1);  const hl=ctx.createRadialGradient(len/2,-L*.35,0,len/2,-L*.35,L*.9);hl.addColorStop(0,'rgba(255,240,180,.75)');hl.addColorStop(1,'rgba(255,240,180,0)');ctx.fillStyle=hl;ctx.beginPath();ctx.moveTo(len/2,-L*.35);ctx.lineTo(len/2+L*.9,-L*.6);ctx.lineTo(len/2+L*.9,-L*.05);ctx.closePath();ctx.fill();ctx.restore()}

/* the snowy street, painted once per screen size: watercolour washes, slushy tyre tracks, snowbanks with ink edges */
let STREET=null;
function streetTex(g){const key=g.w+'x'+g.h;if(STREET&&STREET.key===key)return STREET.c;const d=Math.min(2,devicePixelRatio||1);const c=document.createElement('canvas');c.width=g.w*d;c.height=g.h*d;const x=c.getContext('2d');x.scale(d,d);const w=g.w;let seed=11;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const blot=(cx,cy,r,col,a)=>{const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.beginPath();x.ellipse(cx,cy,r,r*.55,0,0,6.283);x.fill()};
 const wob=(y0,amp,step)=>{x.beginPath();x.moveTo(-5,y0);for(let xx=0;xx<=w+step;xx+=step)x.lineTo(xx,y0+(rn()-.5)*amp);};
 g.ys.forEach((r,i)=>{const walk=i===0||i===3||i===6;
  if(walk){x.fillStyle='#f3f5f9';x.fillRect(0,r.y0,w,r.L+1);for(let k=0;k<w/r.L*3;k++)blot(rn()*w,r.y0+rn()*r.L,r.L*(.4+rn()*.8),'170,190,220',.18);
   for(let k=0;k<w/r.L*2;k++){const fx=rn()*w,fy=r.y0+r.L*(.3+rn()*.5);x.fillStyle='rgba(140,160,195,.28)';x.beginPath();x.ellipse(fx,fy,r.L*.05,r.L*.03,0,0,6.283);x.ellipse(fx+r.L*.12,fy+r.L*.06,r.L*.05,r.L*.03,0,0,6.283);x.fill()}}
  else{x.fillStyle='#8d97a8';x.fillRect(0,r.y0,w,r.L+1);for(let k=0;k<w/r.L*4;k++)blot(rn()*w,r.y0+rn()*r.L,r.L*(.3+rn()*.9),rn()<.5?'100,110,130':'175,185,200',.22);
   [.32,.7].forEach(ty=>{for(let k=0;k<w/r.L*3;k++)blot(rn()*w,r.y0+r.L*ty+(rn()-.5)*r.L*.08,r.L*(.25+rn()*.3),'70,78,96',.16)});
   x.strokeStyle='rgba(255,252,240,.55)';x.lineWidth=Math.max(2,r.L*.05);x.lineCap='round';if(i===2||i===5){for(let xx=rn()*r.L;xx<w;xx+=r.L*2){x.beginPath();x.moveTo(xx,r.y0+(rn()-.5)*2);x.lineTo(xx+r.L*(.9+rn()*.2),r.y0+(rn()-.5)*2);x.stroke()}}}});
 // crosswalk stripes, a bit worn
 const cx0=w/2-g.colW*.6;[1,2,4,5].forEach(i=>{const r=g.ys[i];for(let k=0;k<4;k++){x.fillStyle=`rgba(250,248,240,${.55+rn()*.2})`;x.beginPath();const xx=cx0+k*g.colW*.32,ww=g.colW*.18;x.moveTo(xx+rn()*3,r.y0+r.L*.08);x.lineTo(xx+ww+rn()*3,r.y0+r.L*.08);x.lineTo(xx+ww+rn()*3,r.y1-r.L*.08);x.lineTo(xx+rn()*3,r.y1-r.L*.08);x.fill()}});
 // snowbanks on each kerb, with blue shadows and an inked top edge
 [[1,'top'],[2,'bot'],[4,'top'],[5,'bot']].forEach(([i,side])=>{const r=g.ys[i];const y=side==='bot'?r.y0:r.y1;const up=side==='bot'?1:-1;
  x.fillStyle='#fbfcfe';wob(y-up*r.L*.02,r.L*.1,r.L*.35);x.lineTo(w+5,y+up*r.L*.16);x.lineTo(-5,y+up*r.L*.16);x.closePath();x.fill();
  x.strokeStyle='rgba(43,29,18,.75)';x.lineWidth=Math.max(1.2,r.L*.02);wob(y-up*r.L*.02,r.L*.1,r.L*.35);x.stroke();
  for(let k=0;k<w/r.L*2;k++)blot(rn()*w,y,r.L*.3,'150,175,215',.25)});
 // paper grain
 for(let k=0;k<w*g.h/900;k++){x.fillStyle=`rgba(${rn()<.5?'60,50,40':'255,255,250'},${.04+rn()*.05})`;x.fillRect(rn()*w,g.ys[6].y0+rn()*(g.h-g.ys[6].y0),1.5,1.5)}
 STREET={key,c};return c}
GAMES[9]={title:'Big City Crosswalk',type:'Dodge',icon:'candy',startLabel:'Let’s cross!',
 how:'Our little elf has never seen a big city before! Help him hop across the busy snowy street to the toy shop. Tap (or press OK / up) to hop forward one lane. Tap the left or right edge (or the arrows) to step sideways and grab candy canes. Bumped by a car? He just bounces back to the curb, a bit dizzy. Cross three times to win!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),snow=Snow(90);
  const SKY=Array.from({length:16},(_,i)=>({x:i/15,hh:.35+R()*.65,ww:.06+R()*.06,s:R()*1e3|0}));
  const ROWS=7,COLS=7,LANES={1:1,2:1,4:-1,5:-1};// row -> direction
  let T=0,row=0,col=3,hop=null,hit=null,cross=0,bumps=0,canes=0,traffic={},items=[],done=false,winT=0,party=null;
  const geo=()=>{const w=C.w,h=C.h,top=h*(h>w?.34:.36),bot=h*.98;const ys=[];let y=bot;const sc=i=>1-i*.06;const total=[...Array(ROWS)].reduce((a,_,i)=>a+sc(i),0);const L0=Math.min((bot-top)/total,w/6.2);
   for(let i=0;i<ROWS;i++){const L=L0*sc(i);ys.push({y0:y-L,y1:y,L,mid:y-L/2});y-=L}return{w,h,ys,top:y,colW:w/COLS}};
  const speed=(r)=>{const base=[0,1.6,2.3,0,2.0,1.4][r];return base*(1+cross*.28)};
  function fill(){traffic={};const g=geo();for(const r of [1,2,4,5]){traffic[r]=[];let x=-rnd(0,4);while(x<g.w/g.ys[r].L+6){const v={...pick(CARS)};v.x=x;traffic[r].push(v);x+=v.len+rnd(3.4,6.5)-cross*.5}}}
  function placeCanes(){items=[];const used=new Set();for(let i=0;i<4;i++){const r=pick([1,2,3,4,5]),c=pick([0,1,2,4,5,6]);const k=r+','+c;if(used.has(k))continue;used.add(k);items.push({r,c,ph:R()*6})}}
  fill();placeCanes();
  function act(dir){if(done||T<1.6||hit||hop)return;let nr=row,nc=col;if(dir==='up')nr=row+1;if(dir==='left')nc=Math.max(0,col-1);if(dir==='right')nc=Math.min(COLS-1,col+1);if(dir==='down')nr=Math.max(0,row-1);
   if(nr===row&&nc===col)return;hop={fr:row,fc:col,tr:nr,tc:nc,t:0};if(!(window.SFXB&&SFXB.play('11A',1,dir===`up`?1.05:.95)))sfx.note(dir==='up'?740:620,.12)}
  api.on(C.c,'pointerdown',e=>{const [x]=C.pos(e);const f=x/C.w;act(f<.2?'left':f>.8?'right':'up')});
  api.key((e,down)=>{const m={ArrowUp:'up',Enter:'up',' ':'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down'}[e.key];if(!m)return false;if(down&&!e.repeat)act(m);return true});
  /* the big city at night: skyline, then a row of lit shops along the far pavement with the toy shop in the middle */
  function win(x,y,ww,hh,lit){ctx.fillStyle=lit?'#ffd98a':'#2a3358';ctx.fillRect(x,y,ww,hh);if(lit){glow(ctx,x+ww/2,y+hh/2,ww*1.6,'255,200,110',.18)}}
  function city(g,t){const {w,h}=g,base=g.ys[6].y0+g.ys[6].L*.15,hy=base;nightSky(ctx,w,h,hy,t,{mx:.12,my:.18,mr:.035,low:'#4a4f8a'});
   // far towers
   for(const b of SKY){const bw=b.ww*w,bh=b.hh*hy*.75,x=b.x*w-bw/2;ctx.fillStyle='#232b55';ctx.fillRect(x,hy-bh,bw,bh);let sd=b.s;for(let yy=hy-bh+bw*.15;yy<hy-bw*.2;yy+=bw*.22)for(let xx=x+bw*.15;xx<x+bw-bw*.15;xx+=bw*.24){sd=(sd*9301+49297)%233280;if(sd%5<2){ctx.fillStyle='rgba(255,215,140,.7)';ctx.fillRect(xx,yy,bw*.1,bw*.1)}}}
   // shop row
   const SH=[{c:'#8a3a2c',n:'BAKERY'},{c:'#3c5a7a',n:'BOOKS'},{c:'#a8232f',n:'TOY SHOP',toy:1},{c:'#3f6a4a',n:'CAFÉ'},{c:'#6a4a8a',n:'SWEETS'}];
   const sw=Math.min(Math.max(w/4.2,g.ys[6].L*3.2),hy*.95),half=Math.ceil((w/sw-1)/2)+1,x0=w/2-sw*(half+.5),top=hy-Math.min(hy*.62,sw*.95);
   const LIST=[];for(let i=-half;i<=half;i++)LIST.push(i===0?SH[2]:SH[((i%4)+4+(i>0?3:0))%5===2?0:((i%4)+4+(i>0?3:0))%5]);
   LIST.forEach((sh,i)=>{const x=x0+i*sw,toy=sh.toy,tp=toy?top-sw*.12:top+((i*37)%3)*sw*.05;
    const fg=ctx.createLinearGradient(0,tp,0,hy);fg.addColorStop(0,sh.c);fg.addColorStop(1,'#2a1a20');ctx.fillStyle=fg;ctx.fillRect(x,tp,sw,hy-tp);
    ctx.fillStyle='#eef4ff';ctx.fillRect(x-2,tp-sw*.04,sw+4,sw*.05);
    for(let k=0;k<3;k++)win(x+sw*(.12+k*.28),tp+sw*.1,sw*.18,sw*.16,(i+k)%3!==0);
    // shop window and door
    const wy=hy-sw*.46;glow(ctx,x+sw*.4,wy+sw*.2,sw*.55,'255,200,110',toy?.4:.22);ctx.fillStyle=toy?'#ffe0a0':'#f5cf86';ctx.fillRect(x+sw*.08,wy,sw*.56,sw*.38);
    ctx.fillStyle='rgba(120,60,30,.55)';ctx.fillRect(x+sw*.36,wy,sw*.02,sw*.38);ctx.fillStyle='#3a2416';ctx.fillRect(x+sw*.7,wy-sw*.04,sw*.2,sw*.46);ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(x+sw*.86,wy+sw*.22,sw*.012,0,6.283);ctx.fill();
    if(toy){// a few toys in the window
     ctx.fillStyle='#c62f3a';ctx.fillRect(x+sw*.14,wy+sw*.22,sw*.1,sw*.12);ctx.fillStyle='#f2c14e';ctx.fillRect(x+sw*.18,wy+sw*.22,sw*.02,sw*.12);ctx.fillStyle='#3e7fd0';ctx.beginPath();ctx.arc(x+sw*.31,wy+sw*.28,sw*.05,0,6.283);ctx.fill();ctx.fillStyle='#8a5a32';ctx.beginPath();ctx.arc(x+sw*.5,wy+sw*.26,sw*.05,0,6.283);ctx.arc(x+sw*.47,wy+sw*.2,sw*.02,0,6.283);ctx.arc(x+sw*.53,wy+sw*.2,sw*.02,0,6.283);ctx.fill()}
    // striped awning
    const ay=wy-sw*.1;for(let k=0;k<8;k++){ctx.fillStyle=k%2?'#fff6e8':(toy?'#c62f3a':sh.c);ctx.beginPath();ctx.moveTo(x+sw*.04+k*sw*.08,ay);ctx.lineTo(x+sw*.12+k*sw*.08,ay);ctx.lineTo(x+sw*.12+k*sw*.08,ay+sw*.08);ctx.arc(x+sw*.08+k*sw*.08,ay+sw*.08,sw*.04,0,Math.PI);ctx.closePath();ctx.fill()}
    // sign board
    const sy=ay-sw*.11;ctx.fillStyle=toy?'#2a1a10':'rgba(30,20,15,.85)';rr(ctx,x+sw*.12,sy,sw*.76,sw*.09,sw*.02);ctx.fill();
    if(toy)glow(ctx,x+sw*.5,sy+sw*.045,sw*.5,'255,220,140',.35+.1*Math.sin(t*3));
    text(ctx,sh.n,x+sw*.5,sy+sw*.047,clamp(sw*(toy?.075:.06),9,40),toy?'#ffe27a':'#fff3c4',toy?'#7e1720':undefined);
    if(toy){bulbs(ctx,x,tp,x+sw,tp,sw*.05,10,t,Math.max(1.5,sw*.012));ctx.fillStyle='#2f6b3a';ctx.beginPath();ctx.arc(x+sw*.8,wy+sw*.12,sw*.05,0,6.283);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(x+sw*.8,wy+sw*.17,sw*.015,0,6.283);ctx.fill()}
    // snow on the ledge
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x+sw*.36,wy+sw*.39,sw*.3,sw*.02,0,0,6.283);ctx.fill()});
   // street lamps
   for(let i=0;i<=LIST.length;i++){const x=x0+i*sw,lh=sw*.75;ctx.fillStyle='#1d2238';ctx.fillRect(x-sw*.012,hy-lh,sw*.024,lh);glow(ctx,x,hy-lh,sw*.35,'255,210,130',.45);ctx.fillStyle='#ffe6a8';ctx.beginPath();ctx.arc(x,hy-lh,sw*.035,0,6.283);ctx.fill()}}
  function elfBox(g){const L=g.ys[row].L;const cx=(col+.5)*g.colW;return[cx-L*.28,cx+L*.28]}
  api.loop(dt=>{const g=geo(),w=g.w,h=g.h;T+=dt;const u=Math.min(w,h)/100;
   // backdrop: the village shops across the street, then pavement and road
   city(g,T);
   ctx.drawImage(streetTex(g),0,0,w,h);
   // goal shop sign
   const go=T>1.6&&!done;
   // traffic
   const order=[6,5,4,3,2,1,0];
   for(const i of order){const r=g.ys[i];
    if(traffic[i]){const dir=LANES[i],sp=speed(i)*(go||done?1:.4);const span=w/r.L;
     traffic[i].forEach(v=>{v.x+=dir*sp*dt;const wrap=span+8;if(dir>0&&v.x-v.len/2>span+2)v.x-=wrap+v.len;if(dir<0&&v.x+v.len/2<-2)v.x+=wrap+v.len});
     // keep gaps
     const s=traffic[i].slice().sort((a,b)=>a.x-b.x);for(let k=1;k<s.length;k++){const a=s[k-1],b=s[k];const min=(a.len+b.len)/2+2.6;if(b.x-a.x<min){if(dir>0)a.x=b.x-min;else b.x=a.x+min}}
     traffic[i].forEach(v=>vehicle(ctx,v,v.x*r.L,r.y1-r.L*.08,r.L,dir,T))}
    // candy canes on this row
    items.forEach(it=>{if(it.r!==i)return;const x=(it.c+.5)*g.colW;cane(ctx,x,r.y1-r.L*.2,r.L*.55,Math.sin(T*3+it.ph)*.15);sparkle(ctx,x+r.L*.2,r.y0+r.L*.2,r.L*.08,T*5+it.ph)});
    // elf on this row (draw in row order so cars in nearer lanes cover him)
    const er=hop?(hop.t<.5?hop.fr:hop.tr):row;
    if(i===er||(hit&&i===0&&hit.t>.6)){let ex,ey,L=r.L,opt={face:-1,walk:false};
     if(hit){const k=Math.min(1,hit.t/.6);const a=g.ys[hit.r],b=g.ys[0];ex=lerp(hit.x==null?(col+.5)*g.colW:hit.x,(col+.5)*g.colW,ease(k))+Math.sin(k*9)*L*.2;ey=lerp(a.y1,b.y1,ease(k))-Math.sin(k*Math.PI)*L*1.6-L*.12;opt={face:1,rot:hit.t<.6?k*12:0,dizzy:hit.t>.6};}
     else if(hop){const k=hop.t;const a=g.ys[hop.fr],b=g.ys[hop.tr];ex=lerp((hop.fc+.5)*g.colW,(hop.tc+.5)*g.colW,k);ey=lerp(a.y1,b.y1,k)-Math.sin(k*Math.PI)*L*.5-L*.12;opt.squash=-Math.sin(k*Math.PI)*.6}
     else{ex=(col+.5)*g.colW;ey=r.y1-r.L*.12;opt.squash=Math.max(0,.4-(T%3)*.0)*0}
     shadow(ctx,ex,(hop?lerp(g.ys[hop.fr].y1,g.ys[hop.tr].y1,hop.t):r.y1)-L*.1,L*.25,L*.07);
     if(party)opt.arms=Math.abs(Math.sin(T*8)),opt.face=1;elf(ctx,ex,ey,L*1.15,T,opt)}}
   // hop / hit logic
   if(hop){hop.t+=dt/.22;if(hop.t>=1){row=hop.tr;col=hop.tc;hop=null;
     const k=items.findIndex(it=>it.r===row&&it.c===col);if(k>=0){items.splice(k,1);canes++;const r=g.ys[row];fx.add((col+.5)*g.colW,r.y0,'+1 candy cane','#ffe27a');sfx.good()}
     if(row===6){cross++;if(!(window.SFXB&&SFXB.play('11C')))sfx.win();party={t:0};if(cross>=3){done=true}}}}
   if(party){party.t+=dt;if(party.t<1.6){title(ctx,cross>=3?'Hooray!':`Crossing ${cross} of 3!`,w,h*.6,Math.min(1,party.t*3)*(party.t>1.2?1-(party.t-1.2)/.4:1))}
    else if(!done){party=null;row=0;col=3;fill();placeCanes()}}
   if(hit){hit.t+=dt;if(hit.t>1.6){hit=null}}
   else if(!party&&go&&!(hop&&hop.fr!==hop.tr&&hop.t>.3&&hop.t<.75)&&(LANES[row]||(hop&&LANES[hop.t<.5?hop.fr:hop.tr]))){const lr=hop?(hop.t<.5?hop.fr:hop.tr):row;const r=g.ys[lr];const [a,b]=elfBox(g);const ex=hop?lerp((hop.fc+.5)*g.colW,(hop.tc+.5)*g.colW,hop.t):(col+.5)*g.colW;
    for(const v of (traffic[lr]||[])){const vx=v.x*r.L,half=v.len*r.L/2*.8;if(ex+r.L*.16>vx-half&&ex-r.L*.16<vx+half){col=clamp(Math.round(ex/g.colW-.5),0,COLS-1);hit={r:lr,t:0,x:ex};hop=null;row=0;bumps++;if(!(window.SFXB&&SFXB.play('11B'))){sfx.bad();sfx.note(196,.3);}fx.add(ex,r.y0,'Bonk!','#bfe0ff');break}}}
   paperGrain(ctx,w,h,.1);readyGo(ctx,w,h,T);
   // side step hints
   if(!done&&T>1.6){ctx.globalAlpha=.55;text(ctx,'‹',w*.04,h*.62,clamp(u*8,24,60));text(ctx,'›',w*.96,h*.62,clamp(u*8,24,60));ctx.globalAlpha=1}
   snow.draw(ctx,w,h,dt,T,.7);
   api.score(`Crossing ${Math.min(3,cross+1)} of 3 · Candy ${canes}`);
   if(done){winT+=dt;if(winT>1.8&&winT-dt<=1.8){const st=bumps<=2?3:bumps<=5?2:1;api.end({stars:st,title:'Safe and sound!',text:`Our elf crossed the big city street three times${bumps?` (with ${bumps} dizzy bump${bumps>1?'s':''})`:' without a single bump'} and grabbed <b>${canes}</b> candy cane${canes===1?'':'s'}.`})}}
  })}};


/* ================= Door 10: Tiptoe Thief ================= */
SPARE_GAMES.sleighRide=SPARE_GAMES.sleighRide||GAMES[10];
function grandpa(ctx,x,y,s,t,st){// armchair + sleeping grandpa, base centre at (x,y), s = chair height px
 ctx.save();ctx.translate(x,y);const k=s/100;ctx.scale(k,k);
 shadow(ctx,0,0,62,8,.35);
 let g=ctx.createLinearGradient(-50,-100,50,0);g.addColorStop(0,'#9c3a3a');g.addColorStop(1,'#5e1c22');ctx.fillStyle=g;
 rr(ctx,-44,-104,88,80,26);ctx.fill();                                                   // back
 ctx.fillStyle='#7a2a2e';rr(ctx,-56,-58,24,52,10);ctx.fill();rr(ctx,32,-58,24,52,10);ctx.fill(); // arms
 ctx.fillStyle='#6b2228';rr(ctx,-40,-36,80,30,8);ctx.fill();ctx.fillStyle='#3d2213';ctx.fillRect(-48,-6,8,8);ctx.fillRect(40,-6,8,8);
 // grandpa: cardigan, blanket, head tilted back
 const br=Math.sin(t*1.7)*1.5*(st.mode==='sleep'?1:0);
 ctx.fillStyle='#4e6f93';rr(ctx,-24,-78+br*.3,48,46,14);ctx.fill();
 ctx.fillStyle='#d9b45a';rr(ctx,-30,-44,60,26,8);ctx.fill();ctx.strokeStyle='rgba(120,70,20,.4)';ctx.lineWidth=2;for(let i=-24;i<30;i+=10){ctx.beginPath();ctx.moveTo(i,-44);ctx.lineTo(i,-18);ctx.stroke()}
 const tilt=st.mode==='look'?0:st.mode==='stir'?.12+Math.sin(t*20)*.05:.32;ctx.save();ctx.translate(0,-80);ctx.rotate(-tilt);
 ctx.fillStyle='#f0c7a2';ctx.beginPath();ctx.arc(0,-14,15,0,6.283);ctx.fill();
 ctx.fillStyle='#b9b4ac';ctx.beginPath();ctx.ellipse(-14,-12,5,8,0,0,6.283);ctx.ellipse(14,-12,5,8,0,0,6.283);ctx.fill();ctx.fillStyle='#8a8580';ctx.beginPath();ctx.ellipse(-5,-6,6,2.6,.2,0,6.283);ctx.ellipse(5,-6,6,2.6,-.2,0,6.283);ctx.fill();ctx.strokeStyle='#7a5a2a';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(-6,-16,5,0,6.283);ctx.moveTo(11,-16);ctx.arc(6,-16,5,0,6.283);ctx.moveTo(-1,-16);ctx.lineTo(1,-16);ctx.stroke(); // grey tufts, moustache, glasses
 ctx.fillStyle='#e07a6a';ctx.beginPath();ctx.arc(0,-11,3,0,6.283);ctx.fill();
 if(st.mode==='look'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-6,-17,4,0,6.283);ctx.arc(6,-17,4,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';const lx=st.lx||0;ctx.beginPath();ctx.arc(-6+lx,-17,2,0,6.283);ctx.arc(6+lx,-17,2,0,6.283);ctx.fill();
  ctx.strokeStyle='#f4f1ea';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-10,-24);ctx.lineTo(-2,-23);ctx.moveTo(2,-23);ctx.lineTo(10,-24);ctx.stroke()}
 else{ctx.strokeStyle='#2a1d14';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(-6,-17,3,.2,Math.PI-.2);ctx.arc(6,-17,3,.2,Math.PI-.2);ctx.stroke()}
 ctx.fillStyle='#3e6fa8';ctx.beginPath();ctx.moveTo(-15,-22);ctx.quadraticCurveTo(-4,-44,30,-20);ctx.quadraticCurveTo(10,-28,15,-22);ctx.fill();ctx.strokeStyle='#cfe0f2';ctx.lineWidth=2.4;[[-8,-30],[2,-33],[12,-30],[21,-25]].forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(a-3,b+4);ctx.lineTo(a+3,b-2);ctx.stroke()});ctx.fillStyle='#cfe0f2';ctx.beginPath();ctx.arc(31,-19,4,0,6.283);ctx.fill();
 ctx.restore();
 // slippers
 ctx.fillStyle='#7b4a22';ctx.beginPath();ctx.ellipse(-12,-3,10,5,0,0,6.283);ctx.ellipse(12,-3,10,5,0,0,6.283);ctx.fill();
 ctx.restore()}
function mum(ctx,x,y,s,t,st){// sofa with someone asleep under a blanket, base centre (x,y), s = sofa height
 ctx.save();ctx.translate(x,y);const k=s/100;ctx.scale(k,k);shadow(ctx,0,0,118,9,.35);
 let g=ctx.createLinearGradient(0,-100,0,0);g.addColorStop(0,'#3f7a5a');g.addColorStop(1,'#1f4a34');ctx.fillStyle=g;rr(ctx,-110,-96,220,70,24);ctx.fill();
 ctx.fillStyle='#2c6146';rr(ctx,-122,-62,30,58,12);ctx.fill();rr(ctx,92,-62,30,58,12);ctx.fill();rr(ctx,-96,-40,192,34,10);ctx.fill();
 ctx.fillStyle='#3d2213';ctx.fillRect(-110,-6,8,8);ctx.fillRect(102,-6,8,8);
 ctx.fillStyle='#f3ead8';rr(ctx,-96,-62,40,24,10);ctx.fill();                                                      // pillow
 const br=st.mode==='sleep'?Math.sin(t*1.5)*2:0;
 g=ctx.createLinearGradient(0,-70,0,-36);g.addColorStop(0,'#c9564a');g.addColorStop(1,'#8e2c2a');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-62,-40);ctx.quadraticCurveTo(-50,-72-br,10,-66-br);ctx.quadraticCurveTo(70,-64,90,-40);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(255,230,200,.5)';ctx.lineWidth=2;for(let i=-40;i<80;i+=18){ctx.beginPath();ctx.moveTo(i,-62);ctx.lineTo(i+6,-40);ctx.stroke()}
 const up=st.mode==='look'?10:st.mode==='stir'?4+Math.sin(t*18)*2:0;ctx.save();ctx.translate(-74,-60-up);
 ctx.fillStyle='#6b3a1c';ctx.beginPath();ctx.arc(-4,-6,16,0,6.283);ctx.fill();ctx.fillStyle='#f0c7a2';ctx.beginPath();ctx.arc(2,-4,13,0,6.283);ctx.fill();ctx.fillStyle='#6b3a1c';ctx.beginPath();ctx.arc(-6,-16,9,0,6.283);ctx.fill();
 if(st.mode==='look'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-6,3.6,0,6.283);ctx.arc(9,-6,3.6,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.arc(1+(st.lx||0)*.6,-6,1.8,0,6.283);ctx.arc(10+(st.lx||0)*.6,-6,1.8,0,6.283);ctx.fill()}
 else{ctx.fillStyle='#7aa7d8';rr(ctx,-4,-10,18,7,3);ctx.fill()}                                                   // sleep mask
 ctx.restore();ctx.restore()}
function fireplace(ctx,x,y,s,t,filled){ctx.save();ctx.translate(x,y);const k=s/100;ctx.scale(k,k);
 let g=ctx.createLinearGradient(0,-120,0,0);g.addColorStop(0,'#9b8f84');g.addColorStop(1,'#6e645c');ctx.fillStyle=g;ctx.fillRect(-70,-110,140,110);
 ctx.strokeStyle='rgba(50,40,35,.35)';ctx.lineWidth=1.5;for(let yy=-104;yy<0;yy+=12)for(let xx=-70+((yy/12)%2?0:10);xx<70;xx+=20)ctx.strokeRect(xx,yy,20,12);
 ctx.fillStyle='#2a1810';rr(ctx,-42,-72,84,72,[36,36,0,0]);ctx.fill();
 const fl=ctx.createRadialGradient(0,-10,2,0,-14,48);fl.addColorStop(0,'rgba(255,220,120,.95)');fl.addColorStop(.4,'rgba(255,120,40,.7)');fl.addColorStop(1,'rgba(255,80,20,0)');ctx.fillStyle=fl;ctx.fillRect(-42,-72,84,72);
 for(let i=0;i<5;i++){const fx=-24+i*12,hh=18+Math.sin(t*8+i*1.7)*6;ctx.fillStyle=i%2?'#ffb03a':'#ff7a2a';ctx.beginPath();ctx.moveTo(fx-7,-6);ctx.quadraticCurveTo(fx,-6-hh*1.6,fx+7,-6);ctx.fill()}
 ctx.fillStyle='#4a2a14';ctx.fillRect(-30,-8,60,6);
 ctx.fillStyle='#5b3418';rr(ctx,-82,-122,164,14,4);ctx.fill();ctx.fillStyle='#3d2213';ctx.fillRect(-82,-110,164,3);
 ctx.fillStyle='#2f8a46';for(let i=-76;i<78;i+=10){ctx.beginPath();ctx.arc(i,-122,6,0,6.283);ctx.fill()}ctx.fillStyle='#c62f3a';for(let i=-70;i<78;i+=24){ctx.beginPath();ctx.arc(i,-120,2.5,0,6.283);ctx.fill()}
 const cols=['#c62f3a','#2f8a46','#3e7fd0','#e8a21a'];cols.forEach((c,i)=>{const sx=-60+i*40,f=filled>i?1:0;ctx.save();ctx.translate(sx,-108);ctx.rotate(Math.sin(t*1.5+i)*.03);
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(9,0);ctx.lineTo(9+f*3,30+f*4);ctx.quadraticCurveTo(10+f*3,42+f*4,-2,40+f*4);ctx.lineTo(-16-f*2,40+f*4);ctx.quadraticCurveTo(-22-f*2,32+f*2,-12-f*2,28);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f6efe0';rr(ctx,-11,-3,22,9,3);ctx.fill();if(f){ctx.fillStyle='#f2c14e';ctx.fillRect(-6,-10,7,8);ctx.fillStyle='#e0474f';ctx.fillRect(2,-12,6,10);cane(ctx,-8,-2,14,-.3)}ctx.restore()});
 ctx.restore()}
function xmasTree(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);const k=s/100;ctx.scale(k,k);shadow(ctx,0,0,40,6,.35);
 ctx.fillStyle='#5b3418';ctx.fillRect(-5,-12,10,12);ctx.fillStyle='#8a2a2a';rr(ctx,-14,-14,28,12,3);ctx.fill();
 for(let i=0;i<4;i++){const y0=-100+i*20,y1=-46+i*14,hw=16+i*9;const g=ctx.createLinearGradient(-hw,0,hw,0);g.addColorStop(0,'#1f5a34');g.addColorStop(.45,'#2f7d48');g.addColorStop(1,'#163f26');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,y0);ctx.quadraticCurveTo(hw*.4,(y0+y1)/2,hw,y1);ctx.quadraticCurveTo(0,y1+6,-hw,y1);ctx.quadraticCurveTo(-hw*.4,(y0+y1)/2,0,y0);ctx.fill()}
 const L=[[-8,-70],[9,-62],[-14,-50],[16,-44],[-22,-36],[4,-40],[24,-28],[-6,-26],[-30,-22],[14,-22]];L.forEach(([lx,ly],i)=>{const on=.5+.5*Math.sin(t*3+i*1.3);const c=['255,90,90','255,220,110','120,190,255','140,255,160'][i%4];const gl=ctx.createRadialGradient(lx,ly,0,lx,ly,7);gl.addColorStop(0,`rgba(${c},${.8*on})`);gl.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=gl;ctx.fillRect(lx-7,ly-7,14,14);ctx.fillStyle=`rgb(${c})`;ctx.beginPath();ctx.arc(lx,ly,2,0,6.283);ctx.fill()});
 ctx.fillStyle='#ffd84d';star5(ctx,0,-102,8);ctx.fill();
 GKIT.present(ctx,-26,-7,18,14,['#e0474f','#a3202b'],'#f5d36a');GKIT.present(ctx,24,-6,16,12,['#4f86cf','#2a5296'],'#f5d36a');
 ctx.restore()}
function curtain(ctx,x,y,s,t){ctx.save();ctx.translate(x,y);const k=s/100;ctx.scale(k,k);
 const g=ctx.createLinearGradient(-30,0,30,0);g.addColorStop(0,'#5e1c22');g.addColorStop(.3,'#a83a3e');g.addColorStop(.6,'#7a2a2e');g.addColorStop(1,'#4a1418');ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(-26,-150);ctx.lineTo(26,-150);ctx.quadraticCurveTo(30,-60,36,0);ctx.lineTo(-34,0);ctx.quadraticCurveTo(-28,-60,-26,-150);ctx.fill();
 ctx.strokeStyle='rgba(30,0,0,.3)';ctx.lineWidth=3;[-14,0,14].forEach(xx=>{ctx.beginPath();ctx.moveTo(xx,-150);ctx.quadraticCurveTo(xx+Math.sin(t*.8+xx)*2,-70,xx*1.3,0);ctx.stroke()});
 ctx.fillStyle='#f2c14e';ctx.fillRect(-30,-156,60,6);ctx.restore()}

GAMES[10]={title:'Tiptoe Thief',type:'Sneak',icon:'stocking',startLabel:'Tiptoe in',
 how:'Shhh! An elf is sneaking through a sleeping house to fill the stockings by the fire. Hold your finger down (or hold OK) to tiptoe, and let go to freeze. Keep moving while everyone snores. When someone stirs or the dog lifts an ear, FREEZE and they’ll drift back to sleep. Keep walking and they’ll wake up! Caught moving? Back to the last hiding spot. Hide behind the tree and the curtain to stay safe.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();
  // world units are screen heights; the room is about 5.6 heights long
  const SPOTS=[{x:.35,n:'start'},{x:1.15,n:'tree'},{x:3.45,n:'curtain'}];const GOAL=5.02,CREAKS=[1.62,2.42,3.95,4.62];
  const SLEEP=[{k:'grandpa',x:1.95,mode:'sleep'},{k:'dog',x:2.85,mode:'sleep'},{k:'mum',x:4.3,mode:'sleep'}];
  let T=0,ex=.35,held=false,ctl={mode:'sleep',t:rnd(2.2,3.2),who:null},caught=0,back=null,done=false,fin=0,cam=0,lastSnore=0,check=.35,bubble=null,creakT=0,walkT=0,filled=0;
  api.on(C.c,'pointerdown',()=>held=true);api.on(window,'pointerup',()=>held=false);api.on(C.c,'pointercancel',()=>held=false);
  api.key((e,down)=>{if(['Enter',' ','ArrowUp','ArrowRight'].includes(e.key)){held=down;return true}});
  const hidden=()=>SPOTS.some(s=>s.n!=='start'&&Math.abs(ex-s.x)<.14);
  const nearest=()=>SLEEP.reduce((a,b)=>Math.abs(b.x-ex)<Math.abs(a.x-ex)?b:a);
  function stir(warn){ctl={mode:'stir',t:warn,who:nearest(),sus:0};ctl.who.mode='stir';if(!(window.SFXB&&SFXB.play('17B'))){sfx.note(330,.2);api.later(()=>sfx.note(294,.25),180)}}
  if(window.__test)window.__test.g10=()=>({mode:ctl.mode,hidden:hidden(),ex,done,back:!!back});
  api.loop(dt=>{const w=C.w,h0=C.h,h=Math.min(h0,w*1.2),u=Math.min(w,h)/100;T+=dt;const go=T>1.6&&!done&&!back;
   ctx.fillStyle='#1b2244';ctx.fillRect(0,0,w,h0);if(h0>h){ctx.fillStyle='rgba(255,255,255,.035)';for(let wx=Math.floor(cam*10)/10;wx<cam+w/h+.1;wx+=.1)ctx.fillRect((wx-cam)*h,0,h*.035,h0-h);ctx.fillStyle='#3a2416';ctx.fillRect(0,0,w,h*.05);ctx.fillStyle='#2a180e';ctx.fillRect(0,h*.05,w,h*.012);for(let i=0;i<3;i++){const x=((i*.37+.2)*w);ctx.strokeStyle='#2f6b3a';ctx.lineWidth=h*.01;ctx.beginPath();ctx.moveTo(x-w*.15,h*.06);ctx.quadraticCurveTo(x,h*.12,x+w*.15,h*.06);ctx.stroke()}}ctx.save();ctx.translate(0,h0-h);
   const moving=go&&held;
   // danger cycle
   ctl.t-=dt;
   if(ctl.mode==='sleep'){if(T>1.6&&T-lastSnore>(window.SFXB?3.9:1.3)){lastSnore=T;if(!(window.SFXB&&SFXB.play('17A',.7)))sfx.note(98,.5)}if(ctl.t<=0&&!done)stir(Math.max(.8,1.15-ex*.05))}
   else if(ctl.mode==='stir'){if(moving&&!hidden())ctl.sus+=dt;if(ctl.t<=0&&ctl.sus<.45){ctl.who.mode='sleep';ctl={mode:'sleep',t:rnd(1.6,3.2),who:null}}else if(ctl.sus>=.45||ctl.t<=0){ctl.mode='look';ctl.t=rnd(1.2,1.8);ctl.who.mode='look';ctl.grace=.25;if(!(window.SFXB&&SFXB.play('17C')))sfx.note(523,.15)}}
   else if(ctl.mode==='look'){ctl.who.lx=clamp((ex-ctl.who.x)*4,-2,2);if(moving&&!hidden())ctl.grace-=dt;if(moving&&!hidden()&&ctl.grace<=0&&!back){caught++;back={t:0,from:ex};bubble={x:ctl.who.x,s:pick(['Hmm? Who’s there?','Must be dreaming…','Was that a mouse?']),t:0};if(!(window.SFXB&&SFXB.play('17D')))sfx.bad();ctl.t=Math.min(ctl.t,.6)}
    if(ctl.t<=0){ctl.who.mode='sleep';ctl={mode:'sleep',t:rnd(1.6,3.2),who:null}}}
   if(moving){const before=ex;ex=Math.min(GOAL,ex+dt*.32);walkT+=dt;SPOTS.forEach(s=>{if(ex>=s.x)check=Math.max(check,s.x)});
    CREAKS.forEach(c=>{if(before<c&&ex>=c){creakT=.8;fx.add(0,0,'');if(ctl.mode==='sleep')stir(.55);if(!(window.SFXB&&SFXB.play('17E')))sfx.note(140,.3)}});
    if(ex>=GOAL&&!done){done=true;if(!(window.SFXB&&SFXB.play('17F')))sfx.good()}}
   if(back){back.t+=dt;ex=lerp(back.from,check,ease(Math.min(1,back.t/.9)));if(back.t>1.1)back=null}
   cam+=((ex-.42*w/h)-cam)*Math.min(1,dt*4);cam=clamp(cam,0,5.6-w/h);
   const X=wx=>(wx-cam)*h,FY=h*.84;
   // ---- the room ----
   let g=ctx.createLinearGradient(0,0,0,FY);g.addColorStop(0,'#1d2448');g.addColorStop(1,'#2e3560');ctx.fillStyle=g;ctx.fillRect(0,0,w,FY);
   ctx.fillStyle='rgba(255,255,255,.035)';for(let wx=Math.floor(cam*10)/10;wx<cam+w/h+.1;wx+=.1){const x=X(wx);ctx.fillRect(x,0,h*.035,FY*.75)}
   ctx.fillStyle='rgba(255,230,180,.06)';for(let wx=Math.floor(cam*5)/5;wx<cam+w/h+.2;wx+=.2)for(let yy=.08;yy<.62;yy+=.14){ctx.beginPath();ctx.arc(X(wx+((yy*10)%2?.1:0)),yy*h,h*.006,0,6.283);ctx.fill()}
   ctx.fillStyle='#3a2416';ctx.fillRect(0,FY*.78,w,FY*.22);ctx.fillStyle='#4a2e1b';for(let wx=Math.floor(cam*4)/4;wx<cam+w/h+.3;wx+=.25){rr(ctx,X(wx)+h*.02,FY*.8,h*.21,FY*.17,4);ctx.fill()}
   ctx.fillStyle='#5b3418';ctx.fillRect(0,FY*.775,w,h*.012);
   // garland along the rail, picture frames and a wall lamp
   for(let wx=Math.floor(cam*8)/8;wx<cam+w/h+.2;wx+=.125){const x=X(wx);ctx.strokeStyle='#2f6b3a';ctx.lineWidth=h*.012;ctx.beginPath();ctx.moveTo(x,FY*.765);ctx.quadraticCurveTo(x+h*.0625,FY*.8,x+h*.125,FY*.765);ctx.stroke();ctx.fillStyle=['#c62f3a','#f2c14e','#3e7fd0'][Math.round(wx*8)%3];ctx.beginPath();ctx.arc(x+h*.0625,FY*.79,h*.008,0,6.283);ctx.fill()}
   [[1.75,.2,.16,.2,'#7a9c6a'],[2.35,.26,.12,.14,'#c98d4c'],[4.0,.18,.2,.16,'#6a86b8'],[4.55,.3,.1,.12,'#b86a6a']].forEach(([wx,y,fw,fh,c])=>{const x=X(wx);if(x<-h*.3||x>w+h*.3)return;ctx.fillStyle='#8a5a2c';ctx.fillRect(x-fw*h/2-h*.01,y*h-h*.01,fw*h+h*.02,fh*h+h*.02);ctx.fillStyle=c;ctx.fillRect(x-fw*h/2,y*h,fw*h,fh*h);ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.moveTo(x-fw*h/2,y*h+fh*h);ctx.lineTo(x-fw*h*.1,y*h+fh*h*.45);ctx.lineTo(x+fw*h*.15,y*h+fh*h*.7);ctx.lineTo(x+fw*h/2,y*h+fh*h*.3);ctx.lineTo(x+fw*h/2,y*h+fh*h);ctx.fill()});
   {const x=X(2.75),y=h*.34;const gl=ctx.createRadialGradient(x,y,0,x,y,h*.25);gl.addColorStop(0,'rgba(255,210,140,.25)');gl.addColorStop(1,'rgba(255,210,140,0)');ctx.fillStyle=gl;ctx.fillRect(x-h*.25,y-h*.25,h*.5,h*.5);ctx.fillStyle='#c9a24a';ctx.fillRect(x-h*.005,y,h*.01,h*.06);ctx.fillStyle='#f3dfb0';ctx.beginPath();ctx.moveTo(x-h*.03,y);ctx.lineTo(x+h*.03,y);ctx.lineTo(x+h*.02,y-h*.04);ctx.lineTo(x-h*.02,y-h*.04);ctx.fill()}
   // windows with snow outside
   [.75,3.05].forEach(wx=>{const x=X(wx),ww=h*.36,wh=h*.4,y=h*.12;if(x<-ww||x>w+ww)return;const sk=ctx.createLinearGradient(0,y,0,y+wh);sk.addColorStop(0,'#0f1a3c');sk.addColorStop(1,'#3a4f86');ctx.fillStyle=sk;ctx.fillRect(x-ww/2,y,ww,wh);
    ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.arc(x+ww*.25,y+wh*.22,ww*.06,0,6.283);ctx.fill();ctx.fillStyle='#e8eef8';ctx.beginPath();ctx.ellipse(x,y+wh,ww*.6,wh*.18,0,Math.PI,0);ctx.fill();
    for(let i=0;i<14;i++){const sx=x-ww/2+((i*53+T*20)%ww),sy=y+((i*37+T*30*(1+i%3*.3))%wh);ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(sx,sy,1.6,0,6.283);ctx.fill()}
    ctx.strokeStyle='#5b3418';ctx.lineWidth=h*.014;ctx.strokeRect(x-ww/2,y,ww,wh);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+wh);ctx.moveTo(x-ww/2,y+wh/2);ctx.lineTo(x+ww/2,y+wh/2);ctx.stroke();
    const mb=ctx.createLinearGradient(x,y+wh,x+h*.3,FY+h*.1);mb.addColorStop(0,'rgba(190,210,255,.14)');mb.addColorStop(1,'rgba(190,210,255,0)');ctx.fillStyle=mb;ctx.beginPath();ctx.moveTo(x-ww/2,y+wh);ctx.lineTo(x+ww/2,y+wh);ctx.lineTo(x+ww/2+h*.35,h);ctx.lineTo(x-ww/2+h*.35,h);ctx.fill()});
   // floor planks + creaky boards
   g=ctx.createLinearGradient(0,FY,0,h);g.addColorStop(0,'#7a4c2a');g.addColorStop(1,'#4e2e17');ctx.fillStyle=g;ctx.fillRect(0,FY,w,h-FY);
   ctx.strokeStyle='rgba(40,20,8,.45)';ctx.lineWidth=1.5;for(let i=1;i<4;i++){const y=FY+(h-FY)*i/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
   for(let wx=Math.floor(cam*3)/3;wx<cam+w/h+.4;wx+=1/3){for(let i=0;i<4;i++){const x=X(wx+(i%2)*.16);ctx.beginPath();ctx.moveTo(x,FY+(h-FY)*i/4);ctx.lineTo(x,FY+(h-FY)*(i+1)/4);ctx.stroke()}}
   CREAKS.forEach(c=>{const x=X(c);ctx.fillStyle='rgba(30,14,4,.35)';ctx.fillRect(x-h*.05,FY+(h-FY)*.25,h*.1,(h-FY)*.25);ctx.strokeStyle='rgba(255,220,160,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-h*.03,FY+(h-FY)*.32);ctx.lineTo(x+h*.02,FY+(h-FY)*.36);ctx.moveTo(x-h*.01,FY+(h-FY)*.42);ctx.lineTo(x+h*.035,FY+(h-FY)*.4);ctx.stroke()});
   // rug
   ctx.fillStyle='rgba(160,50,50,.55)';ctx.beginPath();ctx.ellipse(X(2.4),FY+(h-FY)*.55,h*.55,(h-FY)*.3,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(240,200,120,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X(2.4),FY+(h-FY)*.55,h*.48,(h-FY)*.24,0,0,6.283);ctx.stroke();
   // warm light pools from the tree and the fire
   [[1.15,'255,190,110',.5],[GOAL+.18,'255,140,60',.7]].forEach(([wx,c,r])=>{const x=X(wx);const gl=ctx.createRadialGradient(x,FY-h*.15,0,x,FY-h*.15,h*r);gl.addColorStop(0,`rgba(${c},.28)`);gl.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=gl;ctx.fillRect(x-h*r,FY-h*.15-h*r,h*r*2,h*r*2)});
   // furniture + sleepers (behind the elf)
   const S=SLEEP;
   {const s2=h*.5;inked(ctx,X(GOAL+.2),FY+h*.02,[-s2*.9,-s2*1.3,s2*1.8,s2*1.35],c=>fireplace(c,0,0,s2,T,filled),Math.max(1,h*.003))}
   {const s2=h*.42;inked(ctx,X(S[0].x),FY+h*.04,[-s2*.7,-s2*1.5,s2*1.4,s2*1.6],c=>grandpa(c,0,0,s2,T,S[0]),Math.max(1,h*.003))}
   {const d=S[1],x=X(d.x);ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.ellipse(x,FY+h*.04,h*.2,h*.05,0,0,6.283);ctx.fill();ctx.fillStyle='#b9876a';ctx.beginPath();ctx.ellipse(x,FY+h*.02,h*.17,h*.035,0,0,6.283);ctx.fill();
    DOGK.lie(ctx,x+h*.01,FY+h*.05,h*.3,T,{dir:-1,ear:d.mode==='sleep'?0:d.mode==='stir'?.7+Math.sin(T*20)*.15:1,head:d.mode==='look'?1:d.mode==='stir'?.3:0,awake:d.mode==='look'})}
   {const s2=h*.36;inked(ctx,X(S[2].x),FY+h*.04,[-s2*1.3,-s2*1.2,s2*2.6,s2*1.3],c=>mum(c,0,0,s2,T,S[2]),Math.max(1,h*.003))}
   // the elf
   const hop=moving?Math.abs(Math.sin(walkT*9))*h*.012:0;const eX=X(ex);
   shadow(ctx,eX,FY+h*.07,h*.05,h*.012);
   elf(ctx,eX,FY+h*.07-hop,h*.24,T,{walk:moving,arms:moving?.6:back?1:.15,face:1,dizzy:!!back,rot:back?Math.sin(back.t*20)*.1:0});
   // hiding spots in front of the elf
   {const s2=h*.6;inked(ctx,X(SPOTS[1].x),FY+h*.08,[-s2*.5,-s2*1.15,s2,s2*1.2],c=>xmasTree(c,0,0,s2,T),Math.max(1,h*.003))}{const s2=h*.62;inked(ctx,X(SPOTS[2].x),FY+h*.08,[-s2*.42,-s2*1.6,s2*.84,s2*1.65],c=>curtain(c,0,0,s2,T),Math.max(1,h*.003))}
   // Zzz, warnings and bubbles
   S.forEach(s=>{const x=X(s.x),y=FY-h*(s.k==='dog'?.16:.4);if(x<-h||x>w+h)return;
    if(s.mode==='sleep'){for(let i=0;i<3;i++){const k=((T*.5+i/3)%1);ctx.globalAlpha=Math.sin(k*Math.PI);text(ctx,'z',x+h*.03+k*h*.08,y-k*h*.12,h*(.03+k*.03),'#cfe0ff','#24305a');ctx.globalAlpha=1}}
    if(s.mode==='stir'){const p=.5+.5*Math.sin(T*16);text(ctx,'?',x+h*.06,y-h*.06,h*(.07+p*.015),'#ffd34d','#5a3a10')}
    if(s.mode==='look'){ctx.fillStyle='rgba(255,250,220,.95)';ctx.beginPath();ctx.ellipse(x,y-h*.08,h*.06,h*.035,0,0,6.283);ctx.fill();ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.arc(x+(s.lx||0)*h*.008,y-h*.08,h*.018,0,6.283);ctx.fill()}});
   if(creakT>0){creakT-=dt;text(ctx,'Creeeak!',eX,FY-h*.3,h*.05,'#ffe0a0','#5a3a10')}
   if(bubble){bubble.t+=dt;const x=X(bubble.x);ctx.globalAlpha=Math.min(1,(2.2-bubble.t)*2);text(ctx,bubble.s,clamp(x,w*.25,w*.75),h*.14,clamp(h*.045,16,34));ctx.globalAlpha=1;if(bubble.t>2.2)bubble=null}
   // big signal at the top for the whole family
   if(go){const m=ctl.mode;const lab=hidden()?'Hidden! Safe to move':m==='sleep'?(held?'Tiptoe… tiptoe…':'Hold to tiptoe'):m==='stir'?'Someone’s stirring… freeze!':'FREEZE!';
    const col=hidden()?'#bff0c6':m==='sleep'?'#fff3c4':m==='stir'?'#ffd34d':'#ff8a8a';if(!bubble)text(ctx,lab,w/2,h*.07-(h0-h)*.6,clamp(h*(m==='look'?.07:.05),18,m==='look'?56:38),col);
    if(m!=='sleep'&&!hidden()){ctx.strokeStyle=m==='look'?'rgba(255,90,90,.6)':'rgba(255,210,80,.45)';ctx.lineWidth=u*1.6;ctx.strokeRect(u*.8,u*.8,w-u*1.6,h-u*1.6)}}
   // progress strip
   {const bw=w*.5,bx=w*.25,by=h*.965;ctx.fillStyle='rgba(20,14,8,.5)';rr(ctx,bx,by-u*.7,bw,u*1.4,u);ctx.fill();ctx.fillStyle='#f2c14e';rr(ctx,bx,by-u*.7,bw*clamp(ex/GOAL,0,1),u*1.4,u);ctx.fill();
    [...SPOTS.slice(1).map(s=>s.x),GOAL].forEach(sx=>{ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(bx+bw*sx/GOAL,by,u*1.1,0,6.283);ctx.fill()})}
   paperGrain(ctx,w,h,.12);
   // vignette
   const vg=ctx.createRadialGradient(w/2,h*.55,h*.3,w/2,h*.55,Math.max(w,h)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(5,8,20,.55)');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);ctx.restore();api.score(caught?`Spotted ${caught} time${caught>1?'s':''}`:'Not spotted yet');
   if(done){fin+=dt;const nf=Math.min(4,Math.floor(fin/.45));if(nf>filled){filled=nf;sfx.pop()}if(fin>2){ctx.globalAlpha=Math.min(1,(fin-2)*2);text(ctx,'Stockings filled!',w/2,h*.45,Math.min(h*.1,w*.085),'#fff3c4');ctx.globalAlpha=1}
    if(fin>3.6&&fin-dt<=3.6)api.end({stars:caught===0?3:caught<=2?2:1,title:caught===0?'Silent as snow!':'Sneaky elf!',text:`Every stocking is full and nobody woke up${caught?`, although someone nearly spotted you <b>${caught}</b> time${caught>1?'s':''}`:''}. Shhh!`})}});
 }};

/* ================= Door 11: Jingle Jam (2 players) ================= */
SPARE_GAMES.slidePuzzle=SPARE_GAMES.slidePuzzle||GAMES[11];
const NOTE={C4:262,G4:392,A4:440,B4:494,C5:523,D5:587,E5:659,F5:698,G5:784};
// "Jingle Bells" chorus (public domain, 1857): [note, beats]
const JB=[['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2],
 ['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],['G5',1],['G5',1],['F5',1],['D5',1],['C5',4]];
const ROOTS=['C4','C4','C4','C4','F4','C4','G4','G4','C4','C4','C4','C4','F4','C4','G4','C4'];NOTE.F4=349;
function bellIcon(ctx,x,y,r,lit){ctx.save();ctx.translate(x,y);const g=ctx.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,lit?'#ffd34d':'#f2c14e');g.addColorStop(1,'#a8741a');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();
 ctx.fillStyle='#5a3a10';ctx.beginPath();ctx.arc(0,r*.25,r*.16,0,6.283);ctx.fill();ctx.fillRect(-r*.06,r*.25,r*.12,r*.5);ctx.strokeStyle='rgba(90,58,16,.6)';ctx.lineWidth=r*.08;ctx.beginPath();ctx.moveTo(-r*.8,0);ctx.lineTo(r*.8,0);ctx.stroke();
 ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(0,-r*.9);ctx.quadraticCurveTo(-r*.6,-r*1.4,-r*.4,-r*.85);ctx.fill();ctx.beginPath();ctx.moveTo(0,-r*.9);ctx.quadraticCurveTo(r*.6,-r*1.4,r*.4,-r*.85);ctx.fill();ctx.restore()}
function drumIcon(ctx,x,y,r,hit){ctx.save();ctx.translate(x,y);const h=r*.9;
 let g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,'#8e1c26');g.addColorStop(.5,'#e0474f');g.addColorStop(1,'#8e1c26');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r,r*.38,0,0,Math.PI);ctx.lineTo(-r,-h*.0);ctx.lineTo(-r,-h*.0);ctx.fill();ctx.fillRect(-r,-h*.5,r*2,h*.5);ctx.beginPath();ctx.ellipse(0,0,r,r*.38,0,0,Math.PI);ctx.fill();
 ctx.strokeStyle='#f2c14e';ctx.lineWidth=r*.06;for(let i=0;i<6;i++){const a=-r+i*r*.4;ctx.beginPath();ctx.moveTo(a,-h*.5);ctx.lineTo(a+r*.2,0+r*.3*Math.sin((i/5)*Math.PI));ctx.stroke()}
 ctx.fillStyle=hit?'#ffffff':'#f6efe0';ctx.beginPath();ctx.ellipse(0,-h*.5,r,r*.38,0,0,6.283);ctx.fill();ctx.strokeStyle='#c9a24a';ctx.lineWidth=r*.08;ctx.stroke();ctx.restore()}
GAMES[11]={title:'Jingle Jam',type:'Two players',icon:'bell',startLabel:'Start the band',againLabel:'Play it again',
 how:'Two players, one song! Player 1 rings the sleigh bells on the LEFT and Player 2 bangs the drum on the RIGHT. Tap your side of the screen (or press the left and right arrows) when your notes reach the line. Keep in time together and the whole elf band joins in!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),snow=Snow(110);let T=0;
  const BPM=126,SPB=60/BPM,LEAD=2.6;// seconds of countdown before the first beat
  // build the chart: bells follow the "jingle bells" words, the drum keeps the beat
  const notes=[];let b=0;const mel=[];JB.forEach(([n,d])=>{mel.push({b,n,d});b+=d});const TOTAL=b;
  mel.forEach(m=>{const bar=Math.floor(m.b/4);const jingle=[0,1,8,9].includes(bar);if(jingle||(m.b%2===1&&m.d<=1)||m.b%4===2&&!jingle&&m.d>=1&&bar%2)notes.push({lane:0,b:m.b})});
  for(let i=0;i<TOTAL;i++){const bar=Math.floor(i/4);if(i%2===0)notes.push({lane:1,b:i});else if(bar>=4&&bar%4===3&&i%4===3)notes.push({lane:1,b:i})}
  const uniq={};const chart=notes.filter(n=>{const k=n.lane+':'+n.b;if(uniq[k])return false;uniq[k]=1;return true}).map(n=>({...n,t:n.b*SPB,res:null})).sort((a,b)=>a.t-b.t);
  const P=[{n:'Player 1',inst:'Bells',col:'#f2c14e',score:0,combo:0,best:0,flash:0,hits:0},{n:'Player 2',inst:'Drum',col:'#e0474f',score:0,combo:0,best:0,flash:0,hits:0}];
  const per=[0,1].map(l=>chart.filter(n=>n.lane===l).length);
  let t0=null,ac=null,done=false,fin=0,band=0,bandOn=false,lastBeat=-1,started=false;
  const now=()=>ac?ac.currentTime:performance.now()/1000;
  function begin(){try{ac=typeof audio==='function'?audio():null}catch(e){ac=null}t0=now()+LEAD;started=true;
   if(typeof tone==='function'&&ac)mel.forEach(m=>tone(NOTE[m.n],LEAD+m.b*SPB,Math.min(.9,m.d*SPB*.9),.05,'triangle'))}
  const songT=()=>t0==null?-9:now()-t0;
  function hitSound(l){if(l===0){sfx.note(2093,.12);api.later(()=>sfx.note(2637,.1),25)}else{sfx.note(98,.18);sfx.note(147,.06)}}
  function press(l){if(done||!started)return;const st=songT();const p=P[l];p.flash=1;hitSound(l);
   let best=null,bd=1;chart.forEach(n=>{if(n.lane!==l||n.res)return;const d=Math.abs(n.t-st);if(d<bd){bd=d;best=n}});
   if(best&&bd<.2){best.res=bd<.09?'perfect':'good';p.score+=bd<.09?2:1;p.hits++;p.combo++;p.best=Math.max(p.best,p.combo);const v=view();fx.add(v.lx[l],v.hit-v.u*8,bd<.09?'Perfect!':'Good!',bd<.09?'#ffe27a':'#e6f2ff')}
   else{p.combo=0}}
  api.on(C.c,'pointerdown',e=>{const [x]=C.pos(e);press(x<C.w/2?0:1)});
  api.key((e,down)=>{const k=e.key.toLowerCase();const l=['arrowleft','a','z','q'].includes(k)?0:['arrowright','l','m','p','enter',' '].includes(k)?1:-1;if(l<0)return false;if(down&&!e.repeat)press(l);return true});
  function view(){const w=C.w,h=C.h,u=Math.min(w,h)/100;const lw=Math.min(w*.27,h*.3);const vy=h*.27,hit=h*.8;
   const sc=d=>1/(1+Math.max(-.25,d)*1.3),Y=d=>vy+(hit-vy)*sc(d),X=(l,d,off=0)=>w/2+((l?1:-1)*lw*.6+off*lw)*sc(d);
   return{w,h,u,lw,vy,hit,sc,Y,X,lx:[X(0,0),X(1,0)]}}
  begin();
  if(window.__test)window.__test.g11=()=>({st:songT(),next:chart.filter(n=>!n.res).slice(0,6).map(n=>[n.lane,n.t])});
  api.loop(dt=>{const v=view(),{w,h,u}=v;const st=songT();
   T+=dt;const hy=h*.42,beatK=st>0?(st/SPB)%1:0,bob=Math.pow(1-beatK,3);
   nightSky(ctx,w,h,hy,T,{mx:.86,my:.28});
   treeLine(ctx,w,hy+h*.01,h*.12,.35,7,.45);
   const gg=ctx.createLinearGradient(0,hy,0,h);gg.addColorStop(0,'#9db3d8');gg.addColorStop(.4,'#c9d8ef');gg.addColorStop(1,'#eef3fb');ctx.fillStyle=gg;ctx.fillRect(0,hy,w,h-hy);
   // the stage: a wooden bandstand in the clearing, lit by string lights
   const sx=w/2,sw=Math.min(w*.5,h*.62),sy=v.Y(3.2)+h*.005,sh=sw*.42;
   glow(ctx,sx,sy-sh*.5,sw*.95,'255,200,120',.25+band*.25);
   {const bw=ctx.createLinearGradient(0,sy-sh,0,sy);bw.addColorStop(0,'#2a1630');bw.addColorStop(1,'#5a2a3a');ctx.fillStyle=bw;ctx.fillRect(sx-sw*.5,sy-sh,sw,sh);ctx.save();ctx.beginPath();ctx.rect(sx-sw*.5,sy-sh,sw,sh);ctx.clip();glow(ctx,sx,sy,sw*.4,'255,210,140',.35);ctx.restore()}
   const cg=ctx.createLinearGradient(sx-sw/2,0,sx+sw/2,0);cg.addColorStop(0,'#7a1420');cg.addColorStop(.5,'#b52532');cg.addColorStop(1,'#7a1420');ctx.fillStyle=cg;
   for(const sd of [-1,1]){ctx.beginPath();ctx.moveTo(sx+sd*sw*.5,sy-sh);ctx.lineTo(sx+sd*sw*.5,sy);ctx.lineTo(sx+sd*sw*.36,sy);ctx.quadraticCurveTo(sx+sd*sw*.42,sy-sh*.5,sx+sd*sw*.2,sy-sh*.86);ctx.lineTo(sx,sy-sh);ctx.closePath();ctx.fill()}
   ctx.fillStyle='#8a5a34';ctx.beginPath();ctx.moveTo(sx-sw*.56,sy-sh*1.02);ctx.lineTo(sx,sy-sh*1.42);ctx.lineTo(sx+sw*.56,sy-sh*1.02);ctx.closePath();ctx.fill();ctx.fillStyle='#eef4ff';ctx.beginPath();ctx.moveTo(sx-sw*.6,sy-sh*1.0);ctx.lineTo(sx,sy-sh*1.46);ctx.lineTo(sx+sw*.6,sy-sh*1.0);ctx.lineTo(sx+sw*.5,sy-sh*1.06);ctx.lineTo(sx,sy-sh*1.36);ctx.lineTo(sx-sw*.5,sy-sh*1.06);ctx.closePath();ctx.fill();
   ctx.fillStyle='#6b4026';ctx.fillRect(sx-sw*.53,sy-sh*1.03,sw*.04,sh*1.03);ctx.fillRect(sx+sw*.49,sy-sh*1.03,sw*.04,sh*1.03);
   const pg=ctx.createLinearGradient(0,sy,0,sy+sh*.22);pg.addColorStop(0,'#9a6a40');pg.addColorStop(1,'#5a3620');ctx.fillStyle=pg;ctx.fillRect(sx-sw*.56,sy,sw*1.12,sh*.22);ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(sx-sw*.56,sy-1,sw*1.12,Math.max(2,sh*.04));
   bulbs(ctx,sx-sw*.53,sy-sh*1.0,sx+sw*.53,sy-sh*1.0,sh*.1,14,T,Math.max(1.5,sw*.008));
   // the elf band appears as the players keep in time together
   const both=Math.min(P[0].combo,P[1].combo);const want=both>=4?1:0;band+=(want-band)*Math.min(1,dt*2);if(want&&!bandOn){bandOn=true;fx.add(w/2,v.vy-h*.05,'The band joins in!','#ffe27a');sfx.good()}if(!want&&band<.1)bandOn=false;
   if(band>.02){ctx.save();ctx.globalAlpha=band*.35;ctx.fillStyle='#fff3c4';[-.3,.3].forEach(o=>{ctx.beginPath();ctx.moveTo(sx+o*sw-sw*.03,sy-sh);ctx.lineTo(sx+o*sw*.6-sw*.12,sy);ctx.lineTo(sx+o*sw*.6+sw*.12,sy);ctx.lineTo(sx+o*sw+sw*.03,sy-sh);ctx.fill()});ctx.restore()}
   [-.27,0,.27].forEach((o,i)=>{const es=sh*.62,up=0;ctx.save();ctx.beginPath();ctx.rect(sx-sw*.5,sy-sh,sw,sh);ctx.clip();elfRaw(ctx,sx+o*sw,sy+up,es*(1+bob*.04*band),st+i,{arms:bob*band,face:1});ctx.restore();if(band>.5&&beatK<.5)text(ctx,'♪',sx+o*sw+es*.3,sy-es*1.1-bob*es*.2,es*.3,'#fff3c4')});
   // big pines framing the clearing
   {const ph=Math.min(h,w*.9);pine(ctx,w*.05,h*.8,ph*.6,.8,1);pine(ctx,w*.95,h*.84,ph*.66,.8,2);pine(ctx,-w*.02,h*1.0,ph*.8,.9,3);pine(ctx,w*1.02,h*1.02,ph*.85,.9,4)}
   snow.draw(ctx,w,h,dt,T,.7);
   // backing band: a bass note and a chord on every beat when the band is playing
   const beat=Math.floor(st/SPB);if(beat!==lastBeat&&st>=0&&st<TOTAL*SPB){lastBeat=beat;if(bandOn&&typeof tone==='function'){const r=NOTE[ROOTS[Math.floor(beat/4)%16]];tone(r/2,0,SPB*.8,.07,'sine');if(beat%2)tone(r,0,SPB*.4,.03,'square')}}
   // two glowing lanes running from the stage to the players
   const D0=-.3,D1=3.1;
   [0,1].forEach(l=>{const c=l?'224,71,79':'242,193,78';const q=[[v.X(l,D1,-.5),v.Y(D1)],[v.X(l,D1,.5),v.Y(D1)],[v.X(l,D0,.5),v.Y(D0)],[v.X(l,D0,-.5),v.Y(D0)]];
    const g=ctx.createLinearGradient(0,v.Y(D1),0,v.Y(D0));g.addColorStop(0,'rgba(20,28,60,.15)');g.addColorStop(.3,'rgba(20,28,60,.6)');g.addColorStop(1,'rgba(14,20,48,.82)');ctx.fillStyle=g;ctx.beginPath();q.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    ctx.strokeStyle=`rgba(${c},.75)`;ctx.lineWidth=Math.max(1.5,u*.45);ctx.beginPath();ctx.moveTo(...q[0]);ctx.lineTo(...q[3]);ctx.moveTo(...q[1]);ctx.lineTo(...q[2]);ctx.stroke();
    for(let k=Math.floor(st/SPB);k<st/SPB+8;k++){const d=k*SPB-st;if(d<D0||d>D1)continue;const y=v.Y(d);ctx.fillStyle=`rgba(255,255,255,${k%4?.1:.25})`;ctx.fillRect(v.X(l,d,-.48),y,v.X(l,d,.48)-v.X(l,d,-.48),Math.max(1,2*v.sc(d)))}
    const x=v.lx[l],lw=v.lw;ctx.strokeStyle=`rgba(${c},${.6+.4*P[l].flash})`;ctx.lineWidth=u*.9;ctx.beginPath();ctx.moveTo(v.X(l,0,-.5),v.hit);ctx.lineTo(v.X(l,0,.5),v.hit);ctx.stroke();
    glow(ctx,x,v.hit,lw*.5,c,.25+.4*P[l].flash);
    const r=Math.min(lw*.3,h*.075);const sq=P[l].flash;if(l===0){bellIcon(ctx,x-r*.7,v.hit+r*1.0+sq*u,r*.7,sq>.3);bellIcon(ctx,x+r*.7,v.hit+r*1.0-sq*u,r*.7,sq>.3);bellIcon(ctx,x,v.hit+r*.6,r*.8,sq>.3)}else drumIcon(ctx,x,v.hit+r*1.3+sq*u*.6,r*1.2,sq>.3);
    P[l].flash=Math.max(0,P[l].flash-dt*5);
    text(ctx,w<560?P[l].inst:`${P[l].n} · ${P[l].inst}`,x,h*.965,clamp(lw*.1,12,24),`rgb(${c})`);
    if(P[l].combo>=3)text(ctx,`${P[l].combo} in a row!`,x,v.hit-h*.06,clamp(lw*.09,11,22),'#fff3c4')});
   // notes slide down the lanes toward the line
   for(let i=chart.length-1;i>=0;i--){const n=chart[i];if(n.res==='perfect'||n.res==='good')continue;const d=n.t-st;if(d>D1||d<D0)continue;
    if(!n.res&&d<-.2){n.res='miss';P[n.lane].combo=0}
    const s=v.sc(d),x=v.X(n.lane,d),y=v.Y(d),r=Math.min(v.lw*.2,h*.05)*s;ctx.globalAlpha=(n.res==='miss'?.35:1)*clamp((D1-d)/.5,0,1);
    shadow(ctx,x,y+r*.9,r*.9,r*.25,.3);if(n.lane===0)bellIcon(ctx,x,y,r,false);else drumIcon(ctx,x,y+r*.35,r*1.05,false);ctx.globalAlpha=1}
   vignette(ctx,w,h,.35);
   // countdown
   if(st<0){const k=Math.ceil(-st/SPB);if(-st<SPB*4)title(ctx,k>0&&k<=4?String(k):'',w,h*1.1,1);else text(ctx,'Get ready…',w/2,h*.58,clamp(u*6,20,50))}
   fx.draw(ctx,dt,u);
   api.score(`Bells ${P[0].score} · Drum ${P[1].score}`);
   if(st>TOTAL*SPB+.6&&!done){done=true}
   if(done){fin+=dt;title(ctx,'Ta-da!',w,h*.9,Math.min(1,fin*2));if(fin>1.6&&fin-dt<=1.6){const acc=(P[0].hits+P[1].hits)/(per[0]+per[1]);
    api.end({stars:acc>=.75?3:acc>=.45?2:1,title:acc>=.75?'What a band!':'Jingle all the way!',text:`Bells hit <b>${P[0].hits}</b> of ${per[0]} notes (best run ${P[0].best}). Drum hit <b>${P[1].hits}</b> of ${per[1]} (best run ${P[1].best}). Swap instruments and play again!`})}}
  })}};

/* ================= Door 12: Reindeer Round-Up (herding with the labradoodle) ================= */
SPARE_GAMES.elfSays=SPARE_GAMES.elfSays||GAMES[12];
function deer(ctx,x,y,s,t,o={}){// side view reindeer (real proportions: deep chest, pale neck ruff, jointed legs, big swept-back antlers), hooves at (x,y), s = height px, o.dir 1 faces right
 const TAU=6.283,ph=o.ph||0,gal=o.run?Math.sin(t*15+ph):o.walk?Math.sin(t*7+ph)*.55:0;ctx.save();ctx.translate(x,y);ctx.scale((o.dir||1)*s/66,s/66);
 shadow(ctx,0,0,24,4,.28);const bob=o.run?-Math.abs(gal)*2.4:o.walk?-Math.abs(gal)*.8:0;ctx.translate(0,bob);ctx.lineCap='round';ctx.lineJoin='round';
 const ink='#2b1a0e';
 // one leg: hip/shoulder -> joint -> hoof. hind legs bend back at the hock, front legs bend at the knee
 function leg(hx,hy,sw,hind,far){const L=hind?11.5:11,jx=hx+(hind?-3.2:.6)+sw*(hind?2.2:2.8),jy=hy+L-(Math.max(0,-sw)*1.6),fx=hx+sw*6.5+(hind?-.5:.8),fy=-1.2+Math.max(0,sw*(o.run?1:0))*-2.2;
  ctx.strokeStyle=far?'#3a2716':'#5a3d26';ctx.lineWidth=hind?5:4.2;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(jx,jy);ctx.stroke();
  ctx.strokeStyle=far?'#2e1f12':'#47301c';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(jx,jy);ctx.lineTo(fx,fy-1.6);ctx.stroke();
  ctx.fillStyle=far?'#e0d4bf':'#f2e9da';ctx.beginPath();ctx.ellipse(fx,fy-2.4,1.9,1.3,0,0,TAU);ctx.fill();// pale fetlock band
  ctx.fillStyle='#17100a';ctx.beginPath();ctx.moveTo(fx-2.4,fy);ctx.lineTo(fx+2.8,fy);ctx.lineTo(fx+1.8,fy-2);ctx.lineTo(fx-1.8,fy-2);ctx.closePath();ctx.fill()}
 // far-side legs
 leg(14.5,-24,-gal,false,true);leg(-14,-25,gal,true,true);
 // tail + pale rump patch
 ctx.fillStyle='#f3ecdf';ctx.beginPath();ctx.ellipse(-21.5,-30,3.6,4.6,.2,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(-23.5,-32.5,2,3,-.5+Math.sin(t*3+ph)*.2,0,TAU);ctx.fill();
 // body: sloping rump, withers hump, deep chest, tucked belly
 const B=new Path2D();B.moveTo(-21,-33);B.bezierCurveTo(-17,-37.5,-6,-36,2,-36.5);B.bezierCurveTo(8,-37,11,-40,15,-38.5);B.bezierCurveTo(21,-35,22.5,-27,19.5,-21.5);
 B.bezierCurveTo(17,-18.5,12,-18.5,9,-19.5);B.bezierCurveTo(3,-21.5,-6,-21,-11,-20);B.bezierCurveTo(-17,-19.5,-22.5,-23,-22.5,-27.5);B.closePath();
 const g=ctx.createLinearGradient(0,-40,0,-18);g.addColorStop(0,'#94714d');g.addColorStop(.55,'#7a5a3b');g.addColorStop(1,'#4f3622');ctx.fillStyle=g;ctx.fill(B);
 ctx.save();ctx.clip(B);ctx.fillStyle='rgba(255,240,215,.18)';ctx.beginPath();ctx.ellipse(-2,-34,18,3,0,0,TAU);ctx.fill();// soft top light
 ctx.fillStyle='#3d2a1a';ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(1,-19.5,14,3.2,0,0,TAU);ctx.fill();ctx.globalAlpha=1;// darker belly
 ctx.fillStyle='rgba(60,40,24,.35)';ctx.beginPath();ctx.ellipse(-14,-27,7,6.5,0,0,TAU);ctx.fill();ctx.restore();// haunch shading
 ctx.strokeStyle='rgba(43,26,14,.55)';ctx.lineWidth=.9;ctx.stroke(B);
 // near-side legs
 leg(13,-23,gal,false,false);leg(-15.5,-24.5,-gal,true,false);
 // neck + head group (tilts down to nibble, up when alert)
 const tilt=o.nibble?(.55+Math.sin(t*8)*.06):o.alert?-.12:Math.sin(t*1.3+ph)*.04;
 ctx.save();ctx.translate(15,-33);ctx.rotate(tilt);ctx.translate(-15,33);
 const N=new Path2D();N.moveTo(9,-37);N.bezierCurveTo(13,-43,18,-48,22.5,-50.5);N.lineTo(27.5,-46.5);N.bezierCurveTo(25,-40,23,-33,20.5,-25);N.bezierCurveTo(16,-27,12,-31,9,-37);N.closePath();
 const ng=ctx.createLinearGradient(10,-48,22,-28);ng.addColorStop(0,'#8b6a48');ng.addColorStop(1,'#a88c6c');ctx.fillStyle=ng;ctx.fill(N);
 // shaggy pale throat ruff (the long white neck hair real reindeer have)
 ctx.fillStyle='#efe6d4';ctx.beginPath();ctx.moveTo(26.5,-45);ctx.bezierCurveTo(25,-38,24.5,-32,22.5,-24.5);for(let i=0;i<6;i++){const k=i/5,px=22.5-k*4.5,py=-24.5-k*15;ctx.lineTo(px-1.8,py+1.6);ctx.lineTo(px-.6,py-1.2)}ctx.bezierCurveTo(20,-36,23,-42,26.5,-45);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(150,130,105,.6)';ctx.lineWidth=.6;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(24.6-i*.8,-41+i*3.4);ctx.lineTo(22.8-i*.8,-38.6+i*3.4);ctx.stroke()}
 // harness collar with a bell
 ctx.save();ctx.translate(15.5,-33.5);ctx.rotate(.95);ctx.fillStyle=o.col||'#c62f3a';ctx.beginPath();ctx.ellipse(0,0,7.6,2.1,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.7;ctx.stroke();
 ctx.fillStyle='#f6d36a';[-4.5,0,4.5].forEach(k=>{ctx.beginPath();ctx.arc(k,0,.75,0,TAU);ctx.fill()});ctx.restore();
 {const bx=21.6,by=-27.4+Math.sin(t*(o.run?16:5)+ph)*.4;const bg=ctx.createRadialGradient(bx-.7,by-.7,.2,bx,by,2.4);bg.addColorStop(0,'#fff3b0');bg.addColorStop(1,'#c58f1c');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(bx,by,2.2,0,TAU);ctx.fill();ctx.fillStyle='#5a3a0c';ctx.fillRect(bx-1.1,by+.6,2.2,.6)}
 // head: long face, soft muzzle
 const H=new Path2D();H.moveTo(22,-51.5);H.bezierCurveTo(24.5,-54,29,-53.5,31,-51.5);H.bezierCurveTo(33.5,-49.5,36.5,-47.5,37.8,-45.2);H.bezierCurveTo(38.6,-43.4,37.4,-41.7,35.2,-41.6);
 H.bezierCurveTo(32.5,-41.4,30,-42,28,-43);H.bezierCurveTo(25.5,-44,23,-46,22,-48.5);H.closePath();
 const hg=ctx.createLinearGradient(22,-53,36,-42);hg.addColorStop(0,'#7c5c3d');hg.addColorStop(1,'#9a7a58');ctx.fillStyle=hg;ctx.fill(H);ctx.strokeStyle='rgba(43,26,14,.5)';ctx.lineWidth=.8;ctx.stroke(H);
 ctx.fillStyle='#d9cbb2';ctx.beginPath();ctx.ellipse(35.4,-43,2.6,1.7,.35,0,TAU);ctx.fill();// pale muzzle
 ctx.fillStyle='#e9e0cf';ctx.beginPath();ctx.ellipse(29,-50.2,2.1,1.4,-.2,0,TAU);ctx.fill();// pale eye ring
 ctx.fillStyle=ink;ctx.beginPath();ctx.arc(29.3,-50.2,1.05,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(29.65,-50.6,.35,0,TAU);ctx.fill();
 ctx.fillStyle=o.red?'#e0303a':'#2a1a10';ctx.beginPath();ctx.ellipse(37.4,-44.6,o.red?2.3:1.4,o.red?2.1:1.1,0,0,TAU);ctx.fill();
 if(o.red){const gl=ctx.createRadialGradient(37.4,-44.6,0,37.4,-44.6,8);gl.addColorStop(0,'rgba(255,80,80,.55)');gl.addColorStop(1,'rgba(255,80,80,0)');ctx.fillStyle=gl;ctx.fillRect(29,-53,17,17)}
 ctx.strokeStyle='rgba(43,26,14,.6)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(34.5,-41.9);ctx.quadraticCurveTo(36,-41.4,37,-42);ctx.stroke();// mouth line
 // ear
 const ea=o.alert?-.5:Math.sin(t*2.2+ph)*.15;ctx.save();ctx.translate(24,-51);ctx.rotate(-.9+ea);ctx.fillStyle='#6e5034';ctx.beginPath();ctx.ellipse(-4,0,4.2,1.6,0,0,TAU);ctx.fill();ctx.fillStyle='#d8c4a6';ctx.beginPath();ctx.ellipse(-3.8,.2,2.6,.7,0,0,TAU);ctx.fill();ctx.restore();
 // antlers: long main beam sweeping back then up and forward, forward tines along it, a brow tine over the face
 function antler(ox,col,w){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(25+ox,-53);ctx.bezierCurveTo(21+ox,-60,16+ox,-66,17+ox,-74);ctx.bezierCurveTo(17.5+ox,-79,21+ox,-82,24.5+ox,-83);ctx.stroke();
  ctx.lineWidth=w*.72;ctx.beginPath();
  ctx.moveTo(19.5+ox,-63.5);ctx.quadraticCurveTo(23+ox,-66,26.5+ox,-70.5);// bez tine
  ctx.moveTo(17.2+ox,-71.5);ctx.quadraticCurveTo(21+ox,-73.5,23.5+ox,-78);// top tine
  ctx.moveTo(18.3+ox,-77.5);ctx.lineTo(15.5+ox,-82);// back point
  ctx.moveTo(24+ox,-55.5);ctx.quadraticCurveTo(28+ox,-58,31+ox,-57.2);// brow tine
  ctx.stroke();ctx.lineWidth=w*.55;ctx.beginPath();ctx.moveTo(29+ox,-57.5);ctx.lineTo(31.5+ox,-60);ctx.moveTo(30.6+ox,-57.3);ctx.lineTo(33+ox,-58.6);ctx.stroke()}
 antler(-2.6,'#6d5638',2.1);antler(0,'#a88a62',2.5);ctx.strokeStyle='rgba(255,245,225,.45)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(23.6,-56);ctx.bezierCurveTo(20.5,-61,16.6,-66,17.3,-73);ctx.stroke();
 ctx.restore();// neck group
 ctx.restore()}
GAMES[12]={title:'Reindeer Round-Up',type:'Herding',icon:'reindeer',startLabel:'Let the dog out',
 how:'Oh no, Santa’s reindeer have wandered off all over the North Pole! Our labradoodle is a brilliant herder. Drag your finger (or use the arrow keys) to steer her, and the reindeer will trot away from her. Gently push all eight into the pen by the sleigh. Go too fast and they’ll bolt! Get them in before midnight.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),snow=Snow(80);
  const N=8,TIME=100;const COLS=['#c62f3a','#2f8a46','#3e7fd0','#e8a21a','#a066c9','#e0607a','#3aa8a0','#c98d4c'];
  // field coordinates 0..1 in both axes (y = depth, 0 far .. 1 near)
  const PORT=C.h>C.w*1.1;const PEN=PORT?{x0:.48,x1:.9,y0:.3,y1:.56,g0:.37,g1:.5}:{x0:.66,x1:.86,y0:.32,y1:.72,g0:.44,g1:.62};
  const inPen=(d)=>d.x>PEN.x0&&d.x<PEN.x1&&d.y>PEN.y0&&d.y<PEN.y1;
  let T=0,time=TIME,done=false,fin=0,dog={x:.12,y:.6,vx:0,vy:0,dir:1},target=null,keys={},herd=[],penned=0;
  const TREES=PORT?[{x:.06,y:.05,k:1.1},{x:.94,y:.04,k:1}]:[{x:.03,y:.06,k:1.2},{x:.3,y:.02,k:1},{x:.96,y:.05,k:1.1},{x:.58,y:.03,k:.9}];
  for(let i=0;i<N;i++)herd.push({x:PORT?rnd(.08,.92):rnd(.1,.55),y:PORT?rnd(.66,.95):rnd(.15,.95),vx:0,vy:0,dir:R()<.5?1:-1,col:COLS[i],red:i===0,ph:R()*6,mood:'wander',mt:rnd(1,3),wx:rnd(-1,1),wy:rnd(-1,1),pen:false,emote:null});
  herd.forEach(d=>{if(Math.hypot(d.x-dog.x,d.y-dog.y)<.2)d.x+=.25});
  const P=e=>{const [x,y]=C.pos(e);const v=view();return{x:clamp((x-v.fx)/v.fw,0,1),y:clamp((y-v.fy)/v.fh,0,1)}};
  api.on(C.c,'pointerdown',e=>{target=P(e)});api.on(C.c,'pointermove',e=>{if(target||e.pointerType==='mouse')target=P(e)});api.on(window,'pointerup',e=>{if(e.pointerType!=='mouse')target=null});
  api.key((e,down)=>{if(!e.key.startsWith('Arrow'))return false;keys[e.key]=down;if(down)target=null;return true});
  function view(){const w=C.w,h=C.h;const fy=h*(PORT?.46:.5),fh=h*(PORT?.5:.46),fw=w*.96,fx0=w*.02;return{w,h,fx:fx0,fy,fw,fh,u:Math.min(w,h)/100}}
  const sp=(v,x,y)=>[v.fx+x*v.fw,v.fy+y*v.fh];const scl=(v,y)=>Math.min(v.fh,v.fw*.6)*(.13+y*.1);
  api.loop(dt=>{const v=view(),{w,h,u}=v;T+=dt;const go=T>1.6&&!done;if(go)time-=dt;
   // twilight over the North Pole: sky, far hills, forest, Santa's workshop
   const hz=v.fy-v.fh*.2;nightSky(ctx,w,h,hz,T,{mx:.15,my:.32,top:'#16204a',mid:'#3a4a8a',low:'#c99ab0'});
   ctx.fillStyle='#8c9cc8';ctx.beginPath();ctx.moveTo(0,hz);for(let i=0;i<=10;i++)ctx.lineTo(i/10*w,hz-h*(.05+.04*Math.sin(i*1.3+1)));ctx.lineTo(w,hz);ctx.fill();
   ctx.fillStyle='#c9d4ec';ctx.fillRect(0,hz,w,h-hz);treeLine(ctx,w,hz+2,h*.08,.4,5,.42);
   {const bx=w*(PORT?.3:.42),by=hz+h*.01,bs=Math.min(w,h)*.16;ctx.fillStyle='#7a2a22';ctx.fillRect(bx-bs*.6,by-bs*.5,bs*1.2,bs*.5);ctx.fillStyle='#eef4ff';ctx.beginPath();ctx.moveTo(bx-bs*.72,by-bs*.46);ctx.lineTo(bx,by-bs*.92);ctx.lineTo(bx+bs*.72,by-bs*.46);ctx.closePath();ctx.fill();
    [-.35,0,.35].forEach(o=>{glow(ctx,bx+o*bs,by-bs*.25,bs*.25,'255,200,110',.5);ctx.fillStyle='#ffd98a';ctx.fillRect(bx+o*bs-bs*.08,by-bs*.34,bs*.16,bs*.16)});ctx.fillStyle='#3a1a12';ctx.fillRect(bx+bs*.22,by-bs*.86,bs*.1,bs*.22)}
   // the snowy field
   const fg=ctx.createLinearGradient(0,v.fy-v.fh*.25,0,h);fg.addColorStop(0,'#c9d4ec');fg.addColorStop(.3,'#e6ecf8');fg.addColorStop(1,'#f6f9ff');ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(0,v.fy-v.fh*.12);for(let i=0;i<=12;i++){ctx.lineTo(i/12*w,v.fy-v.fh*(.14+.05*Math.sin(i*1.7)))}ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
   for(let i=0;i<26;i++){const x=((i*97)%100)/100*w,yk=((i*61)%100)/100,y=v.fy+yk*v.fh,r=u*(1.5+yk*3);ctx.fillStyle='rgba(150,170,210,.28)';ctx.beginPath();ctx.ellipse(x+r*.2,y+r*.12,r,r*.28,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(x,y,r*.9,r*.25,0,Math.PI,0);ctx.fill()}
   // dog movement
   if(go){let ax=0,ay=0;if(keys.ArrowLeft)ax-=1;if(keys.ArrowRight)ax+=1;if(keys.ArrowUp)ay-=1;if(keys.ArrowDown)ay+=1;
    let tvx=0,tvy=0;const vmax=.42;if(ax||ay){const m=Math.hypot(ax,ay);tvx=ax/m*vmax*.75;tvy=ay/m*vmax*.75}
    else if(target){const dx=target.x-dog.x,dy=target.y-dog.y,d=Math.hypot(dx,dy);if(d>.01){const s=Math.min(vmax,d*3);tvx=dx/d*s;tvy=dy/d*s}}
    dog.vx+=(tvx-dog.vx)*Math.min(1,dt*6);dog.vy+=(tvy-dog.vy)*Math.min(1,dt*6);dog.x=clamp(dog.x+dog.vx*dt,.02,.98);dog.y=clamp(dog.y+dog.vy*dt,.02,.98);if(Math.abs(dog.vx)>.02)dog.dir=Math.sign(dog.vx);
    // keep the dog out of the pen
    if(dog.x>PEN.x0-.02&&dog.x<PEN.x1+.02&&dog.y>PEN.y0-.02&&dog.y<PEN.y1+.02){const o=[[dog.x-(PEN.x0-.02),'l'],[(PEN.x1+.02)-dog.x,'r'],[dog.y-(PEN.y0-.02),'t'],[(PEN.y1+.02)-dog.y,'b']].sort((a,b)=>a[0]-b[0])[0][1];if(o==='l')dog.x=PEN.x0-.02;if(o==='r')dog.x=PEN.x1+.02;if(o==='t')dog.y=PEN.y0-.02;if(o==='b')dog.y=PEN.y1+.02}}
   const dsp=Math.hypot(dog.vx,dog.vy);
   // reindeer brains
   herd.forEach(d=>{if(d.pen){d.mt-=dt;if(d.mt<0){d.mt=rnd(1,3);d.wx=rnd(-1,1);d.wy=rnd(-1,1)}const tx=clamp(d.x+d.wx*.01,PEN.x0+.03,PEN.x1-.03),ty=clamp(d.y+d.wy*.01,PEN.y0+.04,PEN.y1-.03);d.vx=(tx-d.x)*2;d.vy=(ty-d.y)*2;d.x+=d.vx*dt;d.y+=d.vy*dt;if(Math.abs(d.vx)>.003)d.dir=Math.sign(d.vx);return}
    const dx=d.x-dog.x,dy=(d.y-dog.y)*1.3,dist=Math.hypot(dx,dy);const R1=.27;let fx2=0,fy2=0;
    if(go&&dist<R1){const k=(1-dist/R1);fx2=dx/dist*k*.5;fy2=dy/dist*k*.5;if(dsp>.3&&dist<R1*.55&&d.mood!=='bolt'){d.mood='bolt';d.mt=.9;const a=Math.atan2(dy,dx)+rnd(-1.2,1.2);d.bx=Math.cos(a)*.55;d.by=Math.sin(a)*.55;d.emote={s:'!',t:0};if(!(window.SFXB&&SFXB.every('22A',.5,1,.9+Math.random()*.2)))sfx.note(880,.08)}
     else if(d.mood!=='bolt')d.mood='flee'}
    else if(d.mood==='flee')d.mood='wander';
    d.mt-=dt;if(d.mood==='bolt'){fx2=d.bx;fy2=d.by;if(d.mt<0)d.mood='wander'}
    else if(d.mood==='wander'||d.mood==='nibble'){if(d.mt<0){d.mood=R()<.4?'nibble':'wander';d.mt=rnd(1.5,3.5);d.wx=rnd(-1,1);d.wy=rnd(-1,1);if(d.mood==='nibble'&&R()<.5)d.emote={s:pick(['♥','♪','…']),t:0}}if(d.mood==='wander'){fx2=d.wx*.03+(.45-d.x)*.04;fy2=d.wy*.03+(.55-d.y)*.04}}
    {const gx=PEN.x0+.06,gy=(PEN.g0+PEN.g1)/2,gd=Math.hypot(d.x-gx,d.y-gy);if(gd<.16&&d.mood!=='bolt'){fx2+=(gx-d.x)*1.4;fy2+=(gy-d.y)*1.4;if(!d.emote&&R()<dt)d.emote={s:'♥',t:0}}}
    d.vx+=(fx2-d.vx)*Math.min(1,dt*4);d.vy+=(fy2-d.vy)*Math.min(1,dt*4);
    let nx=d.x+d.vx*dt,ny=d.y+d.vy*dt;
    // fences: you can only get into the pen through the gate on its left side
    const wasOut=!inPen(d);const crossL=d.x<=PEN.x0&&nx>PEN.x0&&ny>PEN.y0&&ny<PEN.y1;if(crossL&&!(ny>PEN.g0&&ny<PEN.g1))nx=PEN.x0-.001;
    if(nx>PEN.x0&&nx<PEN.x1){if(d.y<=PEN.y0&&ny>PEN.y0)ny=PEN.y0-.001;if(d.y>=PEN.y1&&ny<PEN.y1)ny=PEN.y1+.001}if(d.x>=PEN.x1&&nx<PEN.x1&&ny>PEN.y0&&ny<PEN.y1)nx=PEN.x1+.001;
    d.x=clamp(nx,.03,.97);d.y=clamp(ny,.06,.97);if(Math.abs(d.vx)>.01)d.dir=Math.sign(d.vx);
    if(!d.pen&&inPen(d)&&d.x>PEN.x0+.025){d.pen=true;penned++;const [px,py]=sp(v,d.x,d.y);fx.add(px,py-scl(v,d.y),`${penned} of ${N}!`,'#ffe27a');if(!(window.SFXB&&SFXB.play('22B')))sfx.good();if(penned>=N)done=true}
    if(d.emote){d.emote.t+=dt;if(d.emote.t>1.4)d.emote=null}});
   // draw: pen back fence, then everyone sorted by depth, then pen front fence
   const post=(x,y)=>{const [px,py]=sp(v,x,y),s=scl(v,y);ctx.fillStyle='#6b3f22';rr(ctx,px-s*.04,py-s*.42,s*.08,s*.44,s*.02);ctx.fill();ctx.fillStyle='#fffbf2';ctx.beginPath();ctx.ellipse(px,py-s*.42,s*.06,s*.025,0,0,6.283);ctx.fill()};
   const rail=(x0,y0,x1,y1)=>{const [a,b]=sp(v,x0,y0),[c,d2]=sp(v,x1,y1),s0=scl(v,y0),s1=scl(v,y1);ctx.strokeStyle='#8a5a32';ctx.lineCap='round';[.18,.33].forEach(k=>{ctx.lineWidth=Math.max(2,(s0+s1)*.02);ctx.beginPath();ctx.moveTo(a,b-s0*k);ctx.lineTo(c,d2-s1*k);ctx.stroke()})};
   const fence=(x0,y0,x1,y1)=>{rail(x0,y0,x1,y1);const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/.06));for(let i=0;i<=n;i++)post(lerp(x0,x1,i/n),lerp(y0,y1,i/n))};
   // sleigh beside the pen
   {const [sx,sy]=sp(v,(PEN.x0+PEN.x1)/2,PEN.y0-.06),s=scl(v,PEN.y0);GKIT.sleigh(ctx,sx,sy-s*.2,s/40,T,0)}
   ctx.fillStyle='rgba(206,170,110,.45)';{const [a,b]=sp(v,PEN.x0,PEN.y0),[c,d2]=sp(v,PEN.x1,PEN.y1);ctx.fillRect(a,b,c-a,d2-b)}
   {const [hx,hy]=sp(v,(PEN.x0+PEN.x1)/2+.03,(PEN.y0+PEN.y1)/2),s2=scl(v,(PEN.y0+PEN.y1)/2);const hg=ctx.createLinearGradient(0,hy-s2*.35,0,hy);hg.addColorStop(0,'#f2d27a');hg.addColorStop(1,'#c99a3e');ctx.fillStyle=hg;rr(ctx,hx-s2*.4,hy-s2*.32,s2*.8,s2*.32,s2*.06);ctx.fill();ctx.strokeStyle='#a87a2a';ctx.lineWidth=Math.max(1,s2*.02);ctx.beginPath();ctx.moveTo(hx-s2*.2,hy-s2*.32);ctx.lineTo(hx-s2*.2,hy);ctx.moveTo(hx+s2*.2,hy-s2*.32);ctx.lineTo(hx+s2*.2,hy);ctx.stroke()}
   fence(PEN.x0,PEN.y0,PEN.x1,PEN.y0);fence(PEN.x1,PEN.y0,PEN.x1,PEN.y1);fence(PEN.x0,PEN.y0,PEN.x0,PEN.g0);
   // lanterns either side of the gate
   [PEN.g0,PEN.g1].forEach(gy=>{const [lx,ly]=sp(v,PEN.x0,gy),s=scl(v,gy);ctx.fillStyle='#3a2a20';ctx.fillRect(lx-s*.02,ly-s*.75,s*.04,s*.75);glow(ctx,lx,ly-s*.78,s*.6,'255,200,110',.55+.1*Math.sin(T*5+gy*9));ctx.fillStyle='#ffe2a0';rr(ctx,lx-s*.06,ly-s*.86,s*.12,s*.14,s*.03);ctx.fill()});
   // gate arrow hint
   {const [gx,gy]=sp(v,PEN.x0-.04,(PEN.g0+PEN.g1)/2);const p=.5+.5*Math.sin(T*4);ctx.globalAlpha=.5+.4*p;text(ctx,'➜',gx-u*2*p,gy,u*5,'#fff3c4','#5a3a10');ctx.globalAlpha=1}
   const all=[...herd.map(d=>({y:d.y,f:()=>{const [px,py]=sp(v,d.x,d.y),s=scl(v,d.y);const moving=Math.hypot(d.vx,d.vy);deer(ctx,px,py,s*1.4,T,{dir:d.dir,run:moving>.18,walk:moving>.02&&moving<=.18,nibble:d.mood==='nibble'&&!d.pen,alert:d.mood==='flee'||d.mood==='bolt',col:d.col,red:d.red,ph:d.ph});
     if(d.emote){ctx.globalAlpha=Math.min(1,(1.4-d.emote.t)*3);text(ctx,d.emote.s,px,py-s*1.85-d.emote.t*u*3,s*.35,d.emote.s==='!'?'#ff8a8a':'#fff3c4');ctx.globalAlpha=1}}})),
    {y:dog.y,f:()=>{const [px,py]=sp(v,dog.x,dog.y),s=scl(v,dog.y)*1.25;DOGK.stand(ctx,px,py,s,T,{dir:dog.dir,run:dsp>.04?1:0});if(target&&go){const [tx,ty]=sp(v,target.x,target.y);ctx.strokeStyle='rgba(255,250,230,.6)';ctx.lineWidth=u*.4;ctx.setLineDash([u,u]);ctx.beginPath();ctx.ellipse(tx,ty,u*3,u*1.2,0,0,6.283);ctx.stroke();ctx.setLineDash([])}}}];
   TREES.forEach(tr=>all.push({y:tr.y,f:()=>{const [px,py]=sp(v,tr.x,tr.y),s=scl(v,tr.y)*tr.k;shadow(ctx,px,py,s*.35,s*.08,.2);pine(ctx,px,py,s*2.2,.8,3)}}));
   all.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
   fence(PEN.x0,PEN.y1,PEN.x1,PEN.y1);fence(PEN.x0,PEN.g1,PEN.x0,PEN.y1);
   // "too fast" warning
   if(go&&dsp>.3&&herd.some(d=>!d.pen&&Math.hypot(d.x-dog.x,d.y-dog.y)<.15))text(ctx,'Gently!',w/2,v.fy-v.fh*.02,clamp(u*4.5,18,40),'#ffd34d');
   snow.draw(ctx,w,h,dt,T,.6);vignette(ctx,w,h,.3);fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);
   const m=Math.max(0,Math.ceil(time));api.score(`Reindeer ${penned} of ${N} · ${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`);
   if(time<=0&&!done){done=true}
   if(done){fin+=dt;title(ctx,penned>=N?'All aboard!':'Midnight!',w,h*.55,Math.min(1,fin*2));if(fin>2&&fin-dt<=2){api.end({stars:penned>=N?(time>30?3:2):penned>=5?2:penned>0?1:0,title:penned>=N?'Good dog!':'Nearly there!',text:penned>=N?`All eight reindeer are safely in the pen, with <b>${Math.ceil(time)}</b> seconds to spare. Somebody give that dog a treat!`:`You rounded up <b>${penned}</b> of ${N} reindeer before midnight. Santa’s sure the rest will turn up!`})}}
  });
  if(window.__test)window.__test.g12=()=>({dog:{x:dog.x,y:dog.y},herd:herd.map(d=>({x:d.x,y:d.y,pen:d.pen})),penned,time});
 }};
})();
/* ==== DOORS 9-16 (movie games) : end ==== */
