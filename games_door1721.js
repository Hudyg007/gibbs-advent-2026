/* Doors 17 and 21, built by the forest thread. Each is its own storybook vector world (no village paintings).
   17 Decorate the Tree: a cosy cabin corner at night; hang decorations, then switch the lights on for the reveal.
   21 Stocking Slingshot: a fireplace; pull back to fling presents into swinging stockings, mind the cat. */
(function(){
const {rnd,pick,sfx,star5,text,title,Fx,readyGo}=GKIT;const R=Math.random;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,TAU=PI*2;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeOut=t=>1-(1-t)*(1-t);
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const T2=(f,t,d,v,ty)=>{try{tone(f,t,d,v,ty)}catch(e){}};
const noise=(dur,v,type,freq)=>{try{const a=typeof audio==='function'&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const k=1-i/n;d[i]=(R()*2-1)*k*k}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}};
function rr(ctx,x,y,w,h,r){w=Math.max(0,w);h=Math.max(0,h);r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const FONT='Fredoka, "Trebuchet MS", sans-serif';
/* speech bubble with a tail pointing down-left or down-right at (x,y) */
function bubble(ctx,x,y,t,fs,a=1,side=1){if(a<=0||!t)return;ctx.save();ctx.globalAlpha=a;ctx.font=`600 ${fs}px ${FONT}`;const tw=ctx.measureText(t).width,pw=tw+fs*1.2,ph=fs*1.8;
  const bx=side>0?x-fs*.8:x-pw+fs*.8,by=y-ph-fs*.7;ctx.fillStyle='rgba(255,252,242,.97)';ctx.strokeStyle='#5a3a22';ctx.lineWidth=Math.max(1.5,fs*.09);rr(ctx,bx,by,pw,ph,ph/2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-fs*.35*side,by+ph-1);ctx.lineTo(x,y);ctx.lineTo(x+fs*.45*side,by+ph-1);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillRect(Math.min(x-fs*.3*side,x+fs*.4*side)+1,by+ph-ctx.lineWidth*1.2,fs*.7,ctx.lineWidth*1.6);
  ctx.fillStyle='#4a2a14';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,bx+pw/2,by+ph/2+fs*.05);ctx.restore()}
/* a pill button drawn in the world */
function pill(ctx,x,y,w,h,label,fs,col,hot){ctx.save();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,hot?'#fff6d6':col[0]);g.addColorStop(1,col[1]);
  ctx.shadowColor='rgba(40,20,10,.35)';ctx.shadowBlur=h*.25;ctx.shadowOffsetY=h*.08;rr(ctx,x,y,w,h,h/2);ctx.fillStyle=g;ctx.fill();ctx.shadowColor='transparent';
  ctx.lineWidth=Math.max(1.5,h*.06);ctx.strokeStyle=hot?'#fff':'rgba(60,30,12,.6)';ctx.stroke();ctx.font=`600 ${fs}px ${FONT}`;ctx.fillStyle=col[2]||'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x+w/2,y+h/2+fs*.04);ctx.restore()}
/* layout helper: a fixed world (wide or tall) scaled into the canvas, with the room painted out to the edges */
function fitter(C){const o={W:1000,H:640,u:1,ox:0,oy:0,tall:false};o.fit=()=>{const w=C.w,h=C.h;o.tall=h>w*1.08;o.W=o.tall?640:1000;o.H=o.tall?Math.round(clamp(640*h/Math.max(1,w),960,1240)):640;o.u=Math.min(w/o.W,h/o.H);o.ox=(w-o.W*o.u)/2;o.oy=(h-o.H*o.u)/2};
  o.toW=(sx,sy)=>[(sx-o.ox)/o.u,(sy-o.oy)/o.u];return o}

/* ======================================================================
   Door 17: Decorate the Tree
   ====================================================================== */
const BAUBLES=[['#d0283a','#ff8a8a'],['#e3a72f','#fff0a8'],['#2f6fd0','#9cc8ff'],['#c5ced9','#ffffff'],['#2c9257','#9ff0bf'],['#8a4fc8','#e2c2ff']];
const KINDS=[{k:'ball',c:0,label:'Red bauble'},{k:'ball',c:1,label:'Gold bauble'},{k:'ball',c:2,label:'Blue bauble'},{k:'ball',c:3,label:'Silver bauble'},{k:'ball',c:5,label:'Purple bauble'},
  {k:'cane',label:'Candy cane'},{k:'ginger',label:'Gingerbread'},{k:'bell',label:'Bell'},{k:'bow',label:'Bow'},{k:'flake',label:'Snowflake'},
  {k:'lights',label:'Fairy lights'},{k:'tinsel',label:'Tinsel'},{k:'star',label:'Star'},{k:'undo',label:'Undo'},{k:'go',label:'All done? Lights on!'}];
const LCOL=['#ff4b55','#ffd23f','#4fd1ff','#7dff8a','#ff8be0','#ffa53f'];
function drawDeco(ctx,d,s,lit,T){ // centred at 0,0 hanging point at top; s = size
  ctx.lineJoin='round';ctx.lineCap='round';const ink='#3b2414';
  if(d.k==='ball'){const [c0,c1]=BAUBLES[d.c];ctx.strokeStyle='#8a6a30';ctx.lineWidth=s*.06;ctx.beginPath();ctx.moveTo(0,-s*.1);ctx.lineTo(0,s*.12);ctx.stroke();
    const cy=s*.62,r=s*.42;const g=ctx.createRadialGradient(-r*.35,cy-r*.4,r*.1,0,cy,r);g.addColorStop(0,c1);g.addColorStop(.45,c0);g.addColorStop(1,shadeHex(c0,-.45));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,cy,r,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=s*.05;ctx.beginPath();ctx.arc(0,cy,r*.72,PI*.15,PI*.5);ctx.stroke();
    if(d.c%2===0){ctx.strokeStyle='rgba(255,240,200,.75)';ctx.lineWidth=s*.07;ctx.beginPath();ctx.ellipse(0,cy,r*.98,r*.25,0,0,PI);ctx.stroke()}
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(-r*.38,cy-r*.42,r*.18,r*.11,-.6,0,TAU);ctx.fill();
    if(lit){ctx.fillStyle=`rgba(255,240,200,${.35+.3*Math.sin(T*3+d.ph)})`;star5(ctx,-r*.35,cy-r*.45,r*.28);ctx.fill()}
    ctx.fillStyle='#d9b45a';rr(ctx,-s*.12,s*.12,s*.24,s*.12,s*.03);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.035;ctx.stroke();ctx.beginPath();ctx.arc(0,cy,r,0,TAU);ctx.stroke()}
  else if(d.k==='cane'){ctx.save();ctx.translate(0,s*.1);const p=new Path2D();p.moveTo(s*.12,s*.95);p.lineTo(s*.12,s*.3);p.arc(-s*.1,s*.3,s*.22,0,PI,true);
    ctx.strokeStyle=ink;ctx.lineWidth=s*.24;ctx.stroke(p);ctx.strokeStyle='#fffaf0';ctx.lineWidth=s*.17;ctx.stroke(p);ctx.setLineDash([s*.1,s*.1]);ctx.strokeStyle='#d6283a';ctx.stroke(p);ctx.setLineDash([]);ctx.restore()}
  else if(d.k==='ginger'){ctx.save();ctx.translate(0,s*.55);const b='#b86a2c';ctx.fillStyle=b;ctx.strokeStyle=ink;ctx.lineWidth=s*.04;
    const P=new Path2D();P.arc(0,-s*.3,s*.17,0,TAU);P.ellipse(0,s*.05,s*.2,s*.26,0,0,TAU);P.ellipse(-s*.24,-s*.04,s*.15,s*.07,-.4,0,TAU);P.ellipse(s*.24,-s*.04,s*.15,s*.07,.4,0,TAU);P.ellipse(-s*.12,s*.3,s*.08,s*.15,.3,0,TAU);P.ellipse(s*.12,s*.3,s*.08,s*.15,-.3,0,TAU);
    ctx.fill(P);ctx.strokeStyle='#fff';ctx.lineWidth=s*.035;ctx.beginPath();ctx.moveTo(-s*.08,-s*.26);ctx.quadraticCurveTo(0,-s*.2,s*.08,-s*.26);ctx.stroke();
    ctx.fillStyle='#fff';[[-.06,-.34],[.06,-.34]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x*s,y*s,s*.025,0,TAU);ctx.fill()});
    ctx.fillStyle='#d6283a';[0,.1].forEach(y=>{ctx.beginPath();ctx.arc(0,y*s,s*.035,0,TAU);ctx.fill()});ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(-s*.33,-s*.06);ctx.lineTo(-s*.28,-s*.02);ctx.moveTo(s*.33,-s*.06);ctx.lineTo(s*.28,-s*.02);ctx.stroke();ctx.restore();
    ctx.strokeStyle='#c22';ctx.lineWidth=s*.04;ctx.beginPath();ctx.moveTo(0,-s*.05);ctx.lineTo(0,s*.12);ctx.stroke()}
  else if(d.k==='bell'){ctx.save();ctx.translate(0,s*.15);const g=ctx.createLinearGradient(-s*.35,0,s*.35,0);g.addColorStop(0,'#a8741c');g.addColorStop(.4,'#ffe28a');g.addColorStop(1,'#b07a1e');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(-s*.08,0);ctx.quadraticCurveTo(-s*.3,s*.05,-s*.3,s*.45);ctx.quadraticCurveTo(-s*.32,s*.62,-s*.42,s*.7);ctx.lineTo(s*.42,s*.7);ctx.quadraticCurveTo(s*.32,s*.62,s*.3,s*.45);ctx.quadraticCurveTo(s*.3,s*.05,s*.08,0);ctx.closePath();ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.04;ctx.stroke();
    ctx.fillStyle='#7a4e10';ctx.beginPath();ctx.arc(Math.sin(T*4+d.ph)*s*.05,s*.74,s*.08,0,TAU);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.ellipse(-s*.12,s*.02,s*.14,s*.07,.4,0,TAU);ctx.ellipse(s*.12,s*.02,s*.14,s*.07,-.4,0,TAU);ctx.fill();ctx.restore()}
  else if(d.k==='bow'){ctx.save();ctx.translate(0,s*.4);ctx.fillStyle='#d6283a';ctx.strokeStyle=ink;ctx.lineWidth=s*.04;
    const P=new Path2D();P.moveTo(0,0);P.bezierCurveTo(-s*.5,-s*.4,-s*.55,s*.25,0,0);P.moveTo(0,0);P.bezierCurveTo(s*.5,-s*.4,s*.55,s*.25,0,0);P.moveTo(-s*.03,0);P.lineTo(-s*.2,s*.45);P.lineTo(-s*.08,s*.4);P.lineTo(-s*.02,s*.05);P.moveTo(s*.03,0);P.lineTo(s*.2,s*.45);P.lineTo(s*.08,s*.4);P.lineTo(s*.02,s*.05);
    ctx.fill(P);ctx.stroke(P);ctx.fillStyle='#ff6670';ctx.beginPath();ctx.arc(0,0,s*.09,0,TAU);ctx.fill();ctx.stroke();ctx.restore()}
  else if(d.k==='flake'){ctx.save();ctx.translate(0,s*.5);ctx.rotate(Math.sin(T*.8+d.ph)*.2);ctx.strokeStyle=ink;ctx.lineWidth=s*.11;
    const arms=()=>{for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-s*.42);ctx.moveTo(0,-s*.25);ctx.lineTo(-s*.12,-s*.36);ctx.moveTo(0,-s*.25);ctx.lineTo(s*.12,-s*.36);ctx.stroke();ctx.restore()}};
    arms();ctx.strokeStyle=lit?'#ffffff':'#e8f4ff';ctx.lineWidth=s*.06;arms();ctx.restore()}
  else if(d.k==='star'){ctx.save();ctx.translate(0,0);const r=s*.62;if(lit){const g=ctx.createRadialGradient(0,0,0,0,0,r*3.2);g.addColorStop(0,'rgba(255,240,170,.9)');g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.fillRect(-r*3.2,-r*3.2,r*6.4,r*6.4);
      ctx.strokeStyle='rgba(255,240,180,.5)';ctx.lineWidth=s*.05;for(let i=0;i<12;i++){const a=i/12*TAU+T*.4,L=r*(1.8+.5*Math.sin(T*3+i));ctx.beginPath();ctx.moveTo(Math.cos(a)*r*1.1,Math.sin(a)*r*1.1);ctx.lineTo(Math.cos(a)*L,Math.sin(a)*L);ctx.stroke()}}
    const g=ctx.createRadialGradient(-r*.2,-r*.25,0,0,0,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#d18a10');ctx.fillStyle=g;star5(ctx,0,0,r);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.05;ctx.stroke();ctx.restore()}}
function shadeHex(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}
/* the bare fir, painted once into a cache */
function paintFir(W,H,d){const c=document.createElement('canvas');c.width=Math.ceil(W*d);c.height=Math.ceil(H*d);const x=c.getContext('2d');x.scale(d,d);const rn=seeded(17);const cx=W/2;
  x.lineJoin='round';x.lineCap='round';const tiers=6;
  for(let i=tiers-1;i>=0;i--){const t0=i/tiers,y0=H*(.02+t0*.74),y1=H*(.2+t0*.74)+H*.06,hw=W*(.1+(i+1)/tiers*.4);
    const p=new Path2D();p.moveTo(cx,y0);p.quadraticCurveTo(cx+hw*.45,y0+(y1-y0)*.45,cx+hw,y1);const n=Math.max(4,Math.round(hw/(W*.055)));
    for(let k=0;k<n;k++){const xa=cx+hw-2*hw*k/n,xb=cx+hw-2*hw*(k+1)/n;p.quadraticCurveTo((xa+xb)/2,y1+H*.03,xb,y1-(k<n-1?H*.012:0))}
    p.quadraticCurveTo(cx-hw*.45,y0+(y1-y0)*.45,cx,y0);p.closePath();
    const g=x.createLinearGradient(cx-hw,0,cx+hw,0);g.addColorStop(0,'#173a2c');g.addColorStop(.45,'#2f6a4c');g.addColorStop(.62,'#3d7d5a');g.addColorStop(1,'#14301f');x.fillStyle=g;x.fill(p);
    x.save();x.clip(p);const sh=x.createLinearGradient(0,y0,0,y1+H*.03);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.7,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(5,18,12,.45)');x.fillStyle=sh;x.fillRect(cx-hw,y0,hw*2,y1-y0+H*.05);
    for(let k=0;k<hw*1.6;k++){const px=cx+(rn()*2-1)*hw,py=y0+rn()*(y1-y0+H*.03),L=W*(.015+rn()*.02),a=PI/2+(px-cx)/hw*.95+(rn()-.5)*.5;x.strokeStyle=rn()<.55?'rgba(110,170,120,.5)':'rgba(8,26,18,.5)';x.lineWidth=Math.max(1,W*.005);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*L,py+Math.sin(a)*L);x.stroke()}
    x.restore();x.strokeStyle='rgba(18,34,24,.9)';x.lineWidth=Math.max(1.2,W*.006);x.stroke(p)}
  return c}
/* x half-width of the tree at height y (world), for "is this on a branch?" */
function firHalf(g,y){const t=(y-g.top)/g.H;if(t<.05||t>.9)return 0;return g.W*(.06+t*.48)}

GAMES[17]={title:'Decorate the Tree',type:'Creative',icon:'tree',startLabel:'Start decorating',againLabel:'Decorate again',
 how:'A bare tree is waiting in the cabin by the window. Pick a decoration from the box at the bottom, then tap the tree to hang it. Take turns, one each! Drape fairy lights and tinsel, put the star on top, then press <b>Lights on!</b> for the big reveal. (On a remote: arrows move, OK hangs; go down to the box to choose.)',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),L=fitter(C);
  let T=0,sel=0,decos=[],cursor=null,keyMode=false,hover=null,state='play',rt=0,turnCount=0,shake=0;
  const robin={say:'Let’s make it sparkle!',sayT:3,hop:0,tilt:0,blink:0};const say=(t,d=2.6)=>{robin.say=t;robin.sayT=d;robin.hop=1};
  const snow=[];for(let i=0;i<70;i++)snow.push({x:R(),y:R(),s:rnd(.6,1.6),p:R()*6});
  let firCache=null;
  // geometry for the current layout (world units)
  const G=()=>{if(L.tall){const big=L.H>=1100,ph=big?300:200,py=L.H-ph-16,TH=big?630:540,TW=big?480:420,potY=py-55,top=potY-TH;return{cx:320,top,W:TW,H:TH,potY,win:[430,Math.max(40,top-110),190,230],floor:potY+10,pal:{x:20,y:py,w:600,h:ph,cols:big?5:8},btnY:20}}
                    return{cx:400,top:40,W:380,H:430,potY:470,win:[680,60,250,270],floor:480,pal:{x:20,y:510,w:960,h:118,cols:15},btnY:20}};
  const slots=()=>{const g=G(),p=g.pal,n=KINDS.length,cols=p.cols,rows=Math.ceil(n/cols),sw=p.w/cols,sh=p.h/rows;return KINDS.map((k,i)=>({x:p.x+(i%cols)*sw+sw/2,y:p.y+Math.floor(i/cols)*sh+sh/2,r:Math.min(sw,sh)*.42}))};
  const onTree=(x,y)=>{const g=G();const hw=firHalf(g,y);return hw>0&&Math.abs(x-g.cx)<hw*.95};
  /* hanging things */
  function hang(x,y,fromX,fromY){const k=KINDS[sel],g=G();
    if(k.k==='undo'){if(decos.length){decos.pop();sfx.tick();say('Oops, back in the box!',1.6)}return}
    if(k.k==='go'){reveal();return}
    if(k.k==='star'){decos=decos.filter(d=>d.k!=='star');decos.push({k:'star',x:g.cx,y:g.top+6,t:0,fx:fromX,fy:fromY,ph:R()*6});if(!(window.SFXB&&SFXB.play('12C')))sfx.win();say('A star on top! Perfect!');fx.add(g.cx,g.top,'★','#ffe68a');shake=.3;turn();return}
    if(!onTree(x,y)){say(pick(['Try on the branches!','Pop it on the tree!','Not on the wall, silly!']),1.8);if(!(window.SFXB&&SFXB.play('12D')))sfx.bad();return}
    if(k.k==='lights'||k.k==='tinsel'){const hw=firHalf(g,y)*.98;decos.push({k:k.k,x:g.cx,y,hw,t:0,ph:R()*6,fx:fromX,fy:fromY});if(!(window.SFXB&&SFXB.play('12B')))sfx.note(k.k==='lights'?988:740,.5);say(k.k==='lights'?pick(['Ooh, lights!','Twinkly!','Wait till they’re on!']):pick(['Shiny tinsel!','So sparkly!']));turn();return}
    decos.push({k:k.k,c:k.c,x,y,t:0,ph:R()*6,fx:fromX,fy:fromY,s:rnd(.92,1.08)});if(!(window.SFXB&&SFXB.play('12A',1,.92+Math.random()*.16)))sfx.pop();
    if(R()<.45)say(pick(['Lovely!','Ooh, nice one!','Beautiful!','Higher! Lower! Just right!','That’s my favourite!','Tweet tweet!']),1.8);turn()}
  function turn(){turnCount++;if(turnCount%3===0&&state==='play')setTimeout(()=>say('Next decorator’s turn!',2.2),700)}
  function reveal(){if(state!=='play')return;const g=G();
    const have=decos.filter(d=>d.k==='lights');if(have.length<3){let added=0;[.3,.5,.7,.4,.6].forEach(t=>{const y=g.top+g.H*t;if(have.length+added<3&&!decos.some(d=>(d.k==='lights'||d.k==='tinsel')&&Math.abs(d.y-y)<g.H*.07)){decos.unshift({k:'lights',x:g.cx,y,hw:firHalf(g,y)*.98,t:1,ph:R()*6});added++}});if(added)say(have.length?'I added a few more lights!':'I strung some lights for you!',2.4)}
    state='reveal';rt=0;sfx.win();keyMode=false}
  /* input */
  const hitBtn=(x,y)=>{if(state!=='lit')return null;const b=btns();return b.find(o=>x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h)};
  const btns=()=>{const g=G(),w=L.tall?260:240,h=56,cx=g.cx,y=L.tall?g.potY+100:g.potY+50;return[{x:L.W/2-w-10,y,w,h,label:'Keep decorating',act:()=>{state='play';say('More sparkle!');}},{x:L.W/2+10,y,w,h,label:'All done!',act:finish}]};
  function finish(){const n=decos.length;api.end({stars:3,title:'What a beautiful tree!',text:`Your family hung <b>${n}</b> decoration${n===1?'':'s'}. Take a photo of the screen to remember it!`})}
  api.on(C.c,'pointermove',e=>{const [x,y]=L.toW(...C.pos(e));hover=[x,y];keyMode=false});
  api.on(C.c,'pointerleave',()=>{hover=null});
  api.on(C.c,'pointerdown',e=>{const [x,y]=L.toW(...C.pos(e));keyMode=false;
    if(state==='lit'){const b=hitBtn(x,y);if(b){sfx.tick();b.act()}return}
    if(state!=='play')return;
    const s=slots(),i=s.findIndex(o=>Math.hypot(x-o.x,y-o.y)<o.r*1.15);
    if(i>=0){sel=i;sfx.tick();if(KINDS[i].k==='undo'||KINDS[i].k==='go')hang(x,y);else{robin.tilt=1;}return}
    const so=s[sel];hang(x,y,so.x,so.y)});
  api.key((e,down)=>{if(!down)return false;const k=e.key;const g=G();
    if(state==='lit'){if(k==='ArrowLeft'||k==='ArrowRight'){litSel=k==='ArrowLeft'?0:1;return true}if(k==='Enter'||k===' '){btns()[litSel].act();return true}return false}
    if(state!=='play')return false;
    if(!cursor)cursor={x:g.cx,y:g.top+g.H*.5,inPal:false};keyMode=true;
    const step=L.tall?26:22;
    if(cursor.inPal){const n=KINDS.length,cols=G().pal.cols;
      if(k==='ArrowLeft'){sel=(sel+n-1)%n;sfx.tick();return true}if(k==='ArrowRight'){sel=(sel+1)%n;sfx.tick();return true}
      if(k==='ArrowUp'){if(sel>=cols)sel-=cols;else cursor.inPal=false;sfx.tick();return true}
      if(k==='ArrowDown'){if(sel+cols<n)sel+=cols;sfx.tick();return true}
      if(k==='Enter'||k===' '){if(KINDS[sel].k==='undo'||KINDS[sel].k==='go')hang(0,0);else{cursor.inPal=false;sfx.tick()}return true}return false}
    if(k==='ArrowLeft'){cursor.x-=step;return true}if(k==='ArrowRight'){cursor.x+=step;return true}if(k==='ArrowUp'){cursor.y-=step;return true}
    if(k==='ArrowDown'){if(cursor.y+step>g.potY){cursor.inPal=true;sfx.tick()}else cursor.y+=step;return true}
    if(k==='Enter'||k===' '){const so=slots()[sel];hang(cursor.x,cursor.y,so.x,so.y);return true}
    if(k==='Backspace'||k==='u'){sel=KINDS.findIndex(o=>o.k==='undo');hang(0,0);return true}
    return false});
  let litSel=1;
  /* ---------- painters ---------- */
  function room(t){const w=C.w,h=C.h,g=G(),u=L.u,fy=L.oy+g.floor*u;
    // wallpaper
    const wg=ctx.createLinearGradient(0,0,0,fy);wg.addColorStop(0,'#5b2a2a');wg.addColorStop(1,'#7a3a32');ctx.fillStyle=wg;ctx.fillRect(0,0,w,fy);
    ctx.fillStyle='rgba(255,220,170,.06)';const sw=26*u;for(let x=((L.ox%(sw*2))-sw*2);x<w;x+=sw*2)ctx.fillRect(x,0,sw,fy);
    ctx.fillStyle='rgba(255,215,150,.13)';for(let yy=40*u;yy<fy-60*u;yy+=70*u)for(let x=((L.ox%(sw*2))-sw*2)+sw*1.5;x<w;x+=sw*2){ctx.beginPath();ctx.arc(x,yy+((x/sw)%2)*35*u,3*u,0,TAU);ctx.fill()}
    // wainscot
    const wy=fy-90*u;const pg=ctx.createLinearGradient(0,wy,0,fy);pg.addColorStop(0,'#6e4426');pg.addColorStop(1,'#4a2b16');ctx.fillStyle=pg;ctx.fillRect(0,wy,w,fy-wy);
    ctx.fillStyle='#8a5a32';ctx.fillRect(0,wy-6*u,w,8*u);ctx.strokeStyle='rgba(30,14,6,.35)';ctx.lineWidth=2*u;for(let x=((L.ox%(110*u))-110*u);x<w;x+=110*u){rr(ctx,x+10*u,wy+14*u,90*u,fy-wy-26*u,6*u);ctx.stroke()}
    // floor
    const flg=ctx.createLinearGradient(0,fy,0,h);flg.addColorStop(0,'#7a4a26');flg.addColorStop(1,'#3e2210');ctx.fillStyle=flg;ctx.fillRect(0,fy,w,h-fy);
    ctx.strokeStyle='rgba(30,12,4,.35)';ctx.lineWidth=1.5*u;for(let i=1;i<9;i++){const yy=fy+(h-fy)*Math.pow(i/9,1.4);ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}
    // warm lamp glow from the left
    const lg=ctx.createRadialGradient(L.ox+60*u,L.oy+140*u,0,L.ox+60*u,L.oy+140*u,520*u);lg.addColorStop(0,'rgba(255,200,120,.28)');lg.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,w,h)}
  function windowW(t){const g=G(),[x,y,ww,hh]=g.win;ctx.save();
    // night outside
    ctx.save();rr(ctx,x,y,ww,hh,10);ctx.clip();const sg=ctx.createLinearGradient(0,y,0,y+hh);sg.addColorStop(0,'#0c1638');sg.addColorStop(1,'#33467e');ctx.fillStyle=sg;ctx.fillRect(x,y,ww,hh);
    const r=seeded(5);for(let i=0;i<40;i++){ctx.fillStyle=`rgba(255,250,230,${.3+.5*Math.abs(Math.sin(t*1.5+i))*r()})`;ctx.fillRect(x+r()*ww,y+r()*hh*.6,1.6,1.6)}
    ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(x+ww*.75,y+hh*.22,hh*.07,0,TAU);ctx.fill();ctx.fillStyle='#22346a';ctx.beginPath();ctx.arc(x+ww*.73,y+hh*.2,hh*.065,0,TAU);ctx.fill();
    ctx.fillStyle='#d9e6f7';ctx.beginPath();ctx.moveTo(x,y+hh*.78);ctx.quadraticCurveTo(x+ww*.4,y+hh*.62,x+ww,y+hh*.74);ctx.lineTo(x+ww,y+hh);ctx.lineTo(x,y+hh);ctx.fill();
    for(let i=0;i<5;i++){const px=x+ww*(.08+i*.22),py=y+hh*(.78-((i*37)%3)*.03),s=hh*(.22+((i*13)%3)*.05);ctx.fillStyle='#16304a';ctx.beginPath();ctx.moveTo(px,py-s);ctx.lineTo(px+s*.32,py);ctx.lineTo(px-s*.32,py);ctx.fill();ctx.fillStyle='#e8f0fa';ctx.beginPath();ctx.moveTo(px,py-s);ctx.lineTo(px+s*.14,py-s*.55);ctx.lineTo(px-s*.14,py-s*.55);ctx.fill()}
    // a warm cottage light far away
    ctx.fillStyle='#ffd27a';ctx.fillRect(x+ww*.55,y+hh*.7,6,5);
    snow.forEach(f=>{f.y+=f.s*.0025*(state==='play'?1:.6);f.x+=Math.sin(t+f.p)*.0006;if(f.y>1)f.y=0;ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(x+f.x*ww,y+f.y*hh,f.s*1.4,0,TAU);ctx.fill()});
    ctx.restore();
    // frame, bars, frost
    ctx.lineWidth=12;ctx.strokeStyle='#efe3c8';rr(ctx,x,y,ww,hh,10);ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#5a3a22';rr(ctx,x-6,y-6,ww+12,hh+12,14);ctx.stroke();
    ctx.lineWidth=7;ctx.strokeStyle='#efe3c8';ctx.beginPath();ctx.moveTo(x+ww/2,y);ctx.lineTo(x+ww/2,y+hh);ctx.moveTo(x,y+hh/2);ctx.lineTo(x+ww,y+hh/2);ctx.stroke();
    const fr=ctx.createRadialGradient(x,y+hh,0,x,y+hh,ww*.5);fr.addColorStop(0,'rgba(240,248,255,.55)');fr.addColorStop(1,'rgba(240,248,255,0)');ctx.fillStyle=fr;ctx.fillRect(x,y,ww,hh);
    // sill with a snowdrift and candle
    ctx.fillStyle='#d8c6a0';rr(ctx,x-18,y+hh+4,ww+36,14,5);ctx.fill();ctx.strokeStyle='#5a3a22';ctx.lineWidth=2;ctx.stroke();
    // curtains
    for(const sd of[-1,1]){const cx=sd<0?x-8:x+ww+8;ctx.fillStyle='#a51f2e';ctx.beginPath();ctx.moveTo(cx,y-24);ctx.quadraticCurveTo(cx+sd*-0+sd*34,y+hh*.4,cx+sd*10,y+hh*.62);ctx.quadraticCurveTo(cx+sd*30,y+hh*.85,cx+sd*44,y+hh+30);ctx.lineTo(cx+sd*-6,y+hh+30);ctx.lineTo(cx+sd*-6,y-24);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(40,6,10,.45)';ctx.lineWidth=2;for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo(cx+sd*k*7-sd*6,y-20);ctx.quadraticCurveTo(cx+sd*(k*7+18),y+hh*.5,cx+sd*(k*9+6),y+hh+28);ctx.stroke()}
      ctx.fillStyle='#e3b04a';ctx.beginPath();ctx.ellipse(cx+sd*12,y+hh*.62,10,6,0,0,TAU);ctx.fill()}
    ctx.fillStyle='#6b3f22';rr(ctx,x-50,y-30,ww+100,10,5);ctx.fill();ctx.restore()}
  function wallDecor(t){const g=G();ctx.save();
    // garland swag along the top with holly and red berries
    const y0=L.tall?16:14;ctx.strokeStyle='#1f5a3a';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=4;i++){const xa=-40+i*(L.W+80)/4;i?ctx.quadraticCurveTo(xa-(L.W+80)/8,y0+38,xa,y0):ctx.moveTo(xa,y0)}ctx.stroke();
    ctx.strokeStyle='#2f7a4e';ctx.lineWidth=5;ctx.setLineDash([6,8]);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<=4;i++){const xa=-40+i*(L.W+80)/4;ctx.fillStyle='#c62f3a';[[0,0],[7,4],[-6,5]].forEach(([dx,dy])=>{ctx.beginPath();ctx.arc(xa+dx,y0+dy+4,5,0,TAU);ctx.fill()})}
    // a framed picture (a little winter scene) on the left wall, landscape only
    if(!L.tall){const px=60,py=110,pw=140,ph=110;ctx.fillStyle='#c7a35a';rr(ctx,px-10,py-10,pw+20,ph+20,6);ctx.fill();ctx.strokeStyle='#5a3a22';ctx.lineWidth=2;ctx.stroke();
      const sg=ctx.createLinearGradient(0,py,0,py+ph);sg.addColorStop(0,'#9cc0e6');sg.addColorStop(1,'#eef4fb');ctx.fillStyle=sg;ctx.fillRect(px,py,pw,ph);ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(px+pw*.5,py+ph,pw*.7,ph*.35,0,PI,0);ctx.fill();ctx.restore();
      ctx.fillStyle='#7a3a22';ctx.fillRect(px+pw*.55,py+ph*.5,pw*.28,ph*.25);ctx.fillStyle='#a51f2e';ctx.beginPath();ctx.moveTo(px+pw*.5,py+ph*.52);ctx.lineTo(px+pw*.69,py+ph*.36);ctx.lineTo(px+pw*.88,py+ph*.52);ctx.fill();ctx.fillStyle='#ffd27a';ctx.fillRect(px+pw*.62,py+ph*.58,8,8);
      ctx.fillStyle='#2f6a4c';ctx.beginPath();ctx.moveTo(px+pw*.25,py+ph*.3);ctx.lineTo(px+pw*.36,py+ph*.75);ctx.lineTo(px+pw*.14,py+ph*.75);ctx.fill();ctx.strokeStyle='#5a3a22';ctx.strokeRect(px,py,pw,ph);
      // a little side table with a lamp
      ctx.fillStyle='#5a3418';rr(ctx,60,g.floor-120,120,14,4);ctx.fill();ctx.fillRect(70,g.floor-108,10,108);ctx.fillRect(160,g.floor-108,10,108);
      ctx.fillStyle='#d9c08a';ctx.fillRect(112,g.floor-170,16,50);const lg=ctx.createLinearGradient(80,0,160,0);lg.addColorStop(0,'#f2d38a');lg.addColorStop(1,'#c99a4a');ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(95,g.floor-170);ctx.lineTo(145,g.floor-170);ctx.lineTo(160,g.floor-215);ctx.lineTo(80,g.floor-215);ctx.closePath();ctx.fill();ctx.strokeStyle='#5a3a22';ctx.stroke();
      const gl=ctx.createRadialGradient(120,g.floor-170,0,120,g.floor-170,120);gl.addColorStop(0,'rgba(255,214,140,.35)');gl.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=gl;ctx.fillRect(0,g.floor-300,260,260)}
    ctx.restore()}
  function rug(){const g=G();ctx.save();const ry=g.floor+(L.tall?120:80),rw=L.tall?300:330;ctx.fillStyle='#8a2230';ctx.beginPath();ctx.ellipse(g.cx,ry,rw,rw*.16,0,0,TAU);ctx.fill();ctx.strokeStyle='#e3b04a';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(g.cx,ry,rw*.86,rw*.13,0,0,TAU);ctx.stroke();ctx.strokeStyle='#5a1018';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(g.cx,ry,rw,rw*.16,0,0,TAU);ctx.stroke();ctx.restore()}
  function tree(){const g=G(),d=Math.min(2,devicePixelRatio||1)*L.u;if(!firCache||firCache.W!==g.W||firCache.H!==g.H||firCache.d!==d)firCache={c:paintFir(g.W,g.H,d),W:g.W,H:g.H,d};
    // trunk + red-cloth crate
    ctx.fillStyle='#4a2c18';ctx.fillRect(g.cx-14,g.top+g.H*.85,28,g.potY-g.top-g.H*.85);
    const cw=L.tall?150:130,chh=L.tall?78:66,cy=g.potY-chh*.4;const cg=ctx.createLinearGradient(0,cy,0,cy+chh);cg.addColorStop(0,'#b5793c');cg.addColorStop(1,'#6e4422');ctx.fillStyle=cg;rr(ctx,g.cx-cw/2,cy,cw,chh,6);ctx.fill();ctx.strokeStyle='#3b2414';ctx.lineWidth=2.5;ctx.stroke();
    ctx.strokeStyle='rgba(40,20,8,.5)';ctx.lineWidth=2;for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(g.cx-cw/2,cy+chh*i/3);ctx.lineTo(g.cx+cw/2,cy+chh*i/3);ctx.stroke()}
    ctx.fillStyle='#c62f3a';ctx.fillRect(g.cx-8,cy,16,chh);ctx.fillRect(g.cx-cw/2,cy+chh*.42,cw,12);
    ctx.drawImage(firCache.c,g.cx-g.W/2,g.top,g.W,g.H)}
  function swagPath(d){const g=G(),N=14,pts=[];const sag=(d.k==='lights'?16:12)*(L.tall?1.1:1);for(let i=0;i<=N;i++){const k=i/N,x=d.x-d.hw+2*d.hw*k;pts.push([x,d.y+Math.sin(k*PI)*sag+(k-.5)*6])}return pts}
  function drawSwag(d,lit,t){const pts=swagPath(d);const grow=clamp(d.t/.5,0,1),n=Math.max(2,Math.ceil(pts.length*grow));
    if(d.k==='tinsel'){for(const [col,w] of[['rgba(120,80,10,.6)',9],['#e9b93a',6.5],['#fff0a0',2]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();pts.slice(0,n).forEach(([x,y],i)=>i?ctx.lineTo(x,y+(i%2)*1.5):ctx.moveTo(x,y));ctx.stroke()}
      for(let i=0;i<n;i++){const [x,y]=pts[i];if((i+Math.floor(t*3))%3===0){ctx.fillStyle=`rgba(255,250,220,${lit?.95:.6})`;star5(ctx,x,y,lit?4.5:3);ctx.fill()}}return}
    ctx.strokeStyle='#1d2a1c';ctx.lineWidth=2;ctx.beginPath();pts.slice(0,n).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    for(let i=1;i<n;i++){const [x,y]=pts[i],[px,py]=pts[i-1],mx=(x+px)/2,my=(y+py)/2+3,col=LCOL[(i+Math.round(d.ph*3))%LCOL.length];const on=lit&&(lit===true||lit(d,i));
      const tw=on?.75+.25*Math.sin(t*5+i*1.7+d.ph):0;
      if(on){const gr=26,gg=ctx.createRadialGradient(mx,my+2,0,mx,my+2,gr);gg.addColorStop(0,col);gg.addColorStop(.35,col);gg.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42*tw;ctx.fillStyle=gg;ctx.fillRect(mx-gr,my+2-gr,gr*2,gr*2);ctx.restore()}
      ctx.fillStyle=on?'#fffbe8':col;ctx.globalAlpha=on?1:.8;ctx.beginPath();ctx.ellipse(mx,my+2,4.4,6.4,0,0,TAU);ctx.fill();if(on){ctx.fillStyle=col;ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(mx,my+2,4.4,6.4,0,0,TAU);ctx.fill()}ctx.globalAlpha=1;
      ctx.fillStyle='#3b3b2a';ctx.fillRect(mx-2,my-4,4,3)}}
  function drawRobin(t){const g=G(),[wx,wy,ww,wh]=g.win;const x=wx+ww*.3,y=wy+wh+4;robin.hop=Math.max(0,robin.hop-.05);robin.tilt=Math.max(0,robin.tilt-.03);
    const by=y-Math.abs(Math.sin(robin.hop*PI*2))*14,s=L.tall?1.1:1.2;ctx.save();ctx.translate(x,by);ctx.scale(s,s);
    ctx.fillStyle='rgba(40,20,10,.25)';ctx.beginPath();ctx.ellipse(0,0,14,3,0,0,TAU);ctx.fill();
    ctx.strokeStyle='#5a3a1c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-3,-6);ctx.lineTo(-4,0);ctx.moveTo(3,-6);ctx.lineTo(4,0);ctx.stroke();
    ctx.fillStyle='#6b4a2a';ctx.beginPath();ctx.moveTo(-12,-14);ctx.lineTo(-26,-20+Math.sin(t*6)*2);ctx.lineTo(-22,-10);ctx.closePath();ctx.fill();
    ctx.fillStyle='#7a5532';ctx.beginPath();ctx.ellipse(0,-15,15,12,0,0,TAU);ctx.fill();
    ctx.fillStyle='#e8642c';ctx.beginPath();ctx.ellipse(6,-12,9,8,0,0,TAU);ctx.fill();ctx.fillStyle='#f3e6d2';ctx.beginPath();ctx.ellipse(4,-5,8,4,0,0,TAU);ctx.fill();
    ctx.save();ctx.translate(8,-26);ctx.rotate(robin.tilt*.4+Math.sin(t*1.3)*.08);ctx.fillStyle='#7a5532';ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.fill();ctx.fillStyle='#e8642c';ctx.beginPath();ctx.arc(3,3,6,0,PI*1.1);ctx.fill();
    ctx.fillStyle='#e0a030';ctx.beginPath();ctx.moveTo(8,-1);ctx.lineTo(15,1);ctx.lineTo(8,3);ctx.fill();robin.blink+=.016;const bl=(robin.blink%3.2)>3.05;ctx.fillStyle='#1a1008';if(bl)ctx.fillRect(2,-3,4,1.4);else{ctx.beginPath();ctx.arc(4,-2,2,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(4.6,-2.6,.7,0,TAU);ctx.fill()}ctx.restore();
    ctx.strokeStyle='#3b2414';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,-15,15,12,0,0,TAU);ctx.stroke();ctx.restore();
    robin.sayT-=1/60;if(robin.sayT>0)bubble(ctx,x+14,by-34*s,robin.say,L.tall?24:20,Math.min(1,robin.sayT*2),L.tall?-1:-1)}
  function palette(t){const g=G(),p=g.pal,s=slots();ctx.save();
    // the decoration box
    const bx=p.x-8,by=p.y-12,bw=p.w+16,bh=p.h+20;const bg=ctx.createLinearGradient(0,by,0,by+bh);bg.addColorStop(0,'#f6e7c4');bg.addColorStop(1,'#d9bd86');ctx.fillStyle=bg;ctx.shadowColor='rgba(30,10,0,.4)';ctx.shadowBlur=14;rr(ctx,bx,by,bw,bh,16);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#7a4a1e';ctx.lineWidth=3;ctx.stroke();
    s.forEach((o,i)=>{const k=KINDS[i],on=i===sel;ctx.save();
      if(on){const pulse=1+.06*Math.sin(t*6);ctx.fillStyle='#fff8e2';ctx.strokeStyle='#c62f3a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(o.x,o.y,o.r*pulse,0,TAU);ctx.fill();ctx.stroke()}
      else{ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(o.x,o.y,o.r*.92,0,TAU);ctx.fill()}
      const sz=o.r*1.25;ctx.translate(o.x,o.y);
      if(k.k==='undo'){ctx.strokeStyle='#5a3a22';ctx.lineWidth=o.r*.14;ctx.beginPath();ctx.arc(0,o.r*.05,o.r*.42,PI*1.1,PI*2.2);ctx.stroke();ctx.fillStyle='#5a3a22';ctx.beginPath();ctx.moveTo(-o.r*.62,-o.r*.18);ctx.lineTo(-o.r*.2,-o.r*.32);ctx.lineTo(-o.r*.44,o.r*.12);ctx.fill()}
      else if(k.k==='go'){const g2=ctx.createRadialGradient(0,0,0,0,0,o.r);g2.addColorStop(0,'#fff3a8');g2.addColorStop(1,'#f2b632');ctx.fillStyle=g2;ctx.beginPath();ctx.arc(0,0,o.r*.8,0,TAU);ctx.fill();ctx.fillStyle='#5a3a22';ctx.font=`600 ${o.r*.3}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('DONE',0,0)}
      else if(k.k==='lights'||k.k==='tinsel'){drawSwag({k:k.k,x:0,y:-o.r*.25,hw:o.r*.65,t:1,ph:1},false,t)}
      else if(k.k==='star')drawDeco(ctx,{k:'star',ph:0},sz*.8,false,t);
      else{ctx.translate(0,-sz*.5);drawDeco(ctx,{k:k.k,c:k.c,ph:i},sz,false,t)}
      ctx.restore()});
    const lab=KINDS[sel].label,lfs=L.tall?24:17;ctx.font=`600 ${lfs}px ${FONT}`;const lw=ctx.measureText(lab).width+lfs*1.6,lh=lfs*1.55,lx=p.x+p.w/2-lw/2,ly=by-lh*.6;
    ctx.fillStyle='#7a2a1a';rr(ctx,lx,ly,lw,lh,lh/2);ctx.fill();ctx.strokeStyle='#f6e7c4';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff3d6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,p.x+p.w/2,ly+lh/2+1);ctx.restore()}
  function drawDecos(t,lit){const g=G();
    // swags first (behind), then hanging things, sorted top to bottom
    decos.filter(d=>d.k==='lights'||d.k==='tinsel').forEach(d=>{d.t+=1/60;drawSwag(d,lit,t)});
    decos.filter(d=>d.k!=='lights'&&d.k!=='tinsel').forEach(d=>{d.t+=1/60;const fly=clamp(d.t/.32,0,1),e=easeOut(fly);
      let x=d.x,y=d.y;if(fly<1&&d.fx!=null){x=lerp(d.fx,d.x,e);y=lerp(d.fy,d.y,e)-Math.sin(fly*PI)*80}
      const sw=fly<1?0:Math.exp(-(d.t-.32)*3)*.5*Math.sin((d.t-.32)*9)+Math.sin(t*1.4+d.ph)*.04;
      const size=(d.k==='star'?(L.tall?66:56):(L.tall?50:42))*(d.s||1);ctx.save();ctx.translate(x,y);ctx.rotate(d.k==='star'?Math.sin(t*1.2)*.04:sw);drawDeco(ctx,d,size,lit&&(lit===true||lit(d,0)),t);ctx.restore()})}
  const gl=[];for(let i=0;i<26;i++)gl.push({a:R(),b:R(),p:R()*6,s:rnd(.6,1.2)});
  function glints(t){const g=G();ctx.save();ctx.globalCompositeOperation='lighter';gl.forEach(o=>{const y=g.top+g.H*(.12+o.b*.72),hw=firHalf(g,y)*.85,x=g.cx+(o.a*2-1)*hw,k=Math.max(0,Math.sin(t*2.2+o.p));if(k<.2)return;const r=7*o.s*k;ctx.fillStyle=`rgba(255,246,200,${k*.9})`;ctx.beginPath();ctx.moveTo(x,y-r*1.8);ctx.lineTo(x+r*.3,y);ctx.lineTo(x,y+r*1.8);ctx.lineTo(x-r*.3,y);ctx.closePath();ctx.moveTo(x-r*1.8,y);ctx.lineTo(x,y-r*.3);ctx.lineTo(x+r*1.8,y);ctx.lineTo(x,y+r*.3);ctx.closePath();ctx.fill()});ctx.restore()}
  function presents(k){const g=G();if(k<=0)return;ctx.save();ctx.globalAlpha=k;const base=g.potY+(L.tall?60:40);
    const P=[[-150,60,52,'#2f6fd0','#ffd23f'],[-95,46,40,'#c62f3a','#fff'],[110,64,48,'#2c9257','#e3b04a'],[165,44,44,'#e3b04a','#c62f3a'],[-30,0,0]];
    P.forEach(([dx,w,h,c,rb])=>{if(!w)return;const x=g.cx+dx-w/2,y=base-h-(1-k)*30;const gg=ctx.createLinearGradient(x,0,x+w,0);gg.addColorStop(0,shadeHex(c,.15));gg.addColorStop(1,shadeHex(c,-.3));ctx.fillStyle=gg;rr(ctx,x,y,w,h,4);ctx.fill();ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=rb;ctx.fillRect(x+w/2-4,y,8,h);ctx.fillRect(x,y+h*.4,w,7);ctx.beginPath();ctx.ellipse(x+w/2-9,y-4,9,5,.4,0,TAU);ctx.ellipse(x+w/2+9,y-4,9,5,-.4,0,TAU);ctx.fill()});ctx.restore()}
  /* ---------- frame ---------- */
  L.fit();C.onfit=()=>{L.fit();firCache=null};
  api.loop(dt=>{T+=dt;const w=C.w,h=C.h;if(state==='reveal'||state==='lit')rt+=dt;
    ctx.clearRect(0,0,w,h);room(T);
    ctx.save();if(shake>0){shake-=dt;ctx.translate(Math.sin(T*60)*shake*6,0)}ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);
    wallDecor(T);windowW(T);rug();
    const dim=state==='play'?0:clamp((rt-.2)/1.2,0,1)*.74;
    tree();
    const g=G();
    // lights come on one bulb at a time from the bottom
    const order=y=>clamp(1-(y-g.top)/g.H,0,1);
    const litF=state==='play'?false:(d,i)=>{if(d.k==='star')return rt>3.1;const yy=d.y+(i?Math.sin(i/14*PI)*14:0);return rt>1.3+order(yy)*1.6+(i||0)*.01};
    drawDecos(T,litF);presents(state==='play'?0:clamp((rt-2.6)/.8,0,1));
    // cursor for the remote
    if(state==='play'&&keyMode&&cursor&&!cursor.inPal){cursor.x=clamp(cursor.x,g.cx-g.W/2,g.cx+g.W/2);cursor.y=clamp(cursor.y,g.top,g.potY);const ok=onTree(cursor.x,cursor.y);ctx.strokeStyle=ok?'#fff6c8':'rgba(255,180,180,.9)';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(cursor.x,cursor.y,20+2*Math.sin(T*6),0,TAU);ctx.stroke();ctx.setLineDash([]);
      ctx.save();ctx.globalAlpha=.6;ctx.translate(cursor.x,cursor.y);const k=KINDS[sel];if(k.k!=='undo'&&k.k!=='go'&&k.k!=='lights'&&k.k!=='tinsel')drawDeco(ctx,{k:k.k,c:k.c,ph:0},L.tall?50:42,false,T);ctx.restore()}
    // ghost preview under the mouse
    if(state==='play'&&!keyMode&&hover&&onTree(hover[0],hover[1])){const k=KINDS[sel];ctx.save();ctx.globalAlpha=.45;
      if(k.k==='lights'||k.k==='tinsel')drawSwag({k:k.k,x:g.cx,y:hover[1],hw:firHalf(g,hover[1])*.98,t:1,ph:0},false,T);else if(k.k!=='undo'&&k.k!=='go'&&k.k!=='star'){ctx.translate(hover[0],hover[1]);drawDeco(ctx,{k:k.k,c:k.c,ph:0},L.tall?50:42,false,T)}ctx.restore();C.c.style.cursor='pointer'}else C.c.style.cursor='default';
    ctx.restore();
    // dim the room for the reveal, then redraw the glowing bits on top
    if(dim>0){ctx.fillStyle=`rgba(10,8,30,${dim})`;ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);
      const glow=clamp((rt-1.3)/2,0,1),gcy=g.top+g.H*.6;const tg=ctx.createRadialGradient(g.cx,gcy,0,g.cx,gcy,g.H*.95);tg.addColorStop(0,`rgba(255,190,110,${.42*glow})`);tg.addColorStop(.5,`rgba(255,170,90,${.16*glow})`);tg.addColorStop(1,'rgba(255,170,90,0)');ctx.fillStyle=tg;ctx.fillRect(g.cx-g.H*1.2,gcy-g.H,g.H*2.4,g.H*2);
      ctx.globalAlpha=.25+glow*.75;tree();ctx.globalAlpha=1;
      ctx.save();ctx.globalCompositeOperation='lighter';const tg2=ctx.createRadialGradient(g.cx,gcy,0,g.cx,gcy,g.W*.6);tg2.addColorStop(0,`rgba(255,170,80,${.22*glow})`);tg2.addColorStop(1,'rgba(255,170,80,0)');ctx.fillStyle=tg2;ctx.fillRect(g.cx-g.W*.6,gcy-g.W*.6,g.W*1.2,g.W*1.2);ctx.restore();
      drawDecos(T,litF);if(rt>3.1)glints(T);presents(clamp((rt-2.6)/.8,0,1));windowW(T);drawRobin(T);ctx.restore()}
    else{ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);drawRobin(T);ctx.restore()}
    if(state==='reveal'&&rt>3.1&&!revealDone){revealDone=true;if(!(window.SFXB&&SFXB.play('12E')))sfx.win();say('Ooooooh! It’s magical!',3.5);for(let i=0;i<6;i++)fx.add(L.ox+(g.cx+rnd(-g.W*.3,g.W*.3))*L.u,L.oy+(g.top+rnd(0,g.H*.7))*L.u,'','#ffe68a')}
    if(state==='reveal'&&rt>4.6){state='lit'}
    ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);
    if(state==='play')palette(T);
    if(state==='lit'){btns().forEach((b,i)=>pill(ctx,b.x,b.y,b.w,b.h,b.label,L.tall?26:22,i?['#f2c14e','#c98a1c','#3b2414']:['#fff8e6','#e7d3a6','#5a2a0c'],keyMode&&litSel===i))}
    ctx.restore();fx.draw(ctx,dt,Math.min(w,h)/60);
    api.score(state==='play'?`${decos.length} decoration${decos.length===1?'':'s'}`:'Lights on!')});
  let revealDone=false;window.__d17={go:()=>{sel=KINDS.findIndex(o=>o.k==='go');hang(0,0)},get:()=>{const r=C.c.getBoundingClientRect(),k=r.width/C.w,S=(x,y)=>[r.left+(L.ox+x*L.u)*k,r.top+(L.oy+y*L.u)*k],g=G();return{n:decos.length,state,rt,slots:slots().map(o=>S(o.x,o.y)),tree:(fx,fy)=>0,g,S:[r.left,r.top,k,L.ox,L.oy,L.u]}}};
  const _reveal=reveal;reveal=function(){revealDone=false;_reveal()};
 }};

/* ======================================================================
   Door 21: Stocking Slingshot
   ====================================================================== */
GAMES[21]={title:'Stocking Slingshot',type:'Aim',icon:'stocking',startLabel:'Start flinging',againLabel:'Fling again',
 how:'The stockings are hung by the fire, and they’re empty! Pull back on the present in the slingshot, aim, and let go to fling it into a stocking. Land it right in the middle for a <b>SWISH</b> bonus. The stockings start to swing, and Ginger the cat might wander along the mantel. Take turns: 12 presents. (On a remote: left and right aim, up and down set the power, OK flings.)',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),L=fitter(C);
  const SHOTS=12,GRAV=980;let T=0,shot=0,pts=0,swishes=0,proj=null,drag=null,aimA=-1.25,aimP=.62,keyAim=false,state='go',endT=0,flash=0;
  const landed=[],debris=[],embers=[];let msg='',msgT=0;const banner=(t,d=1.6)=>{msg=t;msgT=d};
  const cat={x:.85,dir:-1,state:'sleep',t:0,say:'Zzz…',sayT:2,awake:0,walkUntil:0,bonk:0};const catSay=(t,d=1.8)=>{cat.say=t;cat.sayT=d};
  const HOOKS=(c,sp)=>[0,1,2,3,4,5,6].map(i=>c+(i-3)*sp);
  const G=()=>{if(L.tall){const dy=(L.H-960)*.45;return{fx:110,fw:420,mant:300+dy,mw:616,hooks:HOOKS(326,84),sling:[320,860+(L.H-960)*.8],floor:780+dy,sw:62,sh:112}}
                    return{fx:280,fw:440,mant:190,mw:690,hooks:HOOKS(500,91),sling:[500,566],floor:560,sw:64,sh:116}};
  const COLS=[['#c62f3a','#fff'],['#2f7a4a','#f2e6c8'],['#3e6fd0','#fff'],['#c62f3a','#f2e6c8'],['#2f7a4a','#fff']];
  const NAMES=['Kevin','Cali','Jasper','Hudson','Sterling','Mattia','Bowen'];
  let stock=[];function makeStock(){const g=G();stock=g.hooks.map((x,i)=>({x,ph:R()*6,amp:0,fill:0,wob:0,col:COLS[i%COLS.length],name:NAMES[i%NAMES.length]}))}
  const swingAmp=()=>shot<3?0:Math.min(.26,.08+(shot-3)*.03);
  const stockAng=(s,t)=>s.amp*Math.sin(t*(1.6+(s.ph%1)*.6)+s.ph)+s.wob*Math.sin(t*18)*.3;
  // stocking opening (world) for stocking s at time t
  function opening(s,t){const g=G(),a=stockAng(s,t),hx=s.x,hy=g.mant+10,ly=22;return{x:hx-Math.sin(a)*ly,y:hy+Math.cos(a)*ly,a,r:g.sw*.4}}
  /* input */
  const sl=()=>G().sling;
  /* drag from anywhere: the pull is measured from where you pressed, keeps tracking outside the game box, and a short drag gives full power */
  const FULL=()=>L.tall?120:105;
  api.on(C.c,'pointerdown',e=>{if(state!=='go'||proj)return;e.preventDefault();const [x,y]=L.toW(...C.pos(e));drag={x0:x,y0:y,x,y,id:e.pointerId};keyAim=false;try{C.c.setPointerCapture(e.pointerId)}catch(_){}audioKickSafe()});
  api.on(window,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const [x,y]=L.toW(...C.pos(e));drag.x=x;drag.y=y;const dx=drag.x0-x,dy=drag.y0-y;if(Math.hypot(dx,dy)>6){aimA=clamp(Math.atan2(dy,dx),-PI+.12,-.12);if(dy>=0)aimA=dx<0?-PI+.12:-.12;aimP=clamp(Math.hypot(dx,dy)/FULL(),.15,1)}});
  const release=e=>{if(!drag||(e&&e.pointerId!==drag.id))return;const pulled=Math.hypot(drag.x0-drag.x,drag.y0-drag.y);drag=null;if(pulled>14)fire();};
  api.on(window,'pointerup',release);
  api.on(window,'pointercancel',()=>{drag=null});
  api.key((e,down)=>{if(!down||state!=='go')return false;const k=e.key;
    if(k==='ArrowLeft'){aimA=clamp(aimA-.04,-PI+.2,-.2);keyAim=true;return true}if(k==='ArrowRight'){aimA=clamp(aimA+.04,-PI+.2,-.2);keyAim=true;return true}
    if(k==='ArrowUp'){aimP=clamp(aimP+.04,.15,1);keyAim=true;return true}if(k==='ArrowDown'){aimP=clamp(aimP-.04,.15,1);keyAim=true;return true}
    if((k==='Enter'||k===' ')&&!proj){fire();return true}return false});
  function audioKickSafe(){try{typeof audio==='function'&&audio()}catch(e){}}
  const vel=()=>{const sp=lerp(420,L.tall?1260:1180,aimP);return[Math.cos(aimA)*sp,Math.sin(aimA)*sp]};
  function fire(){if(proj||state!=='go'||shot>=SHOTS)return;const [sx,sy]=sl(),[vx,vy]=vel();proj={x:sx,y:sy-10,vx,vy,rot:0,vr:rnd(-6,6),c:pick(WRAP),t:0,dead:false};shot++;
    if(!(window.SFXB&&SFXB.play('18A'))){T2(330,0,.12,.05,'triangle');T2(660,.03,.15,.04,'triangle');noise(.15,.06,'highpass',1800);}keyAim=false}
  const WRAP=[['#c62f3a','#ffd23f'],['#2f6fd0','#fff'],['#2c9257','#e3b04a'],['#8a4fc8','#ffd23f'],['#e3a72f','#c62f3a']];
  function scoreIt(s,o,dist){const sw=dist<o.r*.38;const p=sw?3:1;pts+=p;s.fill++;s.wob=1;if(sw){swishes++;flash=.35;banner('SWISH!',1.2);if(!(window.SFXB&&SFXB.play('18C'))){[784,988,1318,1568].forEach((f,i)=>T2(f,i*.06,.4,.06,'triangle'));noise(.25,.05,'highpass',3000)}}else{if(!(window.SFXB&&SFXB.play('18B')))sfx.good();banner(pick(['In it!','Got one!','Nice!']),1)}
    fx.add(L.ox+o.x*L.u,L.oy+(o.y-20)*L.u,sw?'+3':'+1',sw?'#ffe68a':'#fff3c4');landed.push({s,c:proj.c,dx:rnd(-6,6),rot:rnd(-.4,.4)});if(cat.state==='sleep'&&R()<.3)catSay('…mm?',1.2)}
  function nextTurn(){if(shot>=SHOTS){state='end';endT=0;return}if(shot===3)banner('The stockings are swinging!',1.8);else if(shot===6){banner('Uh oh, Ginger’s awake!',1.8);wakeCat()}else banner(pick(['Next person’s turn!','Pass it on!','Your go!']),1.3);
    stock.forEach(s=>s.amp=swingAmp())}
  function wakeCat(){cat.state='walk';cat.dir=cat.x>.5?-1:1;cat.walkUntil=T+rnd(3,6);catSay('Mrrrow?',1.6)}
  /* physics step */
  function step(dt){const g=G();if(!proj)return;const p=proj;p.py=p.y;p.t+=dt;p.vy+=GRAV*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
    // the cat on the mantel shelf
    const cx=g.fx-40+(g.fw+80)*cat.x,cy=g.mant-26;if(!p.bonked&&Math.hypot(p.x-cx,p.y-cy)<34){p.bonked=true;p.vx=-p.vx*.5+rnd(-80,80);p.vy=Math.abs(p.vy)*.2-120;cat.bonk=1;catSay(pick(['MROW!','Hey!','Hiss!']),1.6);if(!(window.SFXB&&SFXB.play('18D'))){T2(523,0,.1,.05,'square');T2(392,.08,.2,.05,'square');}if(cat.state==='sleep')wakeCat()}
    // stockings
    if(!p.bonked&&p.vy>0)for(const s of stock){const o=opening(s,T);const dx=p.x-o.x;if(p.py<o.y&&p.y>=o.y&&Math.abs(dx)<o.r){scoreIt(s,o,Math.abs(dx));p.dead=true;break}
      // bounce off the stocking body
      const bx=o.x,byTop=o.y+6;if(p.y>byTop&&p.y<byTop+g.sh*.8&&Math.abs(p.x-bx)<g.sw*.45){p.vx=(p.x<bx?-1:1)*Math.abs(p.vx)*.4+(p.x<bx?-60:60);p.vy*=.3;s.wob=.6;p.bonked=true;if(!(window.SFXB&&SFXB.play('18E')))noise(.12,.05,'lowpass',600);banner(pick(['Bonk!','So close!','Off the side!']),1);break}}
    if(p.dead){proj=null;nextTurn();return}
    // floor / off screen
    const landY=Math.max(g.floor+20,g.sling[1]-30);if(p.t>7||!isFinite(p.x+p.y)||(p.vy>0&&p.y>landY)||p.x<-120||p.x>L.W+120||p.y>L.H+80){if(p.y>landY-30&&p.x>0&&p.x<L.W)debris.push({x:p.x,y:landY-12,c:p.c,rot:p.rot,t:0});if(!(window.SFXB&&SFXB.play('18F')))noise(.2,.08,'lowpass',300);if(!p.bonked)banner(pick(['Missed!','Whoops!','Try again!']),1);proj=null;nextTurn()}}
  /* painters */
  function room(t){const w=C.w,h=C.h,g=G(),u=L.u,fy=L.oy+g.floor*u;
    const wg=ctx.createLinearGradient(0,0,0,fy);wg.addColorStop(0,'#1f3d33');wg.addColorStop(1,'#2c5444');ctx.fillStyle=wg;ctx.fillRect(0,0,w,fy);
    // damask dots
    ctx.fillStyle='rgba(240,210,140,.09)';const st=44*u;for(let y=20*u;y<fy;y+=st)for(let x=(L.ox%st)-st+((y/st)%2)*st/2;x<w;x+=st){ctx.beginPath();ctx.moveTo(x,y-6*u);ctx.lineTo(x+5*u,y);ctx.lineTo(x,y+6*u);ctx.lineTo(x-5*u,y);ctx.fill()}
    const flg=ctx.createLinearGradient(0,fy,0,h);flg.addColorStop(0,'#6e4224');flg.addColorStop(1,'#331a0a');ctx.fillStyle=flg;ctx.fillRect(0,fy,w,h-fy);
    ctx.strokeStyle='rgba(20,8,2,.35)';ctx.lineWidth=1.5*u;for(let i=1;i<8;i++){const yy=fy+(h-fy)*Math.pow(i/8,1.3);ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}
    // firelight on the walls and floor
    const fl=.85+.15*Math.sin(t*7)*Math.sin(t*3.1);const cxs=L.ox+(g.fx+g.fw/2)*u,cys=L.oy+(g.floor-70)*u;const rg=ctx.createRadialGradient(cxs,cys,0,cxs,cys,620*u*fl);rg.addColorStop(0,'rgba(255,160,70,.32)');rg.addColorStop(1,'rgba(255,140,60,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,w,h)}
  function sideBits(t){const g=G();ctx.save();
    if(!L.tall){// a little lit tree on the left and a window with snow on the right
      const tx=100,ty=g.floor;ctx.fillStyle='#4a2c18';ctx.fillRect(tx-8,ty-40,16,40);for(let i=0;i<4;i++){const yb=ty-40-i*52,hw=78-i*16;ctx.fillStyle=i%2?'#2c6a4c':'#245a40';ctx.beginPath();ctx.moveTo(tx,yb-80);ctx.lineTo(tx+hw,yb);ctx.lineTo(tx-hw,yb);ctx.closePath();ctx.fill()}
      for(let i=0;i<16;i++){const a=i*2.39,rr2=(i%4)/4,yy=ty-60-rr2*190-((i*7)%3)*10,xx=tx+Math.sin(a)*(70-rr2*55);const c=LCOL[i%LCOL.length],tw=.6+.4*Math.sin(t*4+i);const gg=ctx.createRadialGradient(xx,yy,0,xx,yy,12);gg.addColorStop(0,c);gg.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=.6*tw;ctx.fillStyle=gg;ctx.fillRect(xx-12,yy-12,24,24);ctx.globalAlpha=1;ctx.fillStyle='#fff8e0';ctx.beginPath();ctx.arc(xx,yy,2.6,0,TAU);ctx.fill()}
      ctx.fillStyle='#ffd23f';star5(ctx,tx,ty-262,14);ctx.fill();
      const wx=868,wy=80,ww=112,wh=190;ctx.save();rr(ctx,wx,wy,ww,wh,8);ctx.clip();const sg=ctx.createLinearGradient(0,wy,0,wy+wh);sg.addColorStop(0,'#0d1a40');sg.addColorStop(1,'#3a4f86');ctx.fillStyle=sg;ctx.fillRect(wx,wy,ww,wh);ctx.fillStyle='#e4edf8';ctx.beginPath();ctx.ellipse(wx+ww/2,wy+wh,ww*.8,wh*.22,0,PI,0);ctx.fill();
      for(let i=0;i<24;i++){const x=wx+((i*37+t*12*(1+i%3))%ww),y=wy+((i*53+t*30*(1+(i%4)*.3))%wh);ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*.5,0,TAU);ctx.fill()}ctx.restore();
      ctx.strokeStyle='#e9dcc0';ctx.lineWidth=10;rr(ctx,wx,wy,ww,wh,8);ctx.stroke();ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.moveTo(wx,wy+wh/2);ctx.lineTo(wx+ww,wy+wh/2);ctx.stroke();
      ctx.fillStyle='#d8c6a0';rr(ctx,wx-14,wy+wh+3,ww+28,12,4);ctx.fill()}
    if(L.tall){// a wreath on the chimney breast above the mantel
      const wx=g.fx+g.fw/2,wy=g.mant-200,wr=74;ctx.lineCap='round';for(let i=0;i<40;i++){const a=i/40*TAU,r2=wr+((i*7)%3-1)*6;ctx.strokeStyle=i%3?'#2a6a46':'#1d5236';ctx.lineWidth=22;ctx.beginPath();ctx.arc(wx,wy,r2,a,a+.35);ctx.stroke()}
      ctx.fillStyle='#c62f3a';for(let i=0;i<12;i++){const a=i/12*TAU+.2;ctx.beginPath();ctx.arc(wx+Math.cos(a)*wr,wy+Math.sin(a)*wr,6,0,TAU);ctx.fill()}
      ctx.fillStyle='#c62f3a';ctx.strokeStyle='#5a1018';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(wx-20,wy+wr+4,22,12,.4,0,TAU);ctx.ellipse(wx+20,wy+wr+4,22,12,-.4,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(wx-6,wy+wr+8);ctx.lineTo(wx-20,wy+wr+46);ctx.lineTo(wx-8,wy+wr+40);ctx.moveTo(wx+6,wy+wr+8);ctx.lineTo(wx+20,wy+wr+46);ctx.lineTo(wx+8,wy+wr+40);ctx.fill();ctx.beginPath();ctx.arc(wx,wy+wr+4,8,0,TAU);ctx.fill();ctx.stroke()}
    // rug in front of the hearth
    ctx.fillStyle='#7a1f2a';ctx.beginPath();ctx.ellipse(g.fx+g.fw/2,g.floor+(L.tall?90:50),g.fw*.62,L.tall?60:34,0,0,TAU);ctx.fill();ctx.strokeStyle='#e3b04a';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(g.fx+g.fw/2,g.floor+(L.tall?90:50),g.fw*.52,L.tall?48:26,0,0,TAU);ctx.stroke();ctx.restore()}
  function fireplace(t){const g=G(),x=g.fx,w=g.fw,top=g.mant,bot=g.floor;ctx.save();
    // stone surround
    const sg=ctx.createLinearGradient(x,0,x+w,0);sg.addColorStop(0,'#8c8178');sg.addColorStop(.5,'#b3a89c');sg.addColorStop(1,'#7d7268');ctx.fillStyle=sg;ctx.fillRect(x,top,w,bot-top);
    const r=seeded(21);ctx.strokeStyle='rgba(50,40,34,.5)';ctx.lineWidth=2;for(let y=top+10,row=0;y<bot;y+=34,row++){for(let xx=x+(row%2)*30-30;xx<x+w;xx+=60+r()*14){rr(ctx,Math.max(x,xx)+2,y+2,Math.min(56,x+w-Math.max(x,xx)-4),30,7);ctx.stroke()}}
    // firebox
    const fbx=x+w*.18,fbw=w*.64,fby=top+(bot-top)*.38,fbh=bot-fby;ctx.fillStyle='#1a0e08';ctx.beginPath();ctx.moveTo(fbx,bot);ctx.lineTo(fbx,fby+fbh*.3);ctx.quadraticCurveTo(fbx+fbw/2,fby-fbh*.18,fbx+fbw,fby+fbh*.3);ctx.lineTo(fbx+fbw,bot);ctx.closePath();ctx.fill();
    ctx.save();ctx.clip();const ig=ctx.createRadialGradient(fbx+fbw/2,bot-10,0,fbx+fbw/2,bot-10,fbw*.7);ig.addColorStop(0,'rgba(255,140,40,.55)');ig.addColorStop(1,'rgba(120,30,0,0)');ctx.fillStyle=ig;ctx.fillRect(fbx,fby-40,fbw,fbh+40);
    // logs
    ctx.fillStyle='#5a3418';ctx.save();ctx.translate(fbx+fbw/2,bot-14);ctx.rotate(-.12);rr(ctx,-fbw*.36,-10,fbw*.72,20,10);ctx.fill();ctx.restore();ctx.save();ctx.translate(fbx+fbw/2,bot-24);ctx.rotate(.15);rr(ctx,-fbw*.3,-9,fbw*.6,18,9);ctx.fillStyle='#6e4224';ctx.fill();ctx.restore();
    // flames
    for(let i=0;i<7;i++){const k=i/6,fxp=fbx+fbw*(.22+k*.56),hgt=fbh*(.45+.25*Math.sin(t*5+i*1.7)+.1*Math.sin(t*11+i))*(1-Math.abs(k-.5)*.8),wd=fbw*.1;
      for(const [c,s] of[['rgba(255,110,30,.85)',1],['rgba(255,190,60,.9)',.66],['rgba(255,245,190,.95)',.33]]){ctx.fillStyle=c;ctx.beginPath();const sx=Math.sin(t*6+i)*wd*.3*s;ctx.moveTo(fxp-wd*s,bot-22);ctx.quadraticCurveTo(fxp-wd*s*.9,bot-22-hgt*s*.6,fxp+sx,bot-22-hgt*s);ctx.quadraticCurveTo(fxp+wd*s*.9,bot-22-hgt*s*.6,fxp+wd*s,bot-22);ctx.closePath();ctx.fill()}}
    if(R()<.3)embers.push({x:fbx+fbw*rnd(.3,.7),y:bot-40,vy:-rnd(30,70),t:0});
    for(let i=embers.length-1;i>=0;i--){const e=embers[i];e.t+=1/60;e.y+=e.vy/60;e.x+=Math.sin(e.t*6)*.4;if(e.t>1.4){embers.splice(i,1);continue}ctx.fillStyle=`rgba(255,200,90,${1-e.t/1.4})`;ctx.fillRect(e.x,e.y,2,2)}
    ctx.restore();
    // hearth + mantel
    ctx.fillStyle='#6e655c';rr(ctx,x-24,bot-8,w+48,22,5);ctx.fill();
    const mg=ctx.createLinearGradient(0,top-22,0,top+18);mg.addColorStop(0,'#8a5a32');mg.addColorStop(1,'#4e2e16');ctx.fillStyle=mg;rr(ctx,g.fx+g.fw/2-g.mw/2,top-20,g.mw,30,6);ctx.fill();ctx.strokeStyle='#2e1a0c';ctx.lineWidth=2;ctx.stroke();
    // mantel bits: candles and a clock
    const mx=g.fx+g.fw/2;[[mx-g.mw*.42,0],[mx+g.mw*.42,0]].forEach(([cx2])=>{ctx.fillStyle='#f2ecd8';rr(ctx,cx2-7,top-62,14,42,3);ctx.fill();ctx.fillStyle=`rgba(255,200,90,${.85+.15*Math.sin(t*9+cx2)})`;ctx.beginPath();ctx.ellipse(cx2,top-70,4,8+Math.sin(t*11+cx2),0,0,TAU);ctx.fill();const gl=ctx.createRadialGradient(cx2,top-70,0,cx2,top-70,40);gl.addColorStop(0,'rgba(255,210,120,.35)');gl.addColorStop(1,'rgba(255,210,120,0)');ctx.fillStyle=gl;ctx.fillRect(cx2-40,top-110,80,80)});
    // evergreen garland along the mantel edge
    ctx.strokeStyle='#1f5a3a';ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(mx-g.mw/2+8,top+4);for(let i=1;i<=6;i++){const xa=mx-g.mw/2+8+(g.mw-16)*i/6;ctx.quadraticCurveTo(xa-(g.mw-16)/12,top+20,xa,top+4)}ctx.stroke();ctx.restore()}
  function drawStocking(s,t){const g=G(),a=stockAng(s,t),sw=g.sw,sh=g.sh;ctx.save();ctx.translate(s.x,g.mant+10);ctx.rotate(a);
    ctx.strokeStyle='#d9b45a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,16);ctx.stroke();
    const [c,trim]=s.col;const p=new Path2D();p.moveTo(-sw*.4,24);p.lineTo(sw*.4,24);p.lineTo(sw*.4,sh*.72);p.quadraticCurveTo(sw*.42,sh*.98,sw*.05,sh);p.lineTo(-sw*.62,sh);p.quadraticCurveTo(-sw*.95,sh*.98,-sw*.9,sh*.82);p.quadraticCurveTo(-sw*.86,sh*.66,-sw*.4,sh*.62);p.closePath();
    const sg=ctx.createLinearGradient(-sw*.5,0,sw*.5,0);sg.addColorStop(0,shadeHex(c,-.25));sg.addColorStop(.5,shadeHex(c,.1));sg.addColorStop(1,shadeHex(c,-.35));ctx.fillStyle=sg;ctx.fill(p);
    ctx.save();ctx.clip(p);ctx.fillStyle=trim;ctx.globalAlpha=.85;for(let i=0;i<4;i++){ctx.fillRect(-sw,sh*(.35+i*.12),sw*2,4)}ctx.globalAlpha=1;ctx.fillStyle='#f6f0e2';ctx.beginPath();ctx.ellipse(-sw*.56,sh*.9,sw*.3,sh*.12,0,0,TAU);ctx.fill();ctx.restore();ctx.strokeStyle='#3b2414';ctx.lineWidth=2.5;ctx.stroke(p);
    // presents poking out of the top
    landed.filter(l=>l.s===s).forEach((l,i)=>{ctx.save();ctx.translate(l.dx,22-Math.min(3,i)*9);ctx.rotate(l.rot);gift(0,-6,24,l.c);ctx.restore()});
    // fluffy cuff with the name
    ctx.fillStyle='#fbf6ec';rr(ctx,-sw*.56,16,sw*1.12,24,11);ctx.fill();ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.stroke();
    
    ctx.fillStyle='#7a1420';ctx.font=`600 ${L.tall?14:13}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.name,0,28,sw*.96);
    ctx.restore();s.wob=Math.max(0,s.wob-.02)}
  function gift(x,y,s,c){ctx.save();ctx.translate(x,y);const g2=ctx.createLinearGradient(-s/2,0,s/2,0);g2.addColorStop(0,shadeHex(c[0],.15));g2.addColorStop(1,shadeHex(c[0],-.3));ctx.fillStyle=g2;rr(ctx,-s/2,-s/2,s,s,3);ctx.fill();ctx.strokeStyle='#3b2414';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle=c[1];ctx.fillRect(-s*.09,-s/2,s*.18,s);ctx.fillRect(-s/2,-s*.09,s,s*.18);ctx.beginPath();ctx.ellipse(-s*.18,-s*.58,s*.2,s*.11,.5,0,TAU);ctx.ellipse(s*.18,-s*.58,s*.2,s*.11,-.5,0,TAU);ctx.fill();ctx.restore()}
  function drawCat(t,dt){const g=G();cat.bonk=Math.max(0,cat.bonk-dt*2);
    if(cat.state==='walk'){cat.x+=cat.dir*dt*.09;if(cat.x<.05||cat.x>.95){cat.dir*=-1;cat.x=clamp(cat.x,.05,.95)}if(T>cat.walkUntil){cat.state='sit';cat.walkUntil=T+rnd(2,4);if(R()<.5)catSay(pick(['Prrr…','Mew.','*yawn*']),1.4)}}
    else if(cat.state==='sit'&&T>cat.walkUntil){cat.state='walk';cat.dir=R()<.5?-1:1;cat.walkUntil=T+rnd(2.5,5)}
    const x=g.fx-40+(g.fw+80)*cat.x,y=g.mant-20;ctx.save();ctx.translate(x,y);const face=cat.state==='walk'?cat.dir:1;ctx.scale(face*(L.tall?1.15:1),L.tall?1.15:1);
    const orange='#e08a3a',dk='#a85a1e';const sleep=cat.state==='sleep';const jump=cat.bonk>0?-Math.sin(cat.bonk*PI)*16:0;ctx.translate(0,jump);
    if(sleep){ctx.fillStyle=orange;ctx.beginPath();ctx.ellipse(0,-12,30,14,0,0,TAU);ctx.fill();ctx.strokeStyle=dk;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(26,-6);ctx.quadraticCurveTo(38,4,10,2);ctx.stroke();
      ctx.fillStyle=orange;ctx.beginPath();ctx.arc(-22,-14,12,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(-31,-21);ctx.lineTo(-30,-32);ctx.lineTo(-23,-25);ctx.fill();ctx.beginPath();ctx.moveTo(-18,-25);ctx.lineTo(-12,-33);ctx.lineTo(-11,-21);ctx.fill();
      ctx.strokeStyle='#3b2414';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(-26,-14,3,.2,PI-.2);ctx.moveTo(-17,-14);ctx.arc(-19,-14,3,.2,PI-.2);ctx.stroke();ctx.strokeStyle=dk;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-6+i*10,-25);ctx.lineTo(-2+i*10,-17);ctx.stroke()}
      const z=(t*.6)%1;ctx.fillStyle=`rgba(255,255,255,${1-z})`;ctx.font=`600 ${12+z*8}px ${FONT}`;ctx.fillText('z',-34-z*10,-34-z*24)}
    else{const step=cat.state==='walk'?Math.sin(t*10):0;ctx.strokeStyle=dk;ctx.lineWidth=6;ctx.lineCap='round';[[-14,step],[-6,-step],[10,-step],[18,step]].forEach(([lx,s])=>{ctx.beginPath();ctx.moveTo(lx,-12);ctx.lineTo(lx+s*4,0);ctx.stroke()});
      ctx.fillStyle=orange;ctx.beginPath();ctx.ellipse(2,-18,24,11,0,0,TAU);ctx.fill();ctx.strokeStyle=orange;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-20,-20);ctx.quadraticCurveTo(-36,-30+Math.sin(t*3)*6,-30,-46);ctx.stroke();
      ctx.save();ctx.translate(26,-28);ctx.fillStyle=orange;ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(-9,-6);ctx.lineTo(-7,-19);ctx.lineTo(0,-10);ctx.fill();ctx.beginPath();ctx.moveTo(3,-10);ctx.lineTo(10,-18);ctx.lineTo(10,-4);ctx.fill();
      ctx.fillStyle='#2e3a1a';const wide=cat.bonk>0;ctx.beginPath();ctx.ellipse(-3,-1,2.4,wide?4:3,0,0,TAU);ctx.ellipse(5,-1,2.4,wide?4:3,0,0,TAU);ctx.fill();ctx.fillStyle='#e86a7a';ctx.beginPath();ctx.moveTo(1,3);ctx.lineTo(-1,5);ctx.lineTo(3,5);ctx.fill();
      ctx.strokeStyle='rgba(60,30,10,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(6,5);ctx.lineTo(16,3);ctx.moveTo(6,6);ctx.lineTo(16,8);ctx.stroke();ctx.restore();
      ctx.strokeStyle=dk;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-8+i*9,-28);ctx.lineTo(-5+i*9,-21);ctx.stroke()}}
    ctx.restore();cat.sayT-=dt;if(cat.sayT>0)bubble(ctx,x+(L.tall?-6:-4),y-(sleep?40:56),cat.say,L.tall?22:18,Math.min(1,cat.sayT*2),x>L.W*.6?-1:1)}
  function sling(t){const g=G(),[sx,sy]=g.sling;ctx.save();
    // pile of presents waiting
    const left=SHOTS-shot-(proj?0:1);for(let i=0;i<Math.max(0,left);i++){const px=sx+(L.tall?-200:-170)+(i%4)*30,py=sy+28-Math.floor(i/4)*26;gift(px,py,24,WRAP[i%WRAP.length])}
    // forks (drawn a bit larger, around the pouch point)
    ctx.save();ctx.translate(sx,sy-14);ctx.scale(1.45,1.45);ctx.translate(-sx,-(sy-14));
    ctx.strokeStyle='#6e4224';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy+60);ctx.lineTo(sx,sy+18);ctx.moveTo(sx,sy+22);ctx.lineTo(sx-26,sy-14);ctx.moveTo(sx,sy+22);ctx.lineTo(sx+26,sy-14);ctx.stroke();
    ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    // band + the present in the pouch
    let px=sx,py=sy-12;if(!proj&&state==='go'){const pull=drag||keyAim?aimP*(L.tall?160:140):0;px=sx-Math.cos(aimA)*pull;py=sy-12-Math.sin(aimA)*pull}
    ctx.strokeStyle='#5a2a14';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(sx-38,sy-14);ctx.lineTo(px,py);ctx.lineTo(sx+38,sy-14);ctx.stroke();
    if(!proj&&state==='go'&&shot<SHOTS)gift(px,py,28,WRAP[shot%WRAP.length]);
    // aim guide dots
    if(!proj&&state==='go'&&(drag||keyAim)){const [vx,vy]=vel();let x=sx,y=sy-10,vx2=vx,vy2=vy;ctx.fillStyle='rgba(255,248,220,.95)';ctx.strokeStyle='rgba(59,36,20,.8)';ctx.lineWidth=1.6;for(let i=0;i<20;i++){for(let k=0;k<3;k++){vy2+=GRAV/90;x+=vx2/90;y+=vy2/90}ctx.globalAlpha=1-i/22;ctx.beginPath();ctx.arc(x,y,5.5-i*.18,0,TAU);ctx.fill();ctx.stroke()}ctx.globalAlpha=1}
    // hint hand on the first shot
    if(shot===0&&!drag&&!keyAim&&state==='go'){const k=(t%1.8)/1.8,hx=sx+30*Math.sin(k*PI)*.0-(k*60),hy=sy+k*70;ctx.globalAlpha=Math.sin(k*PI);ctx.fillStyle='#fff8e6';ctx.strokeStyle='#3b2414';ctx.lineWidth=2;ctx.beginPath();ctx.arc(hx,hy,12,0,TAU);ctx.fill();ctx.stroke();ctx.globalAlpha=1;
      text(ctx,'Pull back and let go!',sx,sy+(L.tall?110:-90)+(L.tall?0:-20),L.tall?26:22)}
    ctx.restore()}
  L.fit();makeStock();C.onfit=()=>{const old=L.tall;L.fit();if(old!==L.tall){makeStock();landed.length=0}};
  window.__d21={aim:(a,p)=>{aimA=a;aimP=p;keyAim=true},fire:()=>fire(),get:()=>({shot,pts,state,proj:!!proj,pp:proj&&[Math.round(proj.x),Math.round(proj.y),!!proj.bonked],T,stock:stock.map(s=>({x:s.x,o:opening(s,T)})),sling:sl(),tall:L.tall,L:{W:L.W,H:L.H,u:L.u,ox:L.ox,oy:L.oy},C:{w:C.w,h:C.h}})};
  api.loop(dt=>{T+=dt;const w=C.w,h=C.h,g=G();ctx.clearRect(0,0,w,h);room(T);
    if(state==='go'&&!proj&&shot>=SHOTS){state='end';endT=0}if(state==='go'){const n=Math.min(40,Math.ceil(dt*240));for(let k=0;k<n&&proj;k++)step(dt/n)}else if(state==='end'){endT+=dt}
    ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);sideBits(T);fireplace(T);
    stock.forEach(s=>{s.amp=lerp(s.amp,swingAmp(),dt*.8);drawStocking(s,T)});drawCat(T,dt);
    debris.forEach(d=>{d.t+=dt;ctx.save();ctx.globalAlpha=clamp(2-d.t/2,0,1);ctx.translate(d.x,d.y);ctx.rotate(d.rot);gift(0,0,26,d.c);ctx.restore()});for(let i=debris.length-1;i>=0;i--)if(debris[i].t>4)debris.splice(i,1);
    sling(T);
    if(proj){ctx.save();ctx.translate(proj.x,proj.y);ctx.rotate(proj.rot);gift(0,0,30,proj.c);ctx.restore()}
    ctx.restore();
    if(flash>0){flash-=dt;ctx.fillStyle=`rgba(255,240,180,${flash*.5})`;ctx.fillRect(0,0,w,h)}
    fx.draw(ctx,dt,Math.min(w,h)/60);
    if(msgT>0){msgT-=dt;ctx.save();ctx.globalAlpha=Math.min(1,msgT*2);text(ctx,msg,w/2,L.oy+(L.tall?150:95)*L.u,Math.min(w,h)*(msg==='SWISH!'?.11:.065),msg==='SWISH!'?'#ffe68a':'#fff8e6');ctx.restore()}
    readyGo(ctx,w,h,T);api.score(`Presents ${Math.min(shot+(proj?0:1),SHOTS)}/${SHOTS} · Points ${pts}`);
    if(state==='end'&&endT>1.2){const stars=pts>=16?3:pts>=8?2:pts>=1?1:0;api.end({stars,title:stars===3?'Stocking champions!':stars===2?'Great flinging!':'Nice try!',text:`You landed <b>${landed.length}</b> present${landed.length===1?'':'s'} for <b>${pts}</b> points, with <b>${swishes}</b> SWISH${swishes===1?'':'es'}!`});return false}});
 }};
})();
/* Door 22 (Cookie Judge) lives in its own file; load it after this one so its GAMES[22] wins. */
(function(){const s=document.createElement("script");s.src="games_door22.js";s.charset="utf-8";s.onerror=()=>{};document.head.append(s)})();
