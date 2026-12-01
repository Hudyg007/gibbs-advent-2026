/* Daily hiding spots: the shelf elf and the bearded dragon (in his Santa hat) each hide somewhere new, Dec 1 to 24.
   Needs elf.js (drawElf). Hooks into the village page:
     HIDES.frame(g, toScreen, sc, T, dt)   draw today's two hides (call where the elf used to be drawn)
     HIDES.tap(sx, sy)                     returns the found message if a tap hit one of them, else ''
     HIDES.hint('elf'|'dragon')            today's hint text
     HIDES.inDoor(day)                     true when the elf hides behind that day's door
     HIDES.drawDoor(c, t)                  draws the elf (and on Dec 24 the dragon) peeking inside the open door, on a 240x240 canvas
   Spot coordinates are 0..1 of one painting (k: 0 forest, 1 village, 2 North Pole), measured on zoomed crops of the paintings. */
(function(){
const TAU=Math.PI*2,INK='#2a1d14';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
let F=null; // this frame: {g,S,sc,T,dt}
const H={elf:{happy:0,hit:null},dragon:{happy:0,hit:null}};
const day=()=>{const d=typeof TODAY!=='undefined'?TODAY:1;return d>=1&&d<=24?d:1};
const cycle=(per,off=0)=>((F.T+off)%per+per)%per; // seconds into a repeating loop

/* ---------- the bearded dragon (same drawing as the village's, plus a few tricks: wave, sleepy eyes, beard puff, tongue, sunglasses, gingerbread) ---------- */
function dragonDraw(g,x,y,s,face,t,happy,o={}){
  g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.scale(face*s,s);const lw=Math.max(.8,s*.03)/s,ink=INK;
  const gin=o.ginger,sand=gin?'#b8743a':'#dca55c',dk=gin?'#7a4419':'#9e6129',belly=gin?'#c98a4b':'#f0d394',hi=gin?'#c98445':'#eebd78',leg1=gin?'#a8652f':'#b98243';
  g.lineJoin='round';g.lineCap='round';const P=(pts)=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)g.lineTo(pts[k][0],pts[k][1])};
  const leg=(a,b,c,col,toes)=>{g.strokeStyle=ink;g.lineWidth=.085+lw*2;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(b[0],b[1],c[0],c[1]);g.stroke();g.strokeStyle=col;g.lineWidth=.085;g.stroke();
    g.lineWidth=.025;g.strokeStyle=col;for(let k=0;k<toes;k++){g.beginPath();g.moveTo(c[0],c[1]);g.lineTo(c[0]+(-.04+k*.04),c[1]+.025);g.stroke()}};
  if(!o.noShadow){g.fillStyle='rgba(60,50,40,.22)';g.beginPath();g.ellipse(-.1,0,.6,.045,0,0,TAU);g.fill()}
  const sway=Math.sin(t*1.3)*.03,bob=o.noBob?0:(t%5<.6)?Math.abs(Math.sin(t*14))*-.04:0;
  const pf=o.puff!==undefined?o.puff:happy>0?Math.min(1,happy*2.5,(2.2-happy)*4):0;
  leg([.1,-.1],[.16,-.04],[.14,-.005],leg1,3);leg([-.2,-.08],[-.14,-.03],[-.12,-.005],leg1,3);
  const gr=g.createLinearGradient(0,-.32,0,-.03);gr.addColorStop(0,hi);gr.addColorStop(.6,sand);gr.addColorStop(1,belly);g.fillStyle=gr;g.strokeStyle=ink;g.lineWidth=lw;
  const tc=o.tailCurl||0;
  g.beginPath();g.moveTo(-.8+tc*.3,-.02+sway-tc*.35);g.quadraticCurveTo(-.45,-.1+tc*.1,-.24,-.2);g.bezierCurveTo(-.08,-.3,.16,-.3,.28,-.21);g.lineTo(.28,-.07);g.bezierCurveTo(.12,-.02,-.12,-.02,-.26,-.06);g.quadraticCurveTo(-.5,-.04+tc*.1,-.8+tc*.3,-.02+sway-tc*.35);g.closePath();g.fill();g.stroke();
  g.strokeStyle=dk;g.lineWidth=.045;for(let k=0;k<4;k++){const tx=-.36-k*.11;g.beginPath();g.moveTo(tx,-.13+k*.022);g.lineTo(tx-.02,-.05+k*.008);g.stroke()}
  g.fillStyle=gin?'#fff':'#f6d89c';for(let k=0;k<4;k++){const cx=-.14+k*.11,cy=-.25+Math.abs(k-1.5)*.012;P([[cx-.045,cy+.03],[cx,cy-.02],[cx+.045,cy+.03],[cx,cy+.01]]);g.closePath();g.fill()}
  g.fillStyle=gin?'#c98445':'#e8b56b';g.strokeStyle=ink;g.lineWidth=lw*.8;for(let k=0;k<6;k++){const cx=-.2+k*.085;P([[cx-.03,-.075],[cx,-.035],[cx+.03,-.075]]);g.fill();g.stroke()}
  leg([-.14,-.08],[-.24,-.04],[-.22,-.005],sand,4);
  const waving=o.wave||happy>0;if(waving){const w=Math.sin(t*9)*.25;leg([.18,-.12],[.3,-.2],[.27+w*.2,-.36],sand,4)}else leg([.18,-.12],[.27,-.06],[.25,-.005],sand,4);
  g.save();g.translate(0,bob);
  g.fillStyle=pf>.15?'#3a2418':gin?'#a8652f':'#c99050';g.strokeStyle=ink;g.lineWidth=lw;g.beginPath();g.moveTo(.27,-.11);
  for(let k=0;k<6;k++){const bx=.29+k*.045;g.lineTo(bx+.012,-.05-(k%2)*.012+pf*.05);g.lineTo(bx+.03,-.1)}g.lineTo(.55,-.12);g.closePath();g.fill();g.stroke();
  const hg=g.createLinearGradient(0,-.38,0,-.1);hg.addColorStop(0,gin?'#c98445':'#f0c27f');hg.addColorStop(1,sand);g.fillStyle=hg;
  g.beginPath();g.moveTo(.24,-.29);g.quadraticCurveTo(.4,-.4,.58,-.25);g.lineTo(.63,-.2);g.quadraticCurveTo(.62,-.13,.54,-.12);g.lineTo(.27,-.1);g.closePath();g.fill();g.stroke();
  g.fillStyle=gin?'#fff':'#f2cd8a';for(let k=0;k<3;k++){const cx=.3+k*.06;P([[cx-.02,-.33+k*.01],[cx,-.38+k*.012],[cx+.02,-.33+k*.012]]);g.closePath();g.fill();g.stroke()}
  g.strokeStyle=ink;g.lineWidth=lw;g.beginPath();g.moveTo(.62,-.17);g.quadraticCurveTo(.5,-.15,.38,-.17);g.stroke();
  if(gin){g.strokeStyle='#fff';g.lineWidth=.02;g.beginPath();g.moveTo(.4,-.15);g.quadraticCurveTo(.5,-.12,.58,-.15);g.stroke()}
  g.fillStyle='#4a2e18';g.beginPath();g.arc(.59,-.225,.008,0,TAU);g.fill();
  const blink=!o.noBlink&&(t%4.3)<.12,shut=o.sleep&&happy<=0;g.fillStyle='#7a4a20';g.beginPath();g.ellipse(.45,-.25,.045,.038,0,0,TAU);g.fill();
  if(shut){g.strokeStyle=ink;g.lineWidth=lw*1.4;g.beginPath();g.arc(.45,-.265,.04,.35,Math.PI-.35);g.stroke()}
  else if(blink){g.strokeStyle=ink;g.lineWidth=lw*1.4;g.beginPath();g.moveTo(.41,-.25);g.lineTo(.49,-.25);g.stroke()}
  else{g.fillStyle=gin?'#fff':'#e0a83a';g.beginPath();g.arc(.452,-.25,.03,0,TAU);g.fill();g.fillStyle='#120a04';g.beginPath();g.arc(.455+(o.lookX||0),-.25+(o.lookY||0),.018,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(.445,-.26,.008,0,TAU);g.fill()}
  if(o.shades){g.fillStyle='#14161c';g.strokeStyle=ink;g.lineWidth=lw;g.beginPath();g.ellipse(.46,-.25,.065,.045,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(.4,-.26);g.lineTo(.26,-.27);g.stroke();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(.44,-.265,.02,.01,-.4,0,TAU);g.fill()}
  const tg=o.tongue!==undefined?o.tongue:(happy>0&&(t*3)%1<.3?.08:0);
  if(tg>0){const ta=o.tongueAng||0;g.strokeStyle='#e0546a';g.lineWidth=.03;g.beginPath();g.moveTo(.62,-.16);g.lineTo(.62+Math.cos(ta)*tg,-.16+Math.sin(ta)*tg);g.stroke();g.fillStyle='#e0546a';g.beginPath();g.arc(.62+Math.cos(ta)*tg,-.16+Math.sin(ta)*tg,.02,0,TAU);g.fill()}
  if(!o.noHat){g.save();g.translate(.4,-.36);g.rotate(-.2+(o.hatTilt||0));g.fillStyle='#c0352f';g.strokeStyle=ink;g.lineWidth=lw;
    g.beginPath();g.moveTo(-.08,0);g.quadraticCurveTo(-.02,-.17,.13,-.15+Math.sin(t*2)*.01);g.quadraticCurveTo(.05,-.08,.08,0);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff';g.beginPath();g.arc(.135,-.15,.03,0,TAU);g.fill();g.stroke();g.beginPath();g.ellipse(0,0,.1,.03,0,0,TAU);g.fill();g.stroke();g.restore()}
  g.restore();g.restore()}

/* ---------- placing the two characters ---------- */
const ES=19,DS=16; // sizes in 0.001 of a painting's width (same as before)
const ELF_HIT={sit:-.4,fish:-.4,hang:.45,legs:-.18,peek:-.12,stand:-.55,lie:-.15};
function elf(x,y,k,pose,face,o={}){const [qx,qy]=F.S(x,y,k);const es=F.sc*ES*(o.s||1),g=F.g;
  g.save();if(o.clip)o.clip(g);if(o.rot){g.translate(qx,qy);g.rotate(o.rot);drawElf(g,0,0,es,pose,face,F.T,H.elf.happy,o)}else drawElf(g,qx,qy,es,pose,face,F.T,H.elf.happy,o);g.restore();
  let hx=qx,hy=qy+ELF_HIT[pose]*es;if(o.rot){const dy=ELF_HIT[pose]*es;hx=qx-Math.sin(o.rot)*dy;hy=qy+Math.cos(o.rot)*dy}
  H.elf.hit={x:hx,y:hy,r:Math.max(24,es*.5)};return[qx,qy,es]}
function dragon(x,y,k,face,o={}){const [qx,qy]=F.S(x,y,k);const ds=F.sc*DS*(o.s||1),g=F.g;
  g.save();if(o.clip)o.clip(g);dragonDraw(g,qx,qy,ds,face,F.T,H.dragon.happy,o);g.restore();
  const r=o.rot||0,lx=ds*.15*face,ly=-ds*.18;H.dragon.hit={x:qx+lx*Math.cos(r)-ly*Math.sin(r),y:qy+lx*Math.sin(r)+ly*Math.cos(r),r:Math.max(24,ds*.6)};return[qx,qy,ds]}
// clip helpers: a window (image rect), a circle, or everything above a line
const clipRect=(x0,y0,x1,y1,k)=>g=>{const a=F.S(x0,y0,k),b=F.S(x1,y1,k);g.beginPath();g.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]);g.clip()};
const clipAbove=(y,k,x=.5)=>g=>{const a=F.S(x,y,k);g.beginPath();g.rect(-1e4,-1e4,3e4,1e4+a[1]);g.clip()};
function glass(x0,y0,x1,y1,k){const g=F.g,a=F.S(x0,y0,k),b=F.S(x1,y1,k);const gr=g.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,'rgba(255,250,230,.0)');gr.addColorStop(.45,'rgba(255,250,230,.0)');gr.addColorStop(.5,'rgba(255,250,235,.28)');gr.addColorStop(.6,'rgba(255,250,235,.0)');g.fillStyle=gr;g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1])}

/* ---------- little props, drawn in the same ink-and-paint style ---------- */
function puff(x,y,r,a,col='255,255,255'){const g=F.g;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
function line(pts,w,col){const g=F.g;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
function inked(draw,w){const g=F.g;g.strokeStyle=INK;g.lineWidth=w;g.lineJoin='round';draw(g);g.fill();g.stroke()}
function snowball(x,y,r){inked(g=>{g.fillStyle='#f6f9fd';g.beginPath();g.arc(x,y,r,0,TAU)},Math.max(.8,r*.25))}
function sag(a,b,u,d){return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*d]}
function fairyLights(a,b,d,n){const g=F.g;g.strokeStyle='rgba(42,29,20,.85)';g.lineWidth=Math.max(1,F.sc*.6);g.beginPath();for(let i=0;i<=24;i++){const p=sag(a,b,i/24,d);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke();
  const cols=['#ff6070','#ffd166','#7fd3ff','#8dff9e'];for(let i=1;i<n;i++){const p=sag(a,b,i/n,d);const on=.6+.4*Math.sin(F.T*3+i*1.7);g.fillStyle=cols[i%4];g.beginPath();g.ellipse(p[0],p[1]+F.sc*1.4,F.sc*1.1,F.sc*1.6,0,0,TAU);g.fill();
    g.globalCompositeOperation='lighter';puff(p[0],p[1]+F.sc*1.4,F.sc*5,.35*on,cols[i%4]==='#ff6070'?'255,96,112':cols[i%4]==='#ffd166'?'255,209,102':cols[i%4]==='#7fd3ff'?'127,211,255':'141,255,158');g.globalCompositeOperation='source-over'}}
function umbrella(x,y,s,rot){const g=F.g;g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.lineJoin='round';
  g.strokeStyle=INK;g.lineWidth=.025;g.beginPath();g.moveTo(0,-.62);g.lineTo(0,0);g.stroke();g.beginPath();g.moveTo(-.16,0);g.lineTo(.16,0);g.stroke();
  const n=6;for(let i=0;i<n;i++){const a0=-Math.PI+i*Math.PI/n,a1=a0+Math.PI/n;g.fillStyle=i%2?'#f4efe6':'#c8262f';g.beginPath();g.moveTo(0,-.62);g.lineTo(Math.cos(a0)*.55,-.62+Math.sin(a0)*-.0-.0+Math.abs(Math.sin(a0))*0+.12);
    g.quadraticCurveTo((Math.cos(a0)+Math.cos(a1))*.29,-.5,Math.cos(a1)*.55,-.5);g.closePath();g.fill();g.stroke()}
  g.fillStyle='#c8262f';g.beginPath();g.moveTo(-.55,-.5);g.quadraticCurveTo(0,-1.05,.55,-.5);g.quadraticCurveTo(0,-.62,-.55,-.5);g.closePath();g.fill();g.stroke();
  for(let i=1;i<6;i+=2){const xa=-.55+i*.183;g.fillStyle='#f4efe6';g.beginPath();g.moveTo(xa,-.5-Math.sin((i/6)*Math.PI)*.05);g.quadraticCurveTo(xa*.5+.0,-.9-.0,(-.55+(i+1)*.183)*.6,-.62);g.lineTo(-.55+(i+1)*.183,-.5);g.closePath();g.fill();g.stroke()}
  g.beginPath();g.arc(0,-.94,.03,0,TAU);g.fillStyle=INK;g.fill();g.restore()}
function snowMound(x,y,w,h){inked(g=>{g.fillStyle='#f4f8fd';g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.8,y-h*1.1,x-w*.2,y-h*1.2,x+w*.1,y-h);g.bezierCurveTo(x+w*.5,y-h*.9,x+w*.9,y-h*.6,x+w,y);g.closePath()},Math.max(1,F.sc*.6));
  F.g.fillStyle='rgba(185,205,235,.35)';F.g.beginPath();F.g.ellipse(x+w*.15,y-h*.15,w*.7,h*.18,0,0,TAU);F.g.fill()}
function santaHat(x,y,s,rot){const g=F.g;g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle='#c0352f';g.strokeStyle=INK;g.lineWidth=.035;g.lineJoin='round';
  g.beginPath();g.moveTo(-.1,0);g.quadraticCurveTo(-.03,-.22,.17,-.19);g.quadraticCurveTo(.06,-.1,.1,0);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(.175,-.19,.04,0,TAU);g.fill();g.stroke();g.beginPath();g.ellipse(0,0,.13,.04,0,0,TAU);g.fill();g.stroke();g.restore()}
function bow(x,y,s){const g=F.g;g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#d9343a';g.strokeStyle=INK;g.lineWidth=.06;g.lineJoin='round';
  [[-1],[1]].forEach(([d])=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.5*d,-.55,.75*d,-.1,.55*d,.15);g.closePath();g.fill();g.stroke()});
  g.beginPath();g.moveTo(-.05,.05);g.lineTo(-.3,.55);g.lineTo(-.1,.45);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(.05,.05);g.lineTo(.3,.55);g.lineTo(.12,.45);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(0,0,.12,0,TAU);g.fill();g.stroke();g.restore()}
function tag(x,y,s,text,rot){const g=F.g;g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.strokeStyle=INK;g.lineWidth=.04;g.beginPath();g.moveTo(0,0);g.lineTo(0,.3);g.stroke();
  g.fillStyle='#fbf3dc';g.beginPath();g.moveTo(-.55,.3);g.lineTo(.45,.3);g.lineTo(.6,.5);g.lineTo(.45,.7);g.lineTo(-.55,.7);g.closePath();g.fill();g.stroke();
  g.fillStyle=INK;g.font='bold .26px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,.51);g.restore()}

/* ---------- the elf, day by day ---------- */
const ELF={
1:{find:'Found him! He climbed all the way up to the star for the best view in the village. Psst… someone might want to check the top of your own Christmas tree at home too!',hint:'He wanted the best view in the whole village. Look up, up, up!',
  draw(){elf(.5085,.351,1,'hang',1)}},
2:{find:'Wheee! He’s zip-lining on the fairy lights from the bakery to the big tree.',hint:'Something is zooming through the air near the bakery.',
  draw(){const A=F.S(.4535,.333,1),B=F.S(.5045,.364,1),d=F.sc*9;fairyLights(A,B,d,9);const u=.12+.76*ease(.5+.5*Math.sin(F.T*.55));const p=sag(A,B,u,d);
    const [ix,iy]=[lerp(.4535,.5045,u),lerp(.333,.364,u)];const es=F.sc*ES*.85;F.g.save();F.g.translate(p[0],p[1]);F.g.rotate(Math.cos(F.T*.55)*.25);drawElf(F.g,0,0,es,'hang',Math.cos(F.T*.55)>0?1:-1,F.T,H.elf.happy,{still:1});F.g.restore();
    H.elf.hit={x:p[0],y:p[1]+es*.45,r:Math.max(24,es*.5)}}},
3:{find:'He’s ice fishing on the pond… and all he’s caught is an old sock!',hint:'Somewhere icy, hoping for a bite.',
  draw(){const c=cycle(7),k=c>4.6&&c<6.6?Math.min(1,(c-4.6)*3,(6.6-c)*3):0;elf(.37,.735,1,'fish',1,{catch:k})}},
4:{find:'He tried the bakery chimney as a shortcut to the cookies and got stuck!',hint:'He thought the bakery chimney was a shortcut to the cookies.',
  draw(){elf(.4486,.326,1,'legs',1);const [x,y]=F.S(.4486,.322,1);const c=cycle(2.2);for(let i=0;i<4;i++){const q=(c/2.2+i/4)%1;puff(x+Math.sin(q*6+i)*F.sc*5,y-q*F.sc*45,F.sc*(5+q*12),Math.sin(q*Math.PI)*.95,'255,248,232')}}},
5:{find:'Tick tock! He’s swinging under the clock like a pendulum.',hint:'Tick tock, he’s hanging around somewhere high.',
  draw(){const [x,y]=F.S(.6665,.2835,1);const es=F.sc*ES*.85,a=Math.sin(F.T*2.2)*.38;F.g.save();F.g.translate(x,y);F.g.rotate(a);drawElf(F.g,0,0,es,'hang',1,F.T,H.elf.happy,{still:1});F.g.restore();
    H.elf.hit={x:x-Math.sin(a)*es*.5,y:y+Math.cos(a)*es*.5,r:Math.max(24,es*.5)}}},
6:{door:true,find:'You found the elf! He was hiding behind today’s door.',hint:'He’s closer than you think. Open today’s door!'},
7:{find:'He built a tiny snowman of his own, right next to the big one.',hint:'The snowman has a little friend today.',
  draw(){const [x,y]=F.S(.252,.872,1);const s=F.sc;
    snowball(x,y-s*4.5,s*4.5);snowball(x,y-s*11.5,s*3.4);snowball(x,y-s*16.5,s*2.5);F.g.fillStyle=INK;[-1,1].forEach(d=>{F.g.beginPath();F.g.arc(x+d*s*.9,y-s*17.2,s*.45,0,TAU);F.g.fill()});
    inked(g=>{g.fillStyle='#ef7d22';g.beginPath();g.moveTo(x,y-s*16.6);g.lineTo(x+s*3.4,y-s*16);g.lineTo(x,y-s*15.6);g.closePath()},Math.max(.6,s*.3));
    F.g.strokeStyle='#6b4524';F.g.lineWidth=Math.max(1,s*.6);F.g.beginPath();F.g.moveTo(x-s*3,y-s*12);F.g.lineTo(x-s*7,y-s*15);F.g.moveTo(x+s*3,y-s*12);F.g.lineTo(x+s*6.5,y-s*14.5);F.g.stroke();
    santaHat(x,y-s*18.6,s*13,-.15);elf(.2395,.874,1,'stand',1,{arms:'wave',s:.9})}},
8:{find:'He’s floating over the village on an umbrella, like a little parachute!',hint:'Look up in the sky above the village square.',
  draw(){const y=.185+.045*Math.sin(F.T*.4),x=.575+.02*Math.sin(F.T*.27);const [qx,qy]=F.S(x,y,1);const es=F.sc*ES*.9,rot=Math.sin(F.T*1.1)*.12;
    F.g.save();F.g.translate(qx,qy);F.g.rotate(rot);umbrella(0,0,es*1.1,0);drawElf(F.g,0,0,es,'hang',1,F.T,H.elf.happy,{still:1});F.g.restore();H.elf.hit={x:qx,y:qy+es*.3,r:Math.max(28,es*.8)}}},
9:{find:'He’s pretending to be a toy in the toy shop window. Nice try!',hint:'One of the toys in the shop window looks very familiar.',
  draw(){elf(.6715,.5475,1,'stand',1,{s:.82,wink:1,look:.0,clip:clipRect(.6555,.501,.6885,.5485,1)});glass(.6555,.501,.6885,.5485,1)}},
10:{find:'He’s riding on the roof of the North Pole Express, arms out wide!',hint:'All aboard! Head to the North Pole.',
  draw(){const a=trainAt('roof',[.335,.806]);if(!ride(a,()=>{elf(a.u,a.v,2,'stand',1,{arms:'out',s:.85*a.s,rot:a.rot});wind(a.u+.02,a.v-.02,2)}))H.elf.hit=null}},
11:{find:'He climbed all the way to the top of the church spire. Hold on tight!',hint:'Look for the pointiest place in the whole village.',
  draw(){elf(.3093,.118,1,'hang',1,{s:.8})}},
12:{find:'He’s making a snow angel on a rooftop!',hint:'Someone has been playing in the snow on a roof.',
  draw(){const [x,y]=F.S(.128,.64,1);const s=F.sc*ES*.85;const ag=F.g.createRadialGradient(x,y,0,x,y,s*.8);ag.addColorStop(0,'rgba(150,175,215,.4)');ag.addColorStop(1,'rgba(150,175,215,0)');F.g.fillStyle=ag;F.g.beginPath();F.g.ellipse(x,y,s*.85,s*.5,0,0,TAU);F.g.fill();elf(.128+.0,.64,1,'lie',1,{s:.85})}},
13:{door:true,find:'You found the elf! He was hiding behind today’s door.',hint:'Today’s door is hiding a secret.'},
14:{find:'He’s riding the deer through the forest. Giddy-up!',hint:'Head into the forest and look for antlers.',
  draw(){elf(.333,.6385,0,'sit',1,{s:.9})}},
15:{find:'Oh no! He licked the frozen candy cane pole and his tongue got stuck!',hint:'Never lick a frozen pole! Something red and white at the North Pole.',
  draw(){const c=cycle(3),tug=c<1.2?Math.sin(c/1.2*Math.PI):0;elf(.5375+tug*.003,.618,2,'stand',-1,{arms:'tug',tongue:.38+tug*.19,s:.85,rot:tug*.12})}},
16:{find:'The owl stole his hat! He looks very grumpy about it.',hint:'Whooo has his hat? Look up in the forest trees.',
  draw(){elf(.339,.2515,0,'sit',-1,{nohat:1,grumpy:1,s:.8});const [x,y]=F.S(.3095,.161,0);F.g.save();F.g.translate(x,y);F.g.rotate(.25+Math.sin(F.T*1.6)*.05);const s=F.sc*ES*.9;
    inked(g=>{g.fillStyle='#c8262f';g.beginPath();g.moveTo(-.16*s,0);g.quadraticCurveTo(-.08*s,-.32*s,.14*s,-.5*s);g.quadraticCurveTo(.08*s,-.28*s,.16*s,0);g.closePath()},Math.max(1,s*.016));
    F.g.fillStyle='#c8262f';F.g.beginPath();F.g.ellipse(0,0,.17*s,.045*s,0,0,TAU);F.g.fill();F.g.stroke();F.g.restore()}},
17:{find:'He’s toasting a marshmallow by the campfire. Whoops, it caught fire!',hint:'Something smells toasty by the lake.',
  draw(){const [ex,ey,es]=elf(.7795,.5245,0,'sit',1,{s:.85});const c=cycle(7);const hx=ex+.15*es,hy=ey-.01*es;const tx=hx+es*.85,ty=hy-es*.35;
    line([[hx,hy],[tx,ty]],Math.max(1,es*.025),'#6b4524');const burnt=c>5.6;const fire=c>3.6&&c<5.6;
    inked(g=>{g.fillStyle=burnt?'#3a2a20':c>2?'#f2d29a':'#fbf7ee';g.beginPath();g.ellipse(tx,ty,es*.07,es*.055,0,0,TAU)},Math.max(.7,es*.012));
    if(fire){F.g.globalCompositeOperation='lighter';for(let i=0;i<3;i++)puff(tx+Math.sin(F.T*20+i)*es*.02,ty-es*(.06+i*.05),es*(.09-i*.02),.8,'255,150,40');F.g.globalCompositeOperation='source-over';
      F.g.fillStyle='#ffb43a';F.g.beginPath();F.g.moveTo(tx-es*.05,ty-es*.03);F.g.quadraticCurveTo(tx+Math.sin(F.T*18)*es*.04,ty-es*.25,tx+es*.05,ty-es*.03);F.g.fill()}
    if(c>5.2&&c<6){const q=(c-5.2)/.8;puff(ex+es*.2+q*es*.5,ey-es*.62-q*es*.2,es*(.05+q*.12),(1-q)*.8)}}},
18:{find:'Snowball fight! He’s hiding behind his snow fort, aiming at the bunnies.',hint:'Watch out for flying snowballs near the bunnies!',
  draw(){const c=cycle(3.2),throwing=c<1.1,duck=c>2.2?Math.min(1,(c-2.2)*4,(3.2-c)*4):0;const s=F.sc;const [fx,fy]=F.S(.792,.94,0);
    elf(.792,.9225+duck*.006,0,'peek',1,{s:1});
    const tgt=Math.floor(F.T/3.2)%2?[.7835,.872]:[.8335,.882];
    if(throwing){const k=c/1.1;const a=F.S(.795,.918,0),b=F.S(tgt[0],tgt[1],0);snowball(lerp(a[0],b[0],k),lerp(a[1],b[1],k)-Math.sin(k*Math.PI)*s*30,s*1.8)}
    else if(c<1.6){const b=F.S(tgt[0],tgt[1],0),q=(c-1.1)/.5;for(let i=0;i<5;i++){const a=i/5*TAU;puff(b[0]+Math.cos(a)*q*s*8,b[1]+Math.sin(a)*q*s*5,s*(2+q*4),(1-q)*.9)}}
    snowMound(fx,fy,s*15,s*7.5);[[13,-1.8],[17,-1.8],[15,-4.6]].forEach(([dx,dy])=>snowball(fx+s*dx,fy+s*dy,s*2))}},
19:{find:'Surprise! He popped out of a present on Santa’s sleigh.',hint:'A present at the North Pole is wiggling!',
  draw(){const c=cycle(2.4),pop=Math.max(0,Math.sin(Math.min(1,c/.6)*Math.PI));const [x,y]=F.S(.307,.6685,2);const es=F.sc*ES;
    elf(.307,.6685-pop*.004,2,'peek',1,{s:1});const lx=x,ly=y-es*.38-pop*es*.4;F.g.save();F.g.translate(lx,ly);F.g.rotate(-.35-pop*.4);
    inked(g=>{g.fillStyle='#4f8fb8';g.beginPath();g.rect(-es*.2,-es*.06,es*.4,es*.08)},Math.max(.8,es*.015));F.g.fillStyle='#d9343a';F.g.fillRect(-es*.03,-es*.06,es*.06,es*.08);bow(0,-es*.07,es*.12);F.g.restore()}},
20:{door:true,find:'You found the elf! He was hiding behind today’s door.',hint:'Open today’s door to find him.'},
21:{find:'He’s abseiling down the Toy Workshop on a long ribbon!',hint:'Someone is hanging around the Toy Workshop.',
  draw(){const A=F.S(.403,.448,2);const c=cycle(2.6),b=Math.abs(Math.sin(c/2.6*Math.PI));const yy=.488+b*.022,xx=.403+Math.sin(c/2.6*TAU)*.003;const [x,y]=F.S(xx,yy,2);
    F.g.strokeStyle='#d9343a';F.g.lineWidth=Math.max(1.4,F.sc*1.2);F.g.beginPath();F.g.moveTo(A[0],A[1]);F.g.lineTo(x,y);F.g.stroke();bow(A[0],A[1],F.sc*4);
    const es=F.sc*ES*.85;F.g.save();F.g.translate(x,y);F.g.rotate(-.35);drawElf(F.g,0,0,es,'hang',1,F.T,H.elf.happy,{still:1});F.g.restore();H.elf.hit={x:x+es*.15,y:y+es*.45,r:Math.max(24,es*.5)}}},
22:{find:'He wrote HI in the snow with his footprints!',hint:'Follow the tiny footprints in the town square!',
  draw(){footprintsHI(.55,.64,1);elf(.6105,.684,1,'stand',-1,{arms:'wave',s:.85})}},
23:{find:'He’s trying out for Santa’s reindeer team, with antlers made of twigs!',hint:'One of the reindeer at the North Pole is looking very small.',
  draw(){elf(.718,.453,2,'sit',1,{antlers:1,s:.85})}},
24:{door:true,find:'You found the elf and the bearded dragon! They’re all packed to ride home with Santa tonight.',hint:'It’s Christmas Eve! He’s waiting behind today’s door.'}};

/* ---------- the bearded dragon, day by day ---------- */
const DRAGON={
1:{find:'He’s basking under the street lamp like it’s his very own heat lamp.',hint:'He found the warmest light in town.',
  draw(){const L=F.S(.5065,.632,1),[x,y]=F.S(.521,.744,1);F.g.globalCompositeOperation='lighter';puff(x,y-F.sc*6,F.sc*22,.25,'255,214,140');F.g.globalCompositeOperation='source-over';
    const c=cycle(6);dragon(.521,.744,1,-1,{sleep:c<5,noBob:1})}},
2:{find:'He was hiding under the snowman’s hat!',hint:'Someone is using the snowman’s top hat as a house.',
  draw(){const L=window.SNOWPATCH?SNOWPATCH.hatLift/1536:0; // the living snowman (snowpatch.js) tips his hat: the dragon is under it, waving
    if(L>.002){dragon(.2768,.8125,1,1,{s:.7,wave:1})}
    else{const [x,y]=F.S(.2715,.8105,1);const s=F.sc;F.g.save();F.g.translate(x,y);F.g.rotate(Math.sin(F.T*1.7)*.18);inked(g=>{g.fillStyle='#dca55c';g.beginPath();g.moveTo(-s*.9,0);g.quadraticCurveTo(-s*1.2,s*4,s*.2,s*8.5);g.quadraticCurveTo(-s*.2,s*4,s*.9,0);g.closePath()},Math.max(.6,s*.3));
      F.g.strokeStyle='#9e6129';F.g.lineWidth=Math.max(.6,s*.35);for(let i=1;i<4;i++){F.g.beginPath();F.g.moveTo(-s*(.9-i*.12),s*i*1.8);F.g.lineTo(s*(.7-i*.12),s*i*1.8+s*.3);F.g.stroke()}F.g.restore();
      const [hx,hy]=F.S(.2768,.806,1);H.dragon.hit={x:hx,y:hy,r:Math.max(26,F.sc*14)}}}},
3:{find:'That’s no toy dinosaur, that’s our bearded dragon!',hint:'That’s no toy dinosaur in the toy shop window.',
  draw(){const [x,y]=dragon(.6765,.5465,1,-1,{s:.62,noBob:1,noBlink:1,clip:clipRect(.6555,.502,.6825,.5475,1)});glass(.6555,.502,.6825,.5475,1);const s=F.sc;tag(x-s*3,y-s*9,s*7,'$5',Math.sin(F.T*1.5)*.2)}},
4:{find:'He climbed up the church tower to wave hello!',hint:'Someone is waving from up high. Wave back!',
  draw(){dragon(.3215,.2225,1,1,{s:.75,wave:1})}},
5:{find:'He’s belly-down on the warm bakery chimney. Best heated rock in town!',hint:'The warmest rock in town is on a rooftop.',
  draw(){dragon(.4486,.3265,1,1,{s:.75,sleep:cycle(7)<6,noShadow:1})}},
6:{find:'Beach day! Well… ice day. He’s sunbathing on the pond in his sunglasses.',hint:'He thinks the frozen pond is a beach.',
  draw(){const [x,y]=F.S(.405,.722,1);const s=F.sc;F.g.save();F.g.translate(x-s*2,y);F.g.scale(1,.42);[0,1,2,3,4].forEach(i=>{F.g.fillStyle=i%2?'#f4efe6':'#3d8fc4';F.g.fillRect(-s*12+i*s*4.8,-s*6,s*4.8,s*12)});F.g.strokeStyle=INK;F.g.lineWidth=1;F.g.strokeRect(-s*12,-s*6,s*24,s*12);F.g.restore();
    dragon(.405,.722,1,-1,{shades:1,noBob:1,s:.9})}},
7:{find:'He’s chasing a cricket across the bridge. Dinner time!',hint:'Something is hopping near the stream.',
  draw(){const path=[[.488,.8705],[.505,.8635],[.522,.859],[.54,.857],[.555,.8575]];const u=.5+.5*Math.sin(F.T*.35),dir=Math.cos(F.T*.35)>0?1:-1;const at=v=>{const f=clamp(v,0,1)*(path.length-1),i=Math.min(path.length-2,f|0),k=f-i;return[lerp(path[i][0],path[i+1][0],k),lerp(path[i][1],path[i+1][1],k)]};
    const p=at(u),q=at(u+dir*.22);const hop=Math.abs(Math.sin(F.T*5))*F.sc*4;const [cx,cy]=F.S(q[0],q[1],1);const s=F.sc;
    F.g.save();F.g.translate(cx,cy-hop);F.g.scale(dir,1);inked(g=>{g.fillStyle='#4b6a2a';g.beginPath();g.ellipse(0,-s*1.2,s*2.2,s*1.1,0,0,TAU)},Math.max(.6,s*.3));F.g.strokeStyle=INK;F.g.lineWidth=Math.max(.6,s*.35);F.g.beginPath();F.g.moveTo(-s*.5,-s*1.5);F.g.lineTo(-s*2.6,-s*3.5);F.g.lineTo(-s*3.2,-s*.2);F.g.moveTo(s*2,-s*1.6);F.g.lineTo(s*3.6,-s*3.8);F.g.stroke();F.g.restore();
    dragon(p[0],p[1],1,dir,{s:.85,tongue:Math.sin(F.T*4)>.85?.12:0})}},
8:{find:'He found the warmest seat on the train: right in the coal car!',hint:'All aboard the warmest seat on the North Pole Express.',
  draw(){const a=trainAt('coal',[.272,.846]);if(!ride(a,()=>dragon(a.u,a.v,2,1,{s:.85*a.s,rot:a.rot,sleep:cycle(5)<3.5,clip:clipAbove(a.v-.002,2,a.u)})))H.dragon.hit=null}},
9:{find:'He’s warming up by the campfire, puffing out his beard. So cosy!',hint:'Campfires are a dragon’s favourite.',
  draw(){const c=cycle(5),p=c<1.6?Math.sin(c/1.6*Math.PI):0;dragon(.8805,.5655,0,-1,{s:.9,puff:p})}},
10:{find:'He’s having a staring contest with the owl… and he’s winning!',hint:'Who will blink first? Look in the forest trees.',
  draw(){if(typeof owlBlink!=='undefined'&&cycle(5)<.03&&owlBlink<=0)owlBlink=1;dragon(.3505,.2565,0,-1,{s:.8,noBlink:1,lookX:.008})}},
11:{find:'He’s catching snowflakes on his tongue. Yum!',hint:'Someone is having a snowflake snack by the snowman.',
  draw(){const c=cycle(2.5);const fl=c<1.6;const [x,y]=dragon(.3085,.8195,1,1,{s:.8,tongue:c>1.5&&c<1.9?.22:0,tongueAng:-1.2});const s=F.sc;
    if(fl){const k=c/1.6;F.g.fillStyle='#fff';F.g.beginPath();F.g.arc(x+s*8+Math.sin(k*6)*s*2,y-s*30+k*s*20,s*1.3,0,TAU);F.g.fill()}}},
12:{find:'He’s hugging the warm lamp post at the North Pole.',hint:'He’s cuddling the warmest thing at the North Pole.',
  draw(){dragon(.2575,.722,2,1,{rot:-Math.PI/2,s:.8,noShadow:1,sleep:cycle(6)<4.5})}},
13:{find:'One of the presents has a tail! He’s all wrapped up for Christmas.',hint:'One of the presents on Santa’s sleigh has a tail.',
  draw(){const [x,y]=dragon(.339,.6795,2,1,{s:.75,noShadow:1});bow(x-F.sc*1,y-F.sc*4.5,F.sc*4.5);tag(x-F.sc*7,y-F.sc*3,F.sc*6,'Dec 25',-.3)}},
14:{find:'He’s hiding inside one of the ice skates!',hint:'Somebody left their skates by the lake. Check inside!',
  draw(){const c=cycle(4),up=c<.5?c/.5:c<3?1:c<3.5?1-(c-3)/.5:0;dragon(.669,.806-up*.0145,0,1,{rot:-Math.PI/2,s:.65,noShadow:1,clip:clipAbove(.79,0,.669)})}},
15:{find:'That’s not a gingerbread man, that’s a gingerbread dragon!',hint:'Is that a gingerbread man, or a gingerbread lizard?',
  draw(){dragon(.4195,.5305,1,1,{s:.62,ginger:1,noBob:1,noShadow:1,wave:cycle(6)<1.2,clip:clipRect(.4045,.487,.4335,.5315,1)});glass(.4045,.487,.4335,.5315,1)}},
16:{find:'He’s curled around the candy cane pole like an extra stripe!',hint:'The candy cane pole has a new stripe today.',
  draw(){dragon(.5245,.452,2,1,{rot:-Math.PI/2,s:.85,noShadow:1})}},
17:{find:'He’s the chief toy inspector at the Toy Workshop!',hint:'Every toy needs checking. Look at the Toy Workshop.',
  draw(){const [x,y]=dragon(.452,.5065,2,-1,{s:.75,noShadow:1});const s=F.sc;F.g.save();F.g.translate(x-s*8,y-s*6);F.g.rotate(-.2);inked(g=>{g.fillStyle='#a86c3a';g.beginPath();g.rect(-s*2.4,-s*3.2,s*4.8,s*6.4)},Math.max(.6,s*.3));F.g.fillStyle='#fbf3dc';F.g.fillRect(-s*1.8,-s*2.4,s*3.6,s*5);F.g.strokeStyle='#5b8a3a';F.g.lineWidth=Math.max(.6,s*.4);F.g.beginPath();F.g.moveTo(-s*1,-s*.6);F.g.lineTo(-s*.3,s*.2);F.g.lineTo(s*1.1,-s*1.4);F.g.stroke();F.g.restore()}},
18:{find:'He’s sitting on the sled, waiting for someone to give him a push.',hint:'He’s ready to go sledding by the lake.',
  draw(){const c=cycle(3),w=c<.8?Math.sin(c/.8*TAU*2)*.003:0;dragon(.585+w,.7755,0,1,{s:.95,lookX:-.01,noShadow:1})}},
19:{find:'He’s pretending to be an ornament on the big tree!',hint:'One of the ornaments on the big tree has eyes.',
  draw(){const [ax,ay]=F.S(.5265,.47,1);const s=F.sc,a=Math.sin(F.T*1.3)*.15;F.g.save();F.g.translate(ax,ay);F.g.rotate(a);F.g.strokeStyle='#e8c25a';F.g.lineWidth=Math.max(.8,s*.4);F.g.beginPath();F.g.moveTo(0,0);F.g.lineTo(0,s*6);F.g.stroke();
    inked(g=>{g.fillStyle='#e8c25a';g.beginPath();g.rect(-s*1.6,s*5.5,s*3.2,s*2)},Math.max(.6,s*.3));F.g.restore();const bx=ax-Math.sin(a)*s*9,by=ay+Math.cos(a)*s*9;
    F.g.save();F.g.translate(bx,by);F.g.rotate(a+Math.PI/2);dragonDraw(F.g,0,0,s*DS*.8,1,F.T,H.dragon.happy,{tailCurl:1,noShadow:1,noHat:0});F.g.restore();H.dragon.hit={x:bx,y:by+s*3,r:Math.max(24,s*10)}}},
20:{find:'He’s staying warm inside the cabin, pressed up against the window.',hint:'Someone stayed inside where it’s warm. Check the forest cabin.',
  draw(){const c=cycle(5),sl=c<2.5?ease(c/2.5):1-ease((c-2.5)/2.5);dragon(.8095,.4705-sl*.006,0,1,{rot:-Math.PI/2,s:.7,noShadow:1,clip:clipRect(.8048,.4355,.8175,.4695,0)});glass(.8048,.4355,.8175,.4695,0)}},
21:{find:'That Santa hat in the snowdrift has a dragon under it!',hint:'That’s a funny place for a Santa hat.',
  draw(){const [x,y]=F.S(.578,.664,1);const s=F.sc,w=cycle(3)<.8?Math.sin(F.T*18)*.2:0;snowMound(x,y,s*16,s*8);santaHat(x+s*1,y-s*8,s*24,w-.1);
    F.g.save();F.g.translate(x+s*15,y-s*1);F.g.rotate(Math.sin(F.T*3)*.3);inked(g=>{g.fillStyle='#dca55c';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*3,-s*2,s*4.5,-s*.3);g.quadraticCurveTo(s*3,-s*1,0,s*1.2);g.closePath()},Math.max(.6,s*.3));F.g.restore();H.dragon.hit={x,y:y-s*5,r:Math.max(26,s*14)}}},
22:{find:'He’s framed in the middle of a door wreath, like a picture!',hint:'Check the wreaths on the front doors.',
  draw(){const [cx,cy]=F.S(.1325,.7845,1);const r=F.sc*4.2;dragon(.129,.7892,1,1,{s:.62,noShadow:1,noBob:1,clip:g=>{g.beginPath();g.arc(cx,cy,r,0,TAU);g.clip()}})}},
23:{find:'Whoosh! He’s sledding down the church roof on a cookie tray!',hint:'Whoosh! Look at the church roof.',
  draw(){const c=cycle(4.5);const k=clamp(c/1.6,0,1),e=k*k;const x=lerp(.248,.258,e),y=lerp(.276,.309,e);const a=c>3.8?Math.max(0,(4.5-c)/.7):c<.3?c/.3:1;
    F.g.save();F.g.globalAlpha=a;const [qx,qy]=F.S(x,y,1);const s=F.sc;inked(g=>{g.fillStyle='#b9c0c8';g.beginPath();g.ellipse(qx,qy,s*9,s*2,.15,0,TAU)},Math.max(.6,s*.3));dragon(x,y-.002,1,1,{s:.8,noShadow:1,wave:k>=1});F.g.restore();
    if(k<1&&k>.05)puff(qx-s*9,qy,s*(4+k*4),.5)}},
24:{door:true,find:'You found them both! They’re ready for Christmas.',hint:'It’s Christmas Eve! He’s behind today’s door with the elf.'}};

/* ---------- small helpers that need the scene ---------- */
function wind(x,y,k){const g=F.g;const [qx,qy]=F.S(x,y,k);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=Math.max(1,F.sc*.6);for(let i=0;i<3;i++){const q=(F.T*1.5+i/3)%1;const yy=qy+i*F.sc*5,xx=qx+q*F.sc*20;g.globalAlpha=Math.sin(q*Math.PI);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+F.sc*10,yy);g.stroke()}g.globalAlpha=1}
// the North Pole train may drive around (train.js): ride along if it tells us where its roof and coal are
function trainAt(part,fallback){try{if(window.TRAIN&&TRAIN.anchor){const a=TRAIN.anchor(part);if(a)return{u:a.u,v:a.v,rot:a.angle||0,vis:a.visible===undefined?1:a.visible,s:a.scale||1}}}catch(e){}return{u:fallback[0],v:fallback[1],rot:0,vis:1,s:1}}
function ride(a,fn){if(a.vis<=.01){return false}F.g.save();F.g.globalAlpha*=a.vis;fn();F.g.restore();return true}
function footprintsHI(x0,y0,k){const g=F.g,s=F.sc;const pts=[];const H1=[[0,0],[0,1]],H2=[[0,.5],[.6,.5]],H3=[[.6,0],[.6,1]],I1=[[1,0],[1,1]];
  const seg=(a,b,n)=>{for(let i=0;i<=n;i++)pts.push([lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)])};seg(...H1,7);seg(...H2,4);seg(...H3,7);seg(...I1,7);
  g.fillStyle='rgba(90,110,150,.7)';pts.forEach(([u,v],i)=>{const [px,py]=F.S(x0+u*.032,y0+v*.04,k);const side=i%2?1:-1;g.beginPath();g.ellipse(px+side*s*.9,py,s*1.2,s*.75,0,0,TAU);g.fill()});
  for(let i=0;i<8;i++){const u=1+i*.25,v=1+i*.06;const [px,py]=F.S(x0+u*.032*.9+.003,y0+v*.04,k);g.beginPath();g.ellipse(px+(i%2?1:-1)*s*.9,py,s*1.2,s*.75,0,0,TAU);g.fill()}}

/* ---------- the page hooks ---------- */
window.HIDES={ELF,DRAGON,_H:H,
  frame(g,toScreen,sc,T,dt){F={g,S:toScreen,sc,T,dt};const d=day();
    for(const who of['dragon','elf']){const h=H[who];h.hit=null;if(h.happy>0)h.happy=Math.max(0,h.happy-dt);const spot=(who==='elf'?ELF:DRAGON)[d];if(spot&&!spot.door&&spot.draw){g.save();try{spot.draw()}catch(e){console.warn(who,d,e)}g.restore()}}},
  tap(sx,sy){const d=day();for(const who of['elf','dragon']){const h=H[who];if(h.hit&&Math.hypot(sx-h.hit.x,sy-h.hit.y)<h.hit.r){if(h.happy>0)return' ';h.happy=2.3;const spot=(who==='elf'?ELF:DRAGON)[d];if(who==='elf'&&d===11)try{[523,659,784].forEach((f,i)=>tone(f,i*.25,1.6,.07))}catch(e){}return spot.find}}return''},
  hint(who){const d=day();return((who==='elf'?ELF:DRAGON)[d]||{}).hint||''},
  inDoor(d){return!!(ELF[d]&&ELF[d].door)},
  drawDoor(c,t){const d=day();if(d===24){drawElf(c,92,232,300,'peek',1,t,H.elf.happy);dragonDraw(c,168,236,150,-1,t,H.dragon.happy,{wave:1,noShadow:1})}else drawElf(c,120,232,330,'peek',1,t,H.elf.happy)},
  foundDoor(){H.elf.happy=2.3;if(day()===24)H.dragon.happy=2.3;return ELF[day()].find}};
// keep the old table in step, for anything that still reads it
if(window.ELF_SPOTS)for(let d=1;d<=24;d++)if(ELF[d].door)ELF_SPOTS[d]='door';
})();
