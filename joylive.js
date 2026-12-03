/* Joy on a bench feeding the birds (asked for by Hudson Dec 3), drawn live on top of the village videos so tapping works.
   Same interface as the other live scenes:
   window.JOYLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, feed(), CUE }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   She sits on a little park bench on the snowy path between the green-door cottage and the front roofs, her cane leaning
   on the bench, and now and then tosses a few crumbs to two sparrows. Tap her: she throws a big handful ("Here, birdies!"),
   chickadees fly in one at a time (one by the crumbs, one on the bench, one on top of her cane, which sings), then they fly off. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k),K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const INK='#2a1d14';
const SPOT=[.811,.607];                       // bench centre on the ground, village painting units
const sizeAt=y=>20+(y-.57)*37.7;             // same person scale as Meme and Papa (grandlive.js)
const GAG=6.6;                                 // seconds the tap gag lasts
const CUE={toss:.45,arrive:.6,land:1.2,perch:2.6,leave:5.0}; // index.html plays sounds on these
const J={T:0,gag:-1,nextToss:2.5,toss:-1,crumbs:[],box:null,said:{},msgs:[]};
function joy(){return window.FAMILY&&FAMILY.byId.joy}
/* the visitors, like the chickadees that land on the forest deer: three of them, one at a time, each on its own perch.
   from = start point (units of H from the perch), arrive = landing time (s into the gag), face = which way it faces when perched */
const FLOCK=[{to:'snow',from:[-1.7,-1.5],arrive:1.2,face:1},{to:'bench',from:[-1.1,-1.9],arrive:1.9,face:1},{to:'cane',from:[1.6,-1.8],arrive:2.6,face:-1}];
const REG=[{lx:-.58,ly:.1,ph:0,face:1},{lx:-.36,ly:-.02,ph:2.3,face:-1}]; // the two regulars pecking at the crumbs
function feed(){if(J.gag>=0)return;J.gag=0;J.said={}}
const eo=k=>1-(1-k)*(1-k)*(1-k);

/* chickadee in the paintings' ink-and-wash style (same bird as the forest deer gag). Units: about 23 long; feet at (0,0).
   s = scale, face = 1 looks right, flap = wing phase (flying), perched = sitting with folded wings, tip = peck (0..1, tips forward over the feet) */
function bird(c,x,y,face,flap,perched,s,tip=0){c.save();c.translate(x,y);c.scale(face*s,s);if(tip)c.rotate(tip*.55);c.lineJoin=c.lineCap='round';
  const ink='rgba(28,22,24,.9)';c.lineWidth=.9;c.strokeStyle=ink;
  if(!perched){const w=Math.sin(flap)*7;c.fillStyle='rgb(120,118,120)';c.beginPath();c.moveTo(-1,-7);c.quadraticCurveTo(-5,-9-w,-9,-8-w*1.6);c.quadraticCurveTo(-4,-5,1,-6);c.closePath();c.fill();c.stroke()}
  c.fillStyle='rgb(110,108,112)';c.beginPath();c.moveTo(-6,-6);c.lineTo(-13,-5+(perched?2:0));c.lineTo(-12,-3+(perched?2:0));c.lineTo(-5,-4);c.closePath();c.fill();c.stroke(); // tail
  c.fillStyle='rgb(214,196,172)';c.beginPath();c.ellipse(-1,-6,6.4,4.6,-.12,0,6.283);c.fill();c.stroke(); // body
  c.fillStyle='rgb(244,240,232)';c.beginPath();c.ellipse(0,-4.6,4.2,2.6,-.1,0,6.283);c.fill();
  c.fillStyle='rgb(132,130,134)';c.beginPath();c.ellipse(-2.6,-6.8,3.8,2.4,-.25,0,6.283);c.fill(); // folded wing
  c.fillStyle='rgb(244,240,232)';c.beginPath();c.arc(4.4,-10.6,3.8,0,6.283);c.fill();c.stroke(); // head
  c.fillStyle='rgb(26,22,24)';c.beginPath();c.arc(4.4,-10.6,3.8,Math.PI*1.02,Math.PI*2.05);c.closePath();c.fill(); // cap
  c.beginPath();c.moveTo(5.5,-8.6);c.quadraticCurveTo(7,-7,5,-6.6);c.quadraticCurveTo(4,-7.6,5.5,-8.6);c.fill(); // bib
  c.fillStyle='rgb(10,8,8)';c.beginPath();c.arc(5.6,-10.4,.8,0,6.283);c.fill();
  c.fillStyle='rgb(60,50,44)';c.beginPath();c.moveTo(8,-10.2);c.lineTo(10,-9.8);c.lineTo(8,-9.2);c.fill();
  if(perched){c.strokeStyle='rgba(40,30,26,.9)';c.lineWidth=.8;c.beginPath();c.moveTo(-1,-1.6);c.lineTo(-1,0);c.moveTo(1.5,-1.6);c.lineTo(1.5,0);c.stroke()}
  if(!perched){const w=Math.sin(flap)*7;c.fillStyle='rgb(140,138,142)';c.strokeStyle=ink;c.beginPath();c.moveTo(-2,-7);c.quadraticCurveTo(-3,-12-w,-7,-15-w*1.8);c.quadraticCurveTo(-1,-10,2,-7);c.closePath();c.fill();c.stroke()}
  c.restore()}
/* where a visitor is at time t of the gag: fly in on a curve and ease into the landing, little bob, the odd hop, then fly off */
function visitor(B,t,p,H,i){const fly=.8,leave=CUE.leave+i*.12;
  if(t<B.arrive-fly)return null;
  if(t<B.arrive){const k=(t-(B.arrive-fly))/fly,e=eo(k);const f=[p[0]+B.from[0]*H,p[1]+B.from[1]*H],mx=(f[0]+p[0])/2,my=Math.min(f[1],p[1])-H*.35;
    return{x:(1-e)*(1-e)*f[0]+2*(1-e)*e*mx+e*e*p[0],y:(1-e)*(1-e)*f[1]+2*(1-e)*e*my+e*e*p[1],face:f[0]<p[0]?1:-1,flap:t*38,perched:false}}
  if(t<leave){const k=t-B.arrive;const bob=k<.25?Math.sin(k/.25*Math.PI)*H*.012:0;const hp=(k+i*.3)%1.1;const hop=hp<.18&&B.to!=='cane'?Math.sin(hp/.18*Math.PI)*H*.018:0;
    return{x:p[0],y:p[1]+bob-hop,face:B.face,perched:true,tip:B.to==='snow'?Math.max(0,Math.sin(k*5))*.9*(k>.4?1:0):0}}
  const k=t-leave;if(k>1.6)return null;const dir=B.to==='cane'?1:-1;
  return{x:p[0]+dir*k*H*1.4+Math.sin(k*9)*H*.02,y:p[1]-k*H*1.1-k*k*H*.4,face:dir,flap:t*40,perched:false}}

function bench(ctx,x,y,H){const w=H*.42,seat=H*.2,back=H*.42,lw=Math.max(.8,H*.012);ctx.lineJoin='round';ctx.lineCap='round';
  // shadow
  ctx.fillStyle='rgba(40,50,80,.18)';ctx.beginPath();ctx.ellipse(x,y+H*.01,w*1.15,H*.035,0,0,6.283);ctx.fill();
  const iron='#2f3a34',wood='#9a6a40',woodD='#7a5030';
  ctx.strokeStyle=INK;ctx.lineWidth=lw;
  // back legs + back rest posts
  for(const s of[-1,1]){ctx.fillStyle=iron;ctx.beginPath();ctx.rect(x+s*w*.9-H*.012,y-back,H*.024,back);ctx.fill();ctx.stroke()}
  // back slats
  for(let i=0;i<2;i++){const yy=y-back+H*.035+i*H*.075;ctx.fillStyle=i?woodD:wood;ctx.beginPath();ctx.rect(x-w,yy,w*2,H*.05);ctx.fill();ctx.stroke()}
  ctx.fillStyle='#fbfdff';ctx.beginPath();ctx.ellipse(x,y-back+H*.035,w*.95,H*.018,0,3.14,6.28);ctx.fill(); // snow on the top rail
  // seat
  ctx.fillStyle=wood;ctx.beginPath();ctx.rect(x-w*1.05,y-seat-H*.035,w*2.1,H*.05);ctx.fill();ctx.stroke();
  // front legs
  for(const s of[-1,1]){ctx.fillStyle=iron;ctx.beginPath();ctx.moveTo(x+s*w*.95-H*.012,y-seat+H*.015);ctx.lineTo(x+s*w*.95+H*.012,y-seat+H*.015);ctx.lineTo(x+s*w*1.0+H*.014,y);ctx.lineTo(x+s*w*1.0-H*.014,y);ctx.closePath();ctx.fill();ctx.stroke()}
  // snow drifts at the feet
  ctx.fillStyle='#f6f9fd';for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(x+s*w,y,H*.05,H*.016,0,3.14,6.28);ctx.fill()}
  return{seatY:y-seat-H*.03,backY:y-back+H*.03,w}}

function bubble(ctx,text,x,y,fs,a){ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=fs*.28;ctx.strokeStyle=INK;ctx.strokeText(text,x,y);ctx.fillStyle='#fff';ctx.fillText(text,x,y);ctx.restore()}
function note(ctx,x,y,s,a){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=INK;ctx.strokeStyle=INK;ctx.lineWidth=Math.max(.8,s*.14);ctx.beginPath();ctx.ellipse(x,y,s*.32,s*.24,-.4,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(x+s*.28,y-s*.05);ctx.lineTo(x+s*.28,y-s*.95);ctx.quadraticCurveTo(x+s*.6,y-s*.7,x+s*.7,y-s*.45);ctx.stroke();ctx.restore()}

function frame(ctx,toScreen,sc,dt){const S=joy();if(!S)return;J.T+=dt;const T=J.T;
  const [bx,by]=toScreen(SPOT[0],SPOT[1]);const H=sc*sizeAt(SPOT[1])*1.05/.93*S.ht;
  let g=J.gag;if(g>=0){J.gag+=dt;if(J.gag>GAG)J.gag=-1}
  const gag=g>=0;
  // idle crumb toss every few seconds
  if(!gag){J.nextToss-=dt;if(J.nextToss<=0){J.toss=0;J.nextToss=4+Math.random()*3}}
  if(J.toss>=0){J.toss+=dt;if(J.toss>1.1)J.toss=-1}
  const tossK=gag?(g<CUE.toss?ez(K(g,0,CUE.toss)):1-ez(K(g,CUE.toss,CUE.toss+.5))):(J.toss>=0?Math.sin(clamp(J.toss/1.1,0,1)*Math.PI):0);
  FAMILY.use(ctx);
  const B=bench(ctx,bx,by,H);
  // her cane leans on the bench on her right
  const caneTop=[bx+B.w*.92,B.seatY-H*.22],caneTip=[bx+B.w*1.35,by];
  FAMILY.drawCane([caneTop,caneTip],H);
  // Joy, seated a little left of centre; left hand tosses crumbs (body units of H, from the seat)
  const jx=bx-B.w*.18;
  const hand=[lerp(-.13,-.3,tossK),lerp(.47,.72,tossK),1];
  const expr=gag?(g<CUE.toss+.3?'happy':g<CUE.land+.2?null:'happy'):(tossK>.5?'happy':null);
  const out=FAMILY.drawPerson(S,jx,B.seatY,H,T,{pose:'sit',noCane:true,noShadow:true,face:1,expr,hands:[hand,null],feet:[[-.1,.172],[.1,.172]]});
  // crumbs
  if(J.toss>=.45&&!J._tossed){J._tossed=1;spawnCrumbs(out.handL,H,5,by)}
  if(J.toss<0)J._tossed=0;
  if(gag&&g>=CUE.toss&&!J.said.toss){J.said.toss=1;spawnCrumbs(out.handL,H,16,by);J.msgs.push({text:'Here, birdies!',t:0})}
  for(let i=J.crumbs.length-1;i>=0;i--){const c=J.crumbs[i];c.t+=dt;if(!c.down){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=H*3*dt;if(c.y>=c.gy){c.y=c.gy;c.down=1}}if(c.t>(gag?6:3.5)){J.crumbs.splice(i,1);continue}
    ctx.fillStyle='#b07a3e';ctx.beginPath();ctx.arc(c.x,c.y,Math.max(.8,H*.009),0,6.283);ctx.fill()}
  // the two regulars peck calmly at the crumbs (a hop now and then); a third arrives in each gag, then the cane bird sings
  const bs=H*.0074;
  REG.forEach((b,i)=>{const x=bx+b.lx*H,y=by+b.ly*H*.45;const k=(T*.7+b.ph)%3.2;const hop=k>2.9?Math.sin((k-2.9)/.3*Math.PI)*H*.02:0;
    bird(ctx,x,y-hop,b.face*(k>1.6&&k<2.9?-1:1),0,true,bs,k<1.4?Math.max(0,Math.sin(k*6)):0)});
  if(gag){const perch={snow:[bx-B.w*1.05,by+H*.035],bench:[bx-B.w*.75,B.backY-H*.012],cane:[caneTop[0]+H*.004,caneTop[1]-H*.01]};
    FLOCK.forEach((B2,i)=>{const s=visitor(B2,g,perch[B2.to],H,i);if(!s)return;bird(ctx,s.x,s.y,s.face,s.flap||0,s.perched,bs,s.tip||0);
      if(B2.to==='cane'&&s.perched&&g>B2.arrive+.3){const k=g-B2.arrive-.3;for(let n=0;n<2;n++){const q=((k*.7+n/2)%1);note(ctx,s.x+H*.05+q*H*.1,s.y-H*.14-q*H*.22,H*.05,Math.min(1,q*5,(1-q)*3)*.85)}}})}
  // speech
  for(let i=J.msgs.length-1;i>=0;i--){const m=J.msgs[i];m.t+=dt/1.3;if(m.t>1){J.msgs.splice(i,1);continue}
    bubble(ctx,m.text,jx,B.seatY-H*1.05-m.t*H*.15,Math.max(11,H*.2),Math.min(1,m.t*8,(1-m.t)*3))}
  if(gag&&g>=CUE.perch+.6&&!J.said.yay){J.said.yay=1;J.msgs.push({text:'Oh, hello there!',t:0})}
  J.box=[bx-B.w*1.6,B.seatY-H*1.05,bx+B.w*1.5,by+H*.08]}
function spawnCrumbs(h,H,n,gy){for(let i=0;i<n;i++)J.crumbs.push({x:h[0],y:h[1],vx:-(.3+Math.random()*1.3)*H,vy:-(.4+Math.random()*.8)*H,gy:gy+(Math.random()*.1-.02)*H,t:0})}
function tap(sx,sy){const b=J.box;if(!b)return false;const pad=Math.max(12,(b[2]-b[0])*.15);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;feed();return true}
window.JOYLIVE={frame,tap,feed,CUE,_j:J,SPOT};
})();
