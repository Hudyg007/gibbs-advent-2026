/* Joy on a bench feeding the birds (asked for by Hudson Dec 3), drawn live on top of the village videos so tapping works.
   Same interface as the other live scenes:
   window.JOYLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, feed(), CUE }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   She sits on a little park bench on the snowy path between the green-door cottage and the front roofs, her cane leaning
   on the bench, and now and then tosses a few crumbs to two sparrows. Tap her: she throws a big handful ("Here, birdies!"),
   a flock of robins and sparrows swoops in and lands all around her, one perches on top of her cane and sings, then they fly off. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k),K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const INK='#2a1d14';
const SPOT=[.811,.607];                       // bench centre on the ground, village painting units
const sizeAt=y=>20+(y-.57)*37.7;             // same person scale as Meme and Papa (grandlive.js)
const GAG=6.4;                                // seconds the tap gag lasts
const CUE={toss:.45,arrive:1.1,land:1.75,perch:2.6,leave:5.3}; // index.html plays sounds on these
const J={T:0,gag:-1,nextToss:2.5,toss:-1,crumbs:[],box:null,said:{},msgs:[],locals:null,flock:[]};
function joy(){return window.FAMILY&&FAMILY.byId.joy}
function feed(){if(J.gag>=0)return;J.gag=0;J.said={};J.crumbs.length=0;
  // the flock: where each bird lands, relative to the bench centre in units of H (Joy's height). One is the cane bird.
  const spots=[[-.6,.05],[-.43,.17],[-.8,-.04],[-.26,.24],[.42,.1],[.58,-.06],[-.37,0,'bench'],[.27,0,'bench']];
  J.flock=spots.map((s,i)=>({lx:s[0],ly:s[1],on:s[2]||'snow',from:[1.6+((i*37)%7)*.25,-2.2-((i*13)%5)*.25],delay:i*.09,kind:i%3?'sparrow':'robin',ph:i*1.7,face:s[0]<0?1:-1}));
  J.flock.push({cane:true,lx:0,ly:0,from:[1.9,-2.6],delay:.25,kind:'robin',ph:9,face:-1})}

/* one little bird, side view, facing +x when f=1. s = body length in px. state: fly (wing flap) / peck / sit. */
function bird(ctx,x,y,s,f,kind,t,state,ph){ctx.save();ctx.translate(x,y);ctx.scale(f,1);
  const body=kind==='robin'?'#7a5a44':'#8a6a4a',belly=kind==='robin'?'#e0603a':'#efe0c8',lw=Math.max(.7,s*.09);
  ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.lineJoin='round';
  const peck=state==='peck'?Math.max(0,Math.sin(t*9+ph))*.55:0,hop=state==='sit'?Math.max(0,Math.sin(t*3+ph))*s*.05:0;
  ctx.translate(0,-hop);
  if(state!=='fly'){ctx.strokeStyle='#a0703a';ctx.lineWidth=lw*.8;ctx.beginPath();ctx.moveTo(-s*.05,s*.12);ctx.lineTo(-s*.08,s*.3);ctx.moveTo(s*.08,s*.12);ctx.lineTo(s*.06,s*.3);ctx.stroke();ctx.strokeStyle=INK;ctx.lineWidth=lw}
  // tail
  ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-s*.35,-s*.05);ctx.lineTo(-s*.72,-s*.22+(state==='fly'?s*.1:0));ctx.lineTo(-s*.66,s*.02);ctx.closePath();ctx.fill();ctx.stroke();
  // body
  ctx.beginPath();ctx.ellipse(0,0,s*.42,s*.3,-.1,0,6.283);ctx.fillStyle=body;ctx.fill();ctx.stroke();
  ctx.save();ctx.beginPath();ctx.ellipse(0,0,s*.42,s*.3,-.1,0,6.283);ctx.clip();ctx.fillStyle=belly;ctx.beginPath();ctx.ellipse(s*.12,s*.14,s*.3,s*.22,0,0,6.283);ctx.fill();ctx.restore();
  ctx.beginPath();ctx.ellipse(0,0,s*.42,s*.3,-.1,0,6.283);ctx.stroke();
  // head (dips when pecking)
  const hx=s*.36,hy=-s*.2+peck*s*.38;
  ctx.beginPath();ctx.arc(hx,hy,s*.2,0,6.283);ctx.fillStyle=body;ctx.fill();ctx.stroke();
  if(kind==='robin'){ctx.fillStyle=belly;ctx.beginPath();ctx.arc(hx+s*.06,hy+s*.06,s*.12,0,6.283);ctx.fill()}
  ctx.fillStyle='#e8a13a';ctx.beginPath();ctx.moveTo(hx+s*.17,hy-s*.04);ctx.lineTo(hx+s*.34,hy+s*.02);ctx.lineTo(hx+s*.17,hy+s*.06);ctx.closePath();ctx.fill();ctx.lineWidth=lw*.6;ctx.stroke();
  ctx.fillStyle='#120a06';ctx.beginPath();ctx.arc(hx+s*.07,hy-s*.05,Math.max(.6,s*.05),0,6.283);ctx.fill();
  // wing
  ctx.lineWidth=lw;ctx.fillStyle=kind==='robin'?'#5e4432':'#6e5236';
  const flap=state==='fly'?Math.sin(t*26+ph):0;
  ctx.beginPath();ctx.moveTo(-s*.12,-s*.08);
  if(state==='fly')ctx.quadraticCurveTo(-s*.1,-s*(.3+.5*flap),-s*.42,-s*(.15+.55*flap));else ctx.quadraticCurveTo(-s*.05,s*.08,-s*.4,s*.02);
  ctx.quadraticCurveTo(-s*.2,s*.06,-s*.12,-s*.08);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore()}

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
  if(!J.locals)J.locals=[{lx:-.55,ly:.1,ph:0,face:1,kind:'sparrow',hop:0},{lx:-.34,ly:-.05,ph:2.3,face:1,kind:'sparrow',hop:0}];
  let g=J.gag;if(g>=0){J.gag+=dt;if(J.gag>GAG){J.gag=-1;J.flock.length=0}}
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
  const expr=gag?(g<CUE.toss+.3?'happy':g<CUE.land?'o':'happy'):(tossK>.5?'happy':null);
  const out=FAMILY.drawPerson(S,jx,B.seatY,H,T,{pose:'sit',noCane:true,noShadow:true,face:1,expr,hands:[hand,null],feet:[[-.1,.172],[.1,.172]]});
  // crumbs
  if(J.toss>=.45&&!J._tossed){J._tossed=1;spawnCrumbs(out.handL,H,5,by)}
  if(J.toss<0)J._tossed=0;
  if(gag&&g>=CUE.toss&&!J.said.toss){J.said.toss=1;spawnCrumbs(out.handL,H,16,by);J.msgs.push({text:'Here, birdies!',t:0})}
  for(let i=J.crumbs.length-1;i>=0;i--){const c=J.crumbs[i];c.t+=dt;if(!c.down){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=H*3*dt;if(c.y>=c.gy){c.y=c.gy;c.down=1}}if(c.t>(gag?6:3.5)){J.crumbs.splice(i,1);continue}
    ctx.fillStyle='#b07a3e';ctx.beginPath();ctx.arc(c.x,c.y,Math.max(.8,H*.009),0,6.283);ctx.fill()}
  // the two regulars peck near her feet; during the gag they flutter up as the flock arrives, then settle again
  const bs=Math.max(3,H*.16);
  for(const b of J.locals){const x=bx+b.lx*H,y=by+b.ly*H*.45;const up=gag?Math.sin(K(g,CUE.arrive-.2,CUE.land+.2)*Math.PI)*H*.15:0;
    bird(ctx,x,y-bs*.3-up,bs,b.face,b.kind,T,up>1?'fly':'peck',b.ph)}
  // the flock
  if(gag){for(const b of J.flock){let tx,ty,st='sit';
      if(b.cane){tx=caneTop[0]+H*.01;ty=caneTop[1]-bs*.28}
      else if(b.on==='bench'){tx=bx+b.lx*H;ty=B.backY-bs*.3}
      else{tx=bx+b.lx*H;ty=by+b.ly*H*.45-bs*.3;st='peck'}
      const t0=CUE.arrive+b.delay+(b.cane?CUE.perch-CUE.land:0),t1=t0+.65;
      let x,y,state;
      if(g<t0){continue}
      else if(g<t1){const k=ez(K(g,t0,t1));const fx=tx+b.from[0]*H,fy=ty+b.from[1]*H;x=lerp(fx,tx,k);y=lerp(fy,ty,k)-Math.sin(k*Math.PI)*H*.25;state='fly'}
      else if(g<CUE.leave+b.delay*.5){x=tx;y=ty;state=b.cane?'sit':st}
      else{const k=K(g,CUE.leave+b.delay*.5,CUE.leave+b.delay*.5+.8);x=tx+(b.cane?1:b.lx<0?-1:1)*k*H*1.6;y=ty-k*k*H*1.8;state='fly'}
      bird(ctx,x,y,bs,state==='fly'?(g<t1?-1:(b.cane||b.lx>=0?1:-1)):b.face,b.kind,T,state,b.ph);
      if(b.cane&&state==='sit'){const k=(g-t1);for(let n=0;n<3;n++){const q=((k*.9+n/3)%1);note(ctx,x+bs*.4+q*H*.12,y-bs*.5-q*H*.3,bs*.55,Math.min(1,q*5,(1-q)*3))}}}}
  // speech
  for(let i=J.msgs.length-1;i>=0;i--){const m=J.msgs[i];m.t+=dt/1.3;if(m.t>1){J.msgs.splice(i,1);continue}
    bubble(ctx,m.text,jx,B.seatY-H*1.05-m.t*H*.15,Math.max(11,H*.2),Math.min(1,m.t*8,(1-m.t)*3))}
  if(gag&&g>=CUE.perch+.6&&!J.said.yay){J.said.yay=1;J.msgs.push({text:'Oh, hello there!',t:0})}
  J.box=[bx-B.w*1.6,B.seatY-H*1.05,bx+B.w*1.5,by+H*.08]}
function spawnCrumbs(h,H,n,gy){for(let i=0;i<n;i++)J.crumbs.push({x:h[0],y:h[1],vx:-(.3+Math.random()*1.3)*H,vy:-(.4+Math.random()*.8)*H,gy:gy+(Math.random()*.1-.02)*H,t:0})}
function tap(sx,sy){const b=J.box;if(!b)return false;const pad=Math.max(12,(b[2]-b[0])*.15);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;feed();return true}
window.JOYLIVE={frame,tap,feed,CUE,_j:J,SPOT};
})();
