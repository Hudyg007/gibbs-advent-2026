/* Jasper's snowball at Sterling, with Sterling's payback (approved by Hudson Dec 1; from cast/iso/anim-snowball.html).
   Drawn live on top of the village videos (the boys are left out of the recording), so tapping them works.
   SNOWLIVE.frame(ctx,toScreen,sc,dt) each frame; SNOWLIVE.tap(sx,sy) returns true when it took the tap. */
(function(){
const KID={x:.322,y:.805};
const ROAD=[[.3751,.9701],[.4521,.8893],[.5001,.8555],[.5059,.8424],[.5393,.8034]];
const INK='#2a1d14';
let g=null,toS0=null,sc=1;const toS=(u,y)=>{const p=toS0(u,y);return[p[0],p[1]]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const walkerSize=y=>15+(y-.65)*80;
function along(p,t){const n=p.length-1;const f=clamp(t,0,1)*n,i=Math.min(n-1,f|0),k=f-i;return[lerp(p[i][0],p[i+1][0],k),lerp(p[i][1],p[i+1][1],k)]}
function fam(id,x,y,s,o){const P=FAMILY.byId[id];return FAMILY.drawPerson(P,x,y,s*1.05*P.ht/.93,T,o)}
function star(x,y,r){g.fillStyle='#ffd84a';g.strokeStyle=INK;g.lineWidth=.8;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill();g.stroke()}
function softDot(px,py,r,a){const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)}
const W={t:.25,dir:1,sp:.035,react:0,face:1,px:0,py:0};   // Sterling walking the path
let windup=-1,snowball=null,kidT=0,T=0,burst=[],msg=null;
function throwIt(){if(windup<0&&!snowball&&!REV&&J.down<0){windup=0}}
/* payback: hit Sterling 3 times inside a minute and he scoops up snow and flattens Jasper for 10 seconds */
const hits=[];let REV=null,sb2=null;const J={down:-1,hx:0,hy:0};
const R={MAD:.7,SCOOP:1.2,THR:.62,GLOAT:2.2},DOWN={FALL:.95,LIE:10,UP:1.3};
const THROW=.62,HIT=.9,UPSET=2.8;               // seconds: whole throw (ball leaves the hand halfway), Sterling's head-snap + flail, then he bawls
let handNow=null;
const cue=e=>{try{window.SNOWLIVE&&SNOWLIVE.onCue&&SNOWLIVE.onCue(e)}catch(_){}}; // sounds fire on the frame they happen (index.html sets onCue)
function release(){cue('throw');snowball={t:0,from:handNow?[...handNow]:toS(KID.x,KID.y-.06)}}

function step(dt){T+=dt;
  // Sterling
  if(W.react<=0&&!REV){W.t+=dt*W.sp*W.dir;if(W.t>.95){W.t=.95;W.dir=-1}if(W.t<.3){W.t=.3;W.dir=1}}else W.react=Math.max(0,W.react-dt);const e=HIT+UPSET-W.react,hitting=W.react>0&&e<HIT,upset=W.react>0&&e>=HIT&&!W.short;
  if(W.short&&W.react>0&&e>=HIT+.9){W.react=0;W.short=0;REV={t:0,thrown:0}} // cries briefly... then gets even
  if(REV){REV.t+=dt;if(REV.t>R.MAD+R.SCOOP+R.THR+R.GLOAT)REV=null}
  const [wx,wy]=along(ROAD,W.t);const [spx,spy]=toS(wx,wy);const s=sc*walkerSize(wy);const nx=along(ROAD,W.t+.01*W.dir);
  W.face=(nx[0]-wx)>=0?1:-1;if(Math.abs(nx[0]-wx)<1e-4)W.face=W.dir;if(W.react>0||REV)W.face=-1; // turns to glare at Jasper
  const jump=hitting?Math.max(0,Math.sin(e*9))*s*.1*(1-e/HIT):0;W.px=spx;W.py=spy-s*.6;
  // Jasper
  kidT+=dt;const [kx,ky]=toS(KID.x,KID.y);
  if(windup>=0){windup+=dt;if(windup>=THROW*.5&&!snowball)release();if(windup>THROW+.35)windup=-1}
  // draw back-to-front: Jasper is further back than Sterling on the bridge
  let jopt=windup>=0?{pose:'throw',k:Math.min(1,windup/THROW)}:{noBall:true,face:1};const JH=sc*walkerSize(KID.y);
  /* knocked down: snaps back, staggers, knees buckle, sits down hard, tips onto his back, bounces, lies dizzy 10 s, sits up, stands */
  let jx=kx,jy=ky;
  if(J.down>=0){J.down+=dt;const d=J.down,L=DOWN.LIE,U=DOWN.UP;const ez=k=>k*k*(3-2*k);let lean=0,drop=0,pose='hit',kk=.2,kn=0,step=0;
    if(d<.15){const k=d/.15;kn=1;lean=-.18*k;step=-.05*k;kk=.15}
    else if(d<.45){const k=ez((d-.15)/.3);pose='fall';drop=k;lean=lerp(-.18,-.5,k);step=lerp(-.05,-.08,k);kn=1-k*.6}
    else if(d<.72){const k=(d-.45)/.27;pose='fall';drop=lerp(1,.5,k);lean=lerp(-.5,-1.52,k*k);step=-.08;kn=.4} // tips over, speeding up
    else if(d<.95){const k=(d-.72)/.23;pose='lie';lean=-1.52+Math.sin(k*Math.PI)*.07*(1-k);step=-.08}               // thud + small bounce
    else if(d<.95+L){pose='lie';lean=-1.52;step=-.08}
    else if(d<.95+L+U){const k=(d-.95-L)/U;if(k<.5){const e2=ez(k/.5);pose='fall';drop=lerp(.5,1,e2);lean=lerp(-1.52,-.45,e2)}else{const e2=ez((k-.5)/.5);pose='fall';drop=1-e2;lean=-.45*(1-e2)}step=-.08*(1-Math.max(0,(k-.5)/.5))}
    else J.down=-1;
    if(J.down>=0){const NS=1-.97/FAMILY.byId.jasper.heads-.02,NH=NS*.56,hipH=JH*(NH-.3*NH/.5*drop*.98);
      jx=kx+JH*step+Math.sin(-lean)*hipH;  // feet slide out as he tips back, so his seat stays put
      jopt={pose,k:kk,drop,lean,knock:kn,expr:d<.45?'shut':'dizzy',noShadow:true,noBall:true,face:1};
      g.fillStyle='rgba(40,50,80,.2)';g.beginPath();g.ellipse(jx-Math.sin(-lean)*JH*.45,jy+JH*.01,JH*(.16+.4*Math.min(1,-lean/1.5)),JH*.035,0,0,6.283);g.fill()}}
  const jr=fam('jasper',jx,jy,JH,jopt);if(jr){J.hx=jr.head[0];J.hy=jr.head[1]}
  if(J.down>.8&&J.down<DOWN.FALL+DOWN.LIE+.3){for(let i=0;i<3;i++){const a=T*3+i*2.094,r=JH*.16;star(J.hx+Math.cos(a)*r,J.hy-JH*.14+Math.sin(a)*r*.35,JH*.06)}} // dizzy stars
  if(jr)handNow=jr.handL;
  if(!snowball&&windup<0&&jr&&J.down<0&&!REV){const hb=Math.abs(Math.sin(kidT*3))*sc*3;g.fillStyle='#f6f9fd';g.strokeStyle=INK;g.lineWidth=.8;g.beginPath();g.arc(jr.hand[0]+sc*.5,jr.hand[1]-sc*2.5-hb,sc*1.8,0,6.283);g.fill();g.stroke()}
  const knock=hitting?(e<.06?e/.06:Math.max(0,1-(e-.06)/.45)):0; // head snaps back on impact, then recovers
  let sopt=hitting?{pose:'hit',k:e/HIT,face:W.face,knock}:upset?{pose:'cry',k:(e-HIT)/UPSET,face:W.face}:(W.short&&W.react>0)?{pose:'cry',k:0,face:-1}:{walk:true,face:W.face};
  if(REV){const t2=REV.t,a=R.MAD,b=a+R.SCOOP,c2=b+R.THR;
    if(t2<a)sopt={pose:'upset',k:t2/a,face:-1};
    else if(t2<b){const k=(t2-a)/R.SCOOP;sopt={pose:'scoop',bend:k<.35?k/.35:k<.7?1:1-(k-.7)/.3,holdBall:k>.55,ballScale:3,face:-1,expr:'mad'}}
    else if(t2<c2){const k=(t2-b)/R.THR;sopt={pose:'throw',k,face:-1,ballScale:3,expr:k<.5?'mad':'happy'};if(k>=.5&&!REV.thrown)REV.rel=1}
    else sopt={pose:'stand',face:-1,expr:'happy',noBall:true};
    if(t2<.05&&!REV.said){REV.said=1;msg={t:0,x:W.px,y:W.py-s*.95,text:"That's it!"}}}
  const sr=fam('sterling',spx,spy-jump,s,sopt);
  if(REV&&REV.rel&&!REV.thrown&&sr){REV.thrown=1;sb2={t:0,from:[...sr.handL]}}if(sr){W.hx=sr.head[0];W.hy=sr.head[1]}
  if(W.react>0&&W.hx!=null){const a=clamp((W.react-1.4)/.8,0,1);g.globalAlpha=a;g.fillStyle='#f6f9fd';g.strokeStyle='rgba(42,29,20,.5)';g.lineWidth=.8;const cx=W.hx-s*.07,cy=W.hy-s*.07; // snow splattered on the side of his head, slides off
    g.beginPath();for(let i=0;i<9;i++){const an=i/9*6.283,r=s*(.045+((i*37)%5)*.01);g.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r*.8)}g.closePath();g.fill();g.stroke();g.globalAlpha=1}
  if(upset&&!W.short&&!W.said){W.said=1;msg={t:0,x:W.px,y:W.py-s*.95,text:'Waaah!'}}if(!W.react)W.said=0;
  // snowball
  if(snowball){snowball.t+=dt/.55;const k=clamp(snowball.t,0,1);const [ax,ay]=snowball.from;const tx=W.hx??W.px,ty=W.hy??W.py;const px=lerp(ax,tx,k),py=lerp(ay,ty,k)-Math.sin(k*Math.PI)*sc*18; // leaves the hand high and forward, right into his face
    if(k<1){g.fillStyle='#f6f9fd';g.strokeStyle=INK;g.lineWidth=.8;g.beginPath();g.arc(px,py,sc*2.2,0,6.283);g.fill();g.stroke()}
    else if(!snowball.hit){snowball.hit=1;cue('hit');W.react=HIT+UPSET;W.said=0;hits.push(T);while(hits.length&&T-hits[0]>60)hits.shift();if(hits.length>=3){hits.length=0;W.short=1}for(let i=0;i<9;i++)burst.push({x:W.hx??W.px,y:W.hy??W.py,t:0,a:i/9*6.283});msg={t:0,x:W.px,y:W.py-s*.95,text:'Splat!'}}
    if(snowball.t>1.6)snowball=null}
  if(sb2){sb2.t+=dt/.5;const k=clamp(sb2.t,0,1);const [ax,ay]=sb2.from;const px=lerp(ax,J.hx,k),py=lerp(ay,J.hy,k)-Math.sin(k*Math.PI)*sc*20;
    if(k<1){g.fillStyle='#f6f9fd';g.strokeStyle=INK;g.lineWidth=.8;g.beginPath();g.arc(px,py,sc*6.5,0,6.283);g.fill();g.stroke()} // a really big one
    else if(!sb2.hit){sb2.hit=1;cue('bonk');J.down=0;windup=-1;for(let i=0;i<16;i++)burst.push({x:J.hx,y:J.hy,t:0,a:i/16*6.283,big:1});msg={t:0,x:kx,y:ky-JH*1.15,text:'BONK!'}}
    if(sb2.t>1.4)sb2=null}
  for(let i=burst.length-1;i>=0;i--){const b=burst[i];b.t+=dt*1.4;const bs=b.big?1.7:1,px=b.x+Math.cos(b.a)*sc*14*b.t*bs,py=b.y+Math.sin(b.a)*sc*9*b.t*bs;softDot(px,py,sc*(4+b.t*6)*(b.big?1.8:1),Math.max(0,.9-b.t*1.3));if(b.t>.8)burst.splice(i,1)}
  if(msg){msg.t+=dt;const a=Math.min(1,msg.t*6,(1.4-msg.t)*3);if(a<=0)msg=null;else{const fs=Math.max(13,sc*9);g.font=`600 ${fs}px Fredoka, sans-serif`;g.textAlign='center';g.globalAlpha=a;g.lineWidth=fs*.22;g.strokeStyle='#2a1d14';g.fillStyle='#fff';const y=msg.y-msg.t*sc*8;g.strokeText(msg.text,msg.x,y);g.fillText(msg.text,msg.x,y);g.globalAlpha=1;g.textAlign='left'}}
  }
function frame(ctx,toScreen,scale,dt){if(!window.FAMILY)return;g=ctx;toS0=toScreen;sc=scale;FAMILY.use(g);FAMILY.lite&&FAMILY.lite(false);
  const [kx]=toS(KID.x,KID.y),[rx]=toS(.54,.8);g.save();step(Math.min(.05,dt));g.restore()}
function tap(sx,sy){if(!toS0)return false;const JH=sc*walkerSize(KID.y),[kx,ky]=toS(KID.x,KID.y);
  const nearJ=Math.abs(sx-kx)<Math.max(26,JH*.5)&&sy<ky+JH*.15&&sy>ky-JH*1.3;
  const nearS=W.px&&Math.abs(sx-W.px)<Math.max(26,sc*12)&&Math.abs(sy-W.py)<Math.max(36,sc*20);
  if(!nearJ&&!nearS)return false;throwIt();return true}
window.SNOWLIVE={frame,tap,throwIt,W,J,get REV(){return REV},get snowball(){return snowball},get windup(){return windup}};
})();
