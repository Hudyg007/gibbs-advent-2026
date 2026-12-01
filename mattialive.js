/* Mattia skating long loops on the forest lake, inside the zone Hudson painted for her (zones.js "mattia").
   Forest panel (panel 0) coordinates: u = px/2752, v = px/1536 of forest.jpg.
   Same interface as pondlive.js: MATTIALIVE.frame(ctx,toScreen,sc,dt) draws her; toScreen(u,v,0) -> [sx,sy];
   sc = screen px per 1/1000 of the panel width. MATTIALIVE.tap(sx,sy) returns true when it took the tap.
   Tap reactions take turns: twirl jump, spin, wave with hearts. Now and then she spins on her own. */
(function(){
const PW=2752,PH=1536,INK='#2a1d14';
/* the loop, in forest px: out along the top of Hudson's band, round the wide end, back along the bottom (checked 10 px inside the zone all round) */
const PTS=[[2225,1150],[2090,1085],[1880,1020],[1700,960],[1530,915],[1380,880],[1310,800],[1200,800],[1110,860],[1100,950],[1180,1000],[1320,995],[1460,985],[1620,990],[1790,1050],[1950,1150],[2120,1195]];
const sizeAt=y=>110+(y-965)*.2;                    // her height in forest px: smaller at the far end of the lake
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
/* dense path with distance measured in "her heights", so she covers the far end at a believable pace */
const PATH=[];(function(){const N=PTS.length;for(let i=0;i<N;i++){const p0=PTS[(i-1+N)%N],p1=PTS[i],p2=PTS[(i+1)%N],p3=PTS[(i+2)%N];
  for(let j=0;j<40;j++){const t=j/40,t2=t*t,t3=t2*t,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);PATH.push({x:f(0),y:f(1),d:0})}}
  let d=0;for(let i=1;i<=PATH.length;i++){const a=PATH[i-1],b=PATH[i%PATH.length];d+=Math.hypot(b.x-a.x,b.y-a.y)/sizeAt((a.y+b.y)/2);if(i<PATH.length)b.d=d}PATH.total=d})();
function at(d){d=((d%PATH.total)+PATH.total)%PATH.total;let lo=0,hi=PATH.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(PATH[m].d<=d)lo=m;else hi=m-1}
  const a=PATH[lo],b=PATH[(lo+1)%PATH.length],bd=lo+1<PATH.length?b.d:PATH.total,k=(d-a.d)/Math.max(1e-6,bd-a.d);return[lerp(a.x,b.x,k),lerp(a.y,b.y,k)]}

let g=null,toS0=null,sc=1,T=0;
const toS=(x,y)=>{const p=toS0(x/PW,y/PH,0);return[p[0],p[1]]};
const M={d:0,state:'glide',st:0,face:1,px:0,py:0,s:0,next:0,auto:16,lastSx:0};
const DUR={jump:2.6,spin:2.4,wave:2.6};
const ORDER=['jump','spin','wave'];
let fx=[],msgs=[],marks=[];
function say(text,x,y){msgs.push({t:0,text,x,y})}
const sfx=(id,v)=>{if(M.snd&&window.SFXB)SFXB.play(id,v)};   // sound thread: real recordings (sfx/M2-M5, V10 glide); only for tricks started by a tap
function trick(kind){if(M.state!=='glide')return false;M.state=kind||ORDER[M.next++%ORDER.length];M.st=0;M.done=0;M.air=0;M.snd=!kind;
  if(M.state==='jump')sfx('V10',.7);if(M.state==='spin')sfx('M3');if(M.state==='wave')sfx('M5');
  if(M.state==='wave'){FAMILY.byId.mattia.st.wave=2.6;say('Hi!',M.px,M.py-M.s*1.3);for(let i=0;i<5;i++)fx.push({k:'heart',x:M.px+M.face*M.s*.28,y:M.py-M.s*.85,t:-i*.28,dx:(Math.random()-.5)*1.2})}
  return true}
function softDot(px,py,r,a){const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)}
function heart(x,y,r,a){g.save();g.globalAlpha=a;g.translate(x,y);g.fillStyle='#e8546a';g.strokeStyle=INK;g.lineWidth=Math.max(.8,r*.14);g.beginPath();g.moveTo(0,r*.9);
  g.bezierCurveTo(-r*1.4,-r*.1,-r*.8,-r*1.2,0,-r*.45);g.bezierCurveTo(r*.8,-r*1.2,r*1.4,-r*.1,0,r*.9);g.closePath();g.fill();g.stroke();g.restore()}
function star(x,y,r,a){g.save();g.globalAlpha=a;g.fillStyle='#ffe27a';g.strokeStyle=INK;g.lineWidth=Math.max(.6,r*.15);g.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(q)*rr,y+Math.sin(q)*rr)}g.closePath();g.fill();g.stroke();g.restore()}

/* never edge-on like a paper cut-out: width only dips to 65% and she turns to face the other way at the narrow point */
function spinPose(a){const w=.65+.35*Math.abs(Math.cos(a));return{pose:'spin',spin:Math.acos(w),faceSpin:Math.sin(a)>=0?1:-1,expr:'happy'}}
function draw(px,py,s,o,lift){const P=FAMILY.byId.mattia;
  // soft reflection in the ice (no lift: it stays on the ice), then a shadow that shrinks while she is in the air, then her
  g.save();g.globalAlpha=.08;g.translate(0,2*py);g.scale(1,-1);FAMILY.drawPerson(P,px,py-lift,s,T,Object.assign({},o,{noShadow:true}));g.restore();
  if(lift>0){const k=clamp(1-lift/s,.55,1);g.fillStyle=`rgba(60,80,110,${.25*k})`;g.beginPath();g.ellipse(px,py,s*.17*k,s*.04*k,0,0,6.283);g.fill()}
  return FAMILY.drawPerson(P,px,py-lift,s,T,lift>0?Object.assign({},o,{noShadow:true}):o)}

function step(dt){T+=dt;M.st+=dt;const P=FAMILY.byId.mattia;if(P.st.wave>0)P.st.wave=Math.max(0,P.st.wave-dt);
  if(M.state==='glide'){M.auto-=dt;if(M.auto<0){M.auto=18+Math.random()*10;trick('spin')}}
  let speed=1.15,o=null,lift=0;const s=M.s;
  if(M.state==='jump'){const t=M.st;                // crouch, take off with two turns in the air, land with a spray of ice, ta-da
    if(t<.35){speed=.9;o={pose:'skate',arms:'swing',crouch:ez(t/.35)*.45}}
    else if(t<1.05){if(!M.air){M.air=1;sfx('M3',.8)}const k=(t-.35)/.7;speed=.9;lift=Math.sin(k*Math.PI)*s*.32;const a=ez(k)*Math.PI*4;o=spinPose(a)}
    else if(t<1.3){const k=(t-1.05)/.25;speed=.7;o={pose:'skate',arms:'swing',crouch:Math.sin(k*Math.PI)*.4};
      if(!M.done){M.done=1;sfx('M2');for(let i=0;i<9;i++)fx.push({k:'puff',x:M.px,y:M.py,t:0,a:Math.PI+.15+i/8*(Math.PI-.3)})}}
    else{const k=(t-1.3)/(DUR.jump-1.3);speed=.75;o={pose:'stand',expr:'happy',lean:-.14*Math.sin(Math.min(1,k*1.5)*Math.PI)};
      if(M.done===1){M.done=2;sfx('M4');say('Ta-da!',M.px,M.py-s*1.3);P.st.wave=1.2}}}
  if(M.state==='spin'){const k=M.st/DUR.spin;speed=Math.max(.05,1-k*4)*1.15;   // a show-off spin on the spot, sparkle ring round her
    M.ang=3.2*Math.PI*2*ez(Math.min(1,k));o=spinPose(M.ang);
    if(k>.97&&!M.done){M.done=1;say('Wheee!',M.px,M.py-s*1.3)}}
  if(M.state==='wave'){speed=.8;o={pose:'skate',arms:'swing',expr:'happy'}}
  if(M.state!=='glide'&&M.st>DUR[M.state]){M.state='glide';M.st=0}
  // move along the loop
  M.d+=dt*speed;const [x,y]=at(M.d),[x2]=at(M.d+.05);const [px,py]=toS(x,y);
  if(M.state==='glide'||M.state==='wave'||(M.state==='jump'&&o.pose!=='spin'))M.face=x2>=x?1:-1;
  M.s=sc*sizeAt(y)/2.752;
  if(!o)o={pose:'skate',arms:'swing'};o.face=o.faceSpin||M.face;o.skates=true;o.noBall=true;
  // blade marks fade on the ice
  if(lift===0&&M.px&&Math.hypot(px-M.px,py-M.py)<M.s*.3&&Math.random()<dt*10)marks.push({x0:M.px,y0:M.py,x1:px,y1:py,a:1});
  M.px=px;M.py=py;
  g.lineCap='round';for(let i=marks.length-1;i>=0;i--){const m=marks[i];m.a-=dt*.2;if(m.a<=0){marks.splice(i,1);continue}g.strokeStyle=`rgba(255,255,255,${m.a*.55})`;g.lineWidth=Math.max(.6,M.s*.012);g.beginPath();g.moveTo(m.x0,m.y0);g.lineTo(m.x1,m.y1);g.stroke()}
  if(M.state==='spin'){const k=Math.min(1,M.st/DUR.spin),sp=Math.sin(k*Math.PI);g.strokeStyle=`rgba(120,165,215,${.7*sp})`;g.lineWidth=Math.max(1.2,s*.018);
    g.beginPath();g.ellipse(px,py,s*.3,s*.07,0,M.ang,M.ang+2.4*sp);g.stroke()}            // ice ring behind her
  const r=draw(px,py,M.s,o,lift);M.head=r&&r.head;
  if(M.state==='spin'||(M.state==='jump'&&lift>0)){const k=M.state==='spin'?Math.sin(Math.min(1,M.st/DUR.spin)*Math.PI):1;
    for(let j=0;j<6;j++){const a=j/6*6.283+T*7,rr=s*.32;star(px+Math.cos(a)*rr,py-lift-s*.55+Math.sin(a)*rr*.3,s*.04,.9*k)}}
  // effects: ice spray puffs, hearts
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.t<0)continue;
    if(f.k==='puff'){const q=f.t*1.6,qx=f.x+Math.cos(f.a)*M.s*.35*q,qy=f.y+Math.sin(f.a)*M.s*.12*q;softDot(qx,qy,M.s*(.05+q*.08),Math.max(0,.9-q));if(q>.95)fx.splice(i,1)}
    else{const q=f.t/1.6;if(q>1){fx.splice(i,1);continue}heart(f.x+f.dx*M.s*.5*q+Math.sin(q*9)*M.s*.04,f.y-q*M.s*.7,M.s*.085,Math.min(1,q*6,(1-q)*3))}}
  for(let i=msgs.length-1;i>=0;i--){const m=msgs[i];m.t+=dt;const a=Math.min(1,m.t*6,(1.4-m.t)*3);if(a<=0){msgs.splice(i,1);continue}
    const fs=Math.max(15,M.s*.26);g.font=`600 ${fs}px Fredoka, sans-serif`;g.textAlign='center';g.globalAlpha=a;g.lineWidth=fs*.22;g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#fff';
    const yy=m.y-m.t*M.s*.12;g.strokeText(m.text,m.x,yy);g.fillText(m.text,m.x,yy);g.globalAlpha=1;g.textAlign='left'}}

let lastKey=null;
function frame(ctx,toScreen,scale,dt){if(!window.FAMILY)return;g=ctx;toS0=toScreen;
  const o=toS(1600,1000),key=o[0].toFixed(1)+','+o[1].toFixed(1)+','+scale.toFixed(4);if(key!==lastKey){marks.length=0;lastKey=key} // marks are screen px: drop them when the camera moves
  sc=scale;FAMILY.use(g);FAMILY.lite&&FAMILY.lite(false);g.save();step(Math.min(.05,dt));g.restore()}
function tap(sx,sy){if(!toS0||!M.s)return false;const d=Math.hypot(sx-M.px,sy-(M.py-M.s*.5));if(d>Math.max(34,M.s*.75))return false;trick();return true}
window.MATTIALIVE={frame,tap,trick,M,PTS,sizeAt};
})();
