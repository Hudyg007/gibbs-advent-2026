/* Games for doors 2 and 6 (Trap the Burglars, Catch Santa on Camera), plus spare first versions of Hot Cocoa Service and Ticket Punch.
   Loaded by a small loader at the end of doors.js, after the other game files. The games these replace are kept in window.SPARE_GAMES. */
(function(){
function boot(){
const {rnd,pick,shuffle,el,sfx,star5,img,text,title,Fx,readyGo}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const lerp=(a,b,t)=>a+(b-a)*t;
const NEW={};
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const T2=(f,t,d,v,ty)=>{try{if(typeof tone==='function')tone(f,t,d,v,ty)}catch(e){}};
function noise(dur,v,type,freq){try{const a=typeof audio==='function'&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const k=1-i/n;d[i]=(R()*2-1)*k*k}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}}
const css=`.tp-pick{position:absolute;inset:auto 0 0 0;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;padding:10px;z-index:3}
.tp-pick button{font:600 clamp(14px,2.2vmin,20px)/1.1 var(--ui);border:0;border-radius:14px;padding:.6em .9em;background:#fffaf0;color:#3b2414;box-shadow:0 4px 0 #c9a868;cursor:pointer}
.tp-pick button.on{background:#2f6b45;color:#fff;box-shadow:0 4px 0 #173f27}
.tp-spot{position:absolute;transform:translate(-50%,-50%);width:clamp(40px,7vmin,64px);aspect-ratio:1;border-radius:50%;border:3px dashed #fff3c4;background:rgba(255,243,196,.18);cursor:pointer;z-index:2;color:#fff3c4;font:700 clamp(18px,3vmin,28px)/1 var(--ui);padding:0}
.tp-spot.set{border-style:solid;background:rgba(47,107,69,.35)}.tp-spot.sel{box-shadow:0 0 0 4px #ffe27a,0 0 24px 6px rgba(255,226,122,.7)}
.tp-pick[hidden],.tp-spot[hidden]{display:none}
.tp-bar{position:absolute;left:0;right:0;top:8px;display:flex;justify-content:center;gap:10px;z-index:3;pointer-events:none}.tp-bar>*{pointer-events:auto}
.tp-msg{font:600 clamp(14px,2.2vmin,20px)/1.2 var(--ui);background:rgba(255,250,240,.92);color:#3b2414;border-radius:999px;padding:.5em 1em;box-shadow:0 3px 10px rgba(0,0,0,.25)}
.tk-row{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;z-index:3}
.tp-tray{gap:8px;padding:0 8px}.tp-trap{display:inline-flex;align-items:center;gap:.35em;padding:.35em 1em .35em .45em!important}.tp-ico{width:2.6em;height:2.6em;margin:-.3em 0}
.tp-trap.sel{background:#fff3c4!important;outline:3px solid #ffb400;outline-offset:2px}.tp-trap.used{opacity:.55}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);

/* =====================================================================
   Door 8: Ticket Punch. One golden ticket per kid, punched to reveal their word.
   Edit KIDS to set each kid's name and personal word (letters A to Z).
   ===================================================================== */
const KIDS=[{name:'Kid One',word:'JOLLY'},{name:'Kid Two',word:'SNOWY'},{name:'Kid Three',word:'MERRY'}];
const FONT={A:[[[0,6],[0,2],[2,0],[4,2],[4,6]],[[0,3.6],[4,3.6]]],B:[[[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]],[[3,3],[4,4],[4,5],[3,6],[0,6]]],C:[[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5]]],
 D:[[[0,0],[0,6],[3,6],[4,5],[4,1],[3,0],[0,0]]],E:[[[4,0],[0,0],[0,6],[4,6]],[[0,3],[3,3]]],F:[[[4,0],[0,0],[0,6]],[[0,3],[3,3]]],G:[[[4,1],[3,0],[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,3],[2,3]]],
 H:[[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],I:[[[1,0],[3,0]],[[2,0],[2,6]],[[1,6],[3,6]]],J:[[[4,0],[4,5],[3,6],[1,6],[0,5]]],K:[[[0,0],[0,6]],[[4,0],[0,3.6]],[[1.4,2.5],[4,6]]],L:[[[0,0],[0,6],[4,6]]],
 M:[[[0,6],[0,0],[2,3],[4,0],[4,6]]],N:[[[0,6],[0,0],[4,6],[4,0]]],O:[[[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]]],P:[[[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]]],
 Q:[[[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]],[[2.5,4.5],[4,6]]],R:[[[0,6],[0,0],[3,0],[4,1],[4,2],[3,3],[0,3]],[[2,3],[4,6]]],S:[[[4,1],[3,0],[1,0],[0,1],[0,2],[1,3],[3,3],[4,4],[4,5],[3,6],[1,6],[0,5]]],
 T:[[[0,0],[4,0]],[[2,0],[2,6]]],U:[[[0,0],[0,5],[1,6],[3,6],[4,5],[4,0]]],V:[[[0,0],[2,6],[4,0]]],W:[[[0,0],[1,6],[2,3],[3,6],[4,0]]],X:[[[0,0],[4,6]],[[4,0],[0,6]]],Y:[[[0,0],[2,3],[4,0]],[[2,3],[2,6]]],Z:[[[0,0],[4,0],[0,6],[4,6]]]};
function wordStrokes(word){const out=[];let cx=0;const seen=[];
  for(const ch of word.toUpperCase()){if(ch===' '){cx+=3;continue}const f=FONT[ch];if(!f)continue;
    f.forEach(line=>{const holes=[];for(let i=0;i<line.length-1;i++){const [ax,ay]=line[i],[bx,by]=line[i+1],L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.round(L/.75));for(let k=0;k<=n;k++){const x=cx+lerp(ax,bx,k/n),y=lerp(ay,by,k/n);if(!seen.some(([sx,sy])=>Math.hypot(sx-x,sy-y)<.4)){seen.push([x,y]);holes.push([x,y])}}}if(holes.length)out.push(holes)});cx+=5.6}
  return{strokes:out,width:Math.max(4,cx-1.6)}}
NEW[8]={title:'Ticket Punch',type:'Personal',icon:'star',startLabel:'Get your tickets',againLabel:'Punch again',
 how:'Everyone gets their very own golden ticket. Tap the glowing dot and the conductor’s punch goes ka-CHUNK! Keep punching, one dot after another, to find out the secret word on your ticket. Take turns!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();let k=0,cur=null,step=0,queue=[],qt=0,T=0,shake=0,done=false,confetti=[],nextBtn=null,glowT=0;
  const kids=KIDS.filter(x=>x&&x.name);
  function load(i){const kid=kids[i];const ws=wordStrokes(kid.word);cur={kid,...ws,punched:[],done:false,reveal:0};step=0;queue=[];T=0;
    api.score(`Ticket ${i+1} of ${kids.length}`);if(nextBtn){nextBtn.remove();nextBtn=null}}
  load(0);
  const punchSnd=()=>{noise(.12,.35,'lowpass',380);T2(1900,0,.04,.04,'square');T2(240,.01,.08,.06,'triangle')};
  function geo(){const w=C.w,h=C.h,tw=Math.min(w*.92,h*1.75),th=Math.min(h*.82,tw*.5),tx=(w-tw)/2,ty=(h-th)/2-h*.02;
    const g=Math.min(tw*.82/cur.width,th*.4/6),ox=tx+(tw-cur.width*g)/2,oy=ty+th*.47;return{tx,ty,tw,th,g,ox,oy}}
  const holePos=([x,y],G)=>[G.ox+x*G.g,G.oy+y*G.g];
  function punch(){if(!cur||cur.done||queue.length)return;const s=cur.strokes[step];if(!s)return;queue=s.slice();qt=0}
  api.on(C.c,'pointerdown',e=>{if(!cur||cur.done)return;const [x,y]=C.pos(e),G=geo();const s=cur.strokes[step];if(!s)return;const [dx,dy]=holePos(s[0],G);
    if(Math.hypot(x-dx,y-dy)<Math.max(36,G.g*2.4))punch();else{shake=.3;fx.add(dx,dy-G.g,'Tap me!','#ffe27a')}});
  api.key((e,down)=>{if(e.key==='Enter'||e.key===' '){if(down&&cur&&!cur.done){punch();return true}}});
  api.loop((dt,now)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;glowT+=dt;const G=geo();
   // background: warm train carriage wall
   const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#5a2a1a');bg.addColorStop(1,'#2e140c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
   ctx.strokeStyle='rgba(255,210,150,.08)';ctx.lineWidth=2;for(let x=0;x<w;x+=u*8){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
   const lg=ctx.createRadialGradient(w/2,0,0,w/2,0,h);lg.addColorStop(0,'rgba(255,214,140,.35)');lg.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,w,h);
   // punching
   if(queue.length){qt-=dt;if(qt<=0){const p=queue.shift();cur.punched.push(p);punchSnd();qt=.085;const [X,Y]=holePos(p,G);for(let i=0;i<5;i++)confetti.push({x:X,y:Y,vx:rnd(-1,1)*u*12,vy:rnd(-2,1)*u*10,t:0,c:pick(['#f5d36a','#e8b33a','#fff3c4'])});
     if(!queue.length){step++;if(step>=cur.strokes.length){cur.done=true;sfx.win();for(let i=0;i<40;i++)confetti.push({x:w/2+rnd(-1,1)*G.tw*.4,y:G.ty,vx:rnd(-1,1)*u*20,vy:rnd(-3,0)*u*20,t:0,c:pick(['#e0474f','#4a9a63','#f5d36a','#4f86cf'])});
       const last=k>=kids.length-1;nextBtn=api.btn(last?'All aboard!':`Next ticket: ${kids[k+1].name}`,'green',()=>{if(last){api.end({stars:3,title:'All aboard!',text:`Every ticket has been punched. ${kids.map(x=>`${x.name}: <b>${x.word.toUpperCase()}</b>`).join(' · ')}`})}else{k++;load(k)}});
       const row=el('div','tk-row');row.append(nextBtn);api.stage.append(row);nextBtn=row;setTimeout(()=>{const b=row.querySelector('button');b&&b.focus({preventScroll:true})},50)}}}}
   // the ticket
   ctx.save();if(shake>0){ctx.translate(Math.sin(now*60)*shake*u*2,0);shake=Math.max(0,shake-dt)}
   const {tx,ty,tw,th}=G,nr=th*.12;ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=u*4;ctx.shadowOffsetY=u*1.5;
   const tg=ctx.createLinearGradient(tx,ty,tx+tw,ty+th);tg.addColorStop(0,'#f8dc84');tg.addColorStop(.45,'#e8b33a');tg.addColorStop(.55,'#f5d36a');tg.addColorStop(1,'#c99a3e');ctx.fillStyle=tg;
   ctx.beginPath();ctx.moveTo(tx+nr,ty);ctx.lineTo(tx+tw-nr,ty);ctx.arc(tx+tw,ty,nr,Math.PI,Math.PI/2,true);ctx.lineTo(tx+tw,ty+th-nr);ctx.arc(tx+tw,ty+th,nr,-Math.PI/2,Math.PI,true);ctx.lineTo(tx+nr,ty+th);ctx.arc(tx,ty+th,nr,0,-Math.PI/2,true);ctx.lineTo(tx,ty+nr);ctx.arc(tx,ty,nr,Math.PI/2,0,true);ctx.closePath();ctx.fill();
   ctx.shadowColor='transparent';ctx.strokeStyle='#8a5a12';ctx.lineWidth=Math.max(1.5,u*.35);ctx.setLineDash([u*1.2,u*.8]);rr(ctx,tx+th*.08,ty+th*.08,tw-th*.16,th*.84,th*.06);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#7a4a0c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`400 ${th*.085}px "IM Fell English SC", Georgia, serif`;ctx.fillText('Snowbright Express  ·  Admit One',tx+tw/2,ty+th*.17);
   ctx.font=`400 ${th*.13}px "IM Fell English SC", Georgia, serif`;ctx.fillStyle='#5a2a0c';ctx.fillText(cur.kid.name,tx+tw/2,ty+th*.31);
   ctx.font=`600 ${th*.055}px Fredoka, sans-serif`;ctx.fillStyle='#7a4a0c';ctx.fillText('December 8  ·  Platform ★  ·  Seat 1',tx+tw/2,ty+th*.9);
   [[tx+th*.2,ty+th*.25],[tx+tw-th*.2,ty+th*.25]].forEach(([x,y])=>{ctx.fillStyle='#b8860b';star5(ctx,x,y,th*.06);ctx.fill()});
   // faint guide dots for the whole word, then holes
   const all=cur.strokes.flat();ctx.fillStyle='rgba(122,74,12,.18)';all.forEach(p=>{const [X,Y]=holePos(p,G);ctx.beginPath();ctx.arc(X,Y,G.g*.16,0,6.283);ctx.fill()});
   cur.punched.forEach(p=>{const [X,Y]=holePos(p,G);ctx.fillStyle='#2e140c';ctx.beginPath();ctx.arc(X,Y,G.g*.3,0,6.283);ctx.fill();ctx.strokeStyle='rgba(255,240,200,.8)';ctx.lineWidth=Math.max(1,G.g*.06);ctx.beginPath();ctx.arc(X,Y+G.g*.03,G.g*.3,.2,Math.PI-.2);ctx.stroke()});
   // next stroke: dotted preview and a pulsing target
   if(!cur.done&&!queue.length&&cur.strokes[step]){const s=cur.strokes[step];ctx.fillStyle='rgba(255,255,255,.55)';s.forEach(p=>{const [X,Y]=holePos(p,G);ctx.beginPath();ctx.arc(X,Y,G.g*.12,0,6.283);ctx.fill()});
     const [X,Y]=holePos(s[0],G),pul=.5+.5*Math.sin(glowT*6);const gg=ctx.createRadialGradient(X,Y,0,X,Y,G.g*1.4);gg.addColorStop(0,`rgba(255,255,220,${.7+pul*.3})`);gg.addColorStop(1,'rgba(255,240,150,0)');ctx.fillStyle=gg;ctx.fillRect(X-G.g*1.4,Y-G.g*1.4,G.g*2.8,G.g*2.8);
     ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,G.g*.08);ctx.beginPath();ctx.arc(X,Y,G.g*(.45+pul*.15),0,6.283);ctx.stroke()}
   if(cur.done){cur.reveal=Math.min(1,cur.reveal+dt*1.5);ctx.globalAlpha=cur.reveal;text(ctx,cur.kid.word.toUpperCase()+'!',w/2,ty+th+Math.min(u*7,(h-ty-th)*.5),Math.min(u*7,th*.18),'#fff3c4','#3b2414');ctx.globalAlpha=1}
   ctx.restore();
   for(let i=confetti.length-1;i>=0;i--){const p=confetti[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=u*40*dt;if(p.t>1.6||p.y>h+10){confetti.splice(i,1);continue}ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,u*.8,u*.5)}
   fx.draw(ctx,dt,u);
   if(T<3&&!cur.punched.length){ctx.globalAlpha=clamp(3-T,0,1);text(ctx,`${cur.kid.name}, this one’s yours! Tap the glowing dot.`,w/2,G.ty-Math.min(u*5,G.ty*.5),Math.min(u*3.4,22),'#fff3c4','#3b2414');ctx.globalAlpha=1}
  });
 }};

/* =====================================================================
   Door 6: Catch Santa on Camera (v2). The real painted village, seen through a camera.
   Drag (or arrow keys) to look around, tap (or OK) to snap. Santa pops out of chimneys,
   windows and from behind things; elves, reindeer and the cat are decoys.
   ===================================================================== */
const INK6='#2b1a12';
function ink6(ctx,w){ctx.strokeStyle=INK6;ctx.lineWidth=w||2.2;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
function shadeFill(ctx,c1,c2,x0,y0,x1,y1){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fill()}
/* characters are drawn in design units: shoulders span -50..50, waist at y=0, head around y=-80 */
function torso6(ctx,c1,c2){ctx.beginPath();ctx.moveTo(-44,4);ctx.bezierCurveTo(-49,-18,-54,-40,-36,-51);ctx.quadraticCurveTo(0,-62,36,-51);ctx.bezierCurveTo(54,-40,49,-18,44,4);ctx.closePath();shadeFill(ctx,c1,c2,-40,-50,40,0);ink6(ctx)}
function face6(ctx,y,r,skin,happy){ctx.beginPath();ctx.arc(0,y,r,0,6.283);shadeFill(ctx,skin,'#e0a882',-r,y-r,r,y+r);ink6(ctx);
  ctx.fillStyle='rgba(232,120,110,.45)';ctx.beginPath();ctx.arc(-r*.55,y+r*.25,r*.24,0,6.283);ctx.arc(r*.55,y+r*.25,r*.24,0,6.283);ctx.fill();
  ctx.fillStyle=INK6;if(happy){ctx.lineWidth=2;ctx.beginPath();ctx.arc(-r*.36,y-r*.08,r*.13,Math.PI*1.1,Math.PI*1.9);ctx.moveTo(r*.49,y-r*.12);ctx.arc(r*.36,y-r*.08,r*.13,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
  else{ctx.beginPath();ctx.arc(-r*.36,y-r*.1,r*.1,0,6.283);ctx.arc(r*.36,y-r*.1,r*.1,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-r*.32,y-r*.14,r*.035,0,6.283);ctx.arc(r*.4,y-r*.14,r*.035,0,6.283);ctx.fill()}}
function arm6(ctx,col,col2,wave,cuff){ctx.save();ctx.translate(34,-44);ctx.rotate(-.5-wave*.35);ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-7,-40);ctx.lineTo(9,-40);ctx.lineTo(10,2);ctx.closePath();shadeFill(ctx,col,col2,-9,0,9,0);ink6(ctx);
  ctx.beginPath();ctx.roundRect(-11,-46,22,9,4);ctx.fillStyle=cuff;ctx.fill();ink6(ctx,1.8);
  ctx.beginPath();ctx.ellipse(0,-55,10,11,0,0,6.283);ctx.fillStyle=col===('#c8312f')?'#2a2420':'#7a2a22';ctx.fill();ink6(ctx,1.8);ctx.beginPath();ctx.ellipse(-9,-52,4,6,-.5,0,6.283);ctx.fill();ink6(ctx,1.6);ctx.restore()}
function drawSanta6(ctx,wave){
  arm6(ctx,'#c8312f','#8e1d22',wave,'#f6f1e8');
  torso6(ctx,'#d8473e','#97222a');
  ctx.beginPath();ctx.rect(-44,-11,88,11);ctx.fillStyle='#2a1d18';ctx.fill();ink6(ctx,1.8);ctx.beginPath();ctx.rect(-8,-13,16,15);ctx.strokeStyle='#e9bf4a';ctx.lineWidth=3;ctx.stroke();
  ctx.beginPath();ctx.rect(-6,-50,12,39);shadeFill(ctx,'#fbf8f2','#c9d3e2',-6,0,6,0);ink6(ctx,1.6);
  // beard
  ctx.beginPath();ctx.moveTo(-26,-76);ctx.bezierCurveTo(-34,-52,-22,-30,-8,-24);ctx.quadraticCurveTo(0,-19,8,-24);ctx.bezierCurveTo(22,-30,34,-52,26,-76);ctx.closePath();shadeFill(ctx,'#ffffff','#c3cfe0',0,-76,0,-22);ink6(ctx);
  ctx.strokeStyle='rgba(120,140,170,.55)';ctx.lineWidth=1.3;for(const x of [-14,-5,5,14]){ctx.beginPath();ctx.moveTo(x,-62);ctx.quadraticCurveTo(x*1.2,-44,x*.7,-30);ctx.stroke()}
  face6(ctx,-82,16,'#f6d0b0',false);
  // brows, nose, moustache
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-7,-90,6,2.6,.2,0,6.283);ctx.ellipse(7,-90,6,2.6,-.2,0,6.283);ctx.fill();
  ctx.beginPath();ctx.moveTo(0,-72);ctx.bezierCurveTo(-8,-78,-18,-74,-20,-66);ctx.bezierCurveTo(-12,-70,-6,-68,0,-68);ctx.bezierCurveTo(6,-68,12,-70,20,-66);ctx.bezierCurveTo(18,-74,8,-78,0,-72);ctx.fillStyle='#fdfdfb';ctx.fill();ink6(ctx,1.6);
  ctx.beginPath();ctx.arc(0,-77,4.6,0,6.283);ctx.fillStyle='#e98a7a';ctx.fill();ink6(ctx,1.5);
  ctx.beginPath();ctx.ellipse(0,-63,4,2.4,0,0,Math.PI);ctx.fillStyle='#7a2a22';ctx.fill();
  // hat
  ctx.beginPath();ctx.moveTo(-19,-95);ctx.bezierCurveTo(-16,-118,6,-130,30,-124);ctx.bezierCurveTo(22,-118,20,-108,19,-95);ctx.closePath();shadeFill(ctx,'#df4a40','#9a2228',-19,-128,20,-95);ink6(ctx);
  ctx.beginPath();ctx.roundRect(-23,-101,46,12,6);shadeFill(ctx,'#ffffff','#c9d3e2',0,-101,0,-89);ink6(ctx,1.8);
  ctx.beginPath();ctx.arc(32,-122,7,0,6.283);shadeFill(ctx,'#ffffff','#c9d3e2',26,-128,38,-116);ink6(ctx,1.8)}
function drawElf6(ctx,wave){
  arm6(ctx,'#3f8a4e','#245a33',wave,'#d33a30');
  torso6(ctx,'#4f9c5b','#2a6136');
  ctx.beginPath();ctx.rect(-44,-12,88,10);ctx.fillStyle='#5a3a1e';ctx.fill();ink6(ctx,1.6);
  ctx.beginPath();for(let i=0;i<=8;i++){const x=-34+i*8.5;ctx.lineTo(x,-52+(i%2?10:0))}ctx.lineTo(30,-58);ctx.lineTo(-30,-58);ctx.closePath();ctx.fillStyle='#d33a30';ctx.fill();ink6(ctx,1.6);
  // ears
  for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*13,-86);ctx.lineTo(s*30,-96);ctx.lineTo(s*15,-76);ctx.closePath();ctx.fillStyle='#f3c7a2';ctx.fill();ink6(ctx,1.8)}
  face6(ctx,-80,16,'#f8d4b4',true);
  ctx.beginPath();ctx.arc(0,-76,3.4,0,6.283);ctx.fillStyle='#e9917e';ctx.fill();ink6(ctx,1.3);
  ctx.beginPath();ctx.arc(0,-71,6,.2,Math.PI-.2);ink6(ctx,1.8);
  ctx.fillStyle='#e6a04a';for(const x of [-6,0,6])for(const y of [-73,-70]){ctx.beginPath();ctx.arc(x+(y===-70?3:0)-1.5,y,.9,0,6.283);ctx.fill()}
  // hat
  ctx.beginPath();ctx.moveTo(-18,-92);ctx.bezierCurveTo(-12,-122,10,-140,34,-118);ctx.bezierCurveTo(16,-120,14,-104,18,-92);ctx.closePath();shadeFill(ctx,'#5bab64','#2a6136',-18,-130,18,-92);ink6(ctx);
  ctx.beginPath();ctx.roundRect(-21,-98,42,9,4);ctx.fillStyle='#d33a30';ctx.fill();ink6(ctx,1.6);
  ctx.beginPath();ctx.arc(35,-117,5,0,6.283);ctx.fillStyle='#e9bf4a';ctx.fill();ink6(ctx,1.6)}
function drawDeer6(ctx,wave){
  // neck and chest
  ctx.beginPath();ctx.moveTo(-34,4);ctx.bezierCurveTo(-38,-30,-24,-56,-10,-66);ctx.lineTo(14,-62);ctx.bezierCurveTo(26,-40,38,-20,36,4);ctx.closePath();shadeFill(ctx,'#a26a3c','#6a4022',-30,-60,30,0);ink6(ctx);
  ctx.beginPath();ctx.moveTo(-16,4);ctx.bezierCurveTo(-18,-20,-8,-40,2,-46);ctx.bezierCurveTo(10,-34,14,-14,14,4);ctx.closePath();ctx.fillStyle='#e9d6b8';ctx.fill();
  ctx.beginPath();ctx.moveTo(-26,-30);ctx.quadraticCurveTo(0,-20,26,-30);ctx.lineWidth=5;ctx.strokeStyle='#b8302c';ctx.stroke();ctx.fillStyle='#e9bf4a';ctx.beginPath();ctx.arc(0,-24,5,0,6.283);ctx.fill();ink6(ctx,1.4);
  // antlers
  ctx.save();ctx.translate(0,-wave*2);ctx.strokeStyle='#5a3a1e';ctx.lineWidth=5.5;ctx.lineCap='round';
  for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*8,-98);ctx.quadraticCurveTo(s*14,-118,s*30,-128);ctx.moveTo(s*12,-110);ctx.lineTo(s*24,-108);ctx.moveTo(s*20,-122);ctx.lineTo(s*20,-136);ctx.moveTo(s*26,-126);ctx.lineTo(s*38,-130);ctx.stroke()}
  ctx.strokeStyle='#d9b98a';ctx.lineWidth=2.8;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*8,-98);ctx.quadraticCurveTo(s*14,-118,s*30,-128);ctx.moveTo(s*12,-110);ctx.lineTo(s*24,-108);ctx.moveTo(s*20,-122);ctx.lineTo(s*20,-136);ctx.moveTo(s*26,-126);ctx.lineTo(s*38,-130);ctx.stroke()}ctx.restore();
  // ears
  for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*22,-92,11,5,s*.5,0,6.283);ctx.fillStyle='#8a5530';ctx.fill();ink6(ctx,1.8)}
  // head
  ctx.beginPath();ctx.moveTo(-15,-98);ctx.bezierCurveTo(-24,-86,-16,-70,-10,-60);ctx.quadraticCurveTo(0,-52,10,-60);ctx.bezierCurveTo(16,-70,24,-86,15,-98);ctx.quadraticCurveTo(0,-106,-15,-98);shadeFill(ctx,'#b07848','#7a4a28',-15,-100,15,-60);ink6(ctx);
  ctx.beginPath();ctx.ellipse(0,-63,10,7,0,0,6.283);ctx.fillStyle='#e9d6b8';ctx.fill();ink6(ctx,1.4);
  ctx.beginPath();ctx.ellipse(0,-67,5.5,4,0,0,6.283);ctx.fillStyle='#2a1d18';ctx.fill();
  ctx.fillStyle=INK6;ctx.beginPath();ctx.arc(-8,-84,2.8,0,6.283);ctx.arc(8,-84,2.8,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-7,-85,.9,0,6.283);ctx.arc(9,-85,.9,0,6.283);ctx.fill()}
function drawCat6(ctx,wave){
  ctx.beginPath();ctx.moveTo(-30,4);ctx.bezierCurveTo(-34,-24,-24,-46,0,-48);ctx.bezierCurveTo(24,-46,34,-24,30,4);ctx.closePath();shadeFill(ctx,'#e8994a','#a85a22',-30,-48,30,0);ink6(ctx);
  ctx.save();ctx.translate(26,-6);ctx.rotate(-.6+wave*.5);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(26,-10,22,-44);ctx.lineWidth=11;ctx.strokeStyle=INK6;ctx.stroke();ctx.lineWidth=7.5;ctx.strokeStyle='#d98a40';ctx.stroke();ctx.restore();
  for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*8,-82);ctx.lineTo(s*22,-98);ctx.lineTo(s*24,-72);ctx.closePath();ctx.fillStyle='#e08c40';ctx.fill();ink6(ctx,1.8);ctx.beginPath();ctx.moveTo(s*12,-82);ctx.lineTo(s*20,-92);ctx.lineTo(s*21,-78);ctx.fillStyle='#f2b6a6';ctx.fill()}
  ctx.beginPath();ctx.ellipse(0,-66,24,20,0,0,6.283);shadeFill(ctx,'#f0a85a','#b8662a',-24,-86,24,-46);ink6(ctx);
  ctx.strokeStyle='#9a5220';ctx.lineWidth=2.4;for(const x of [-8,0,8]){ctx.beginPath();ctx.moveTo(x,-86);ctx.lineTo(x*.8,-78);ctx.stroke()}
  ctx.beginPath();ctx.ellipse(0,-58,11,7,0,0,6.283);ctx.fillStyle='#fbefe0';ctx.fill();
  ctx.fillStyle='#4a7a3a';ctx.beginPath();ctx.ellipse(-9,-69,4,5,0,0,6.283);ctx.ellipse(9,-69,4,5,0,0,6.283);ctx.fill();ctx.fillStyle=INK6;ctx.beginPath();ctx.ellipse(-9,-69,1.5,4.5,0,0,6.283);ctx.ellipse(9,-69,1.5,4.5,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.moveTo(-3,-61);ctx.lineTo(3,-61);ctx.lineTo(0,-58);ctx.closePath();ctx.fillStyle='#d97a7a';ctx.fill();
  ctx.strokeStyle='rgba(43,26,18,.7)';ctx.lineWidth=1.2;for(const s of [-1,1])for(const d of [-3,1]){ctx.beginPath();ctx.moveTo(s*8,-58+d*.5);ctx.lineTo(s*26,-60+d*2);ctx.stroke()}}
const CHAR6={santa:drawSanta6,elf:drawElf6,deer:drawDeer6,cat:drawCat6};
const SPR6={F:1.8,W:300,H:300,OX:140,OY:260,cache:{}};
function sprite6(kind,frame){const key=kind+frame;if(SPR6.cache[key])return SPR6.cache[key];const c=document.createElement('canvas');c.width=SPR6.W;c.height=SPR6.H;const x=c.getContext('2d');
  x.translate(SPR6.OX,SPR6.OY);x.scale(SPR6.F,SPR6.F);CHAR6[kind](x,frame);x.setTransform(1,0,0,1,0,0);
  // watercolour grain and a cool night tint so they sit inside the painting
  x.globalCompositeOperation='source-atop';for(let i=0;i<2600;i++){x.fillStyle=R()<.5?'rgba(70,40,20,.07)':'rgba(255,255,255,.08)';x.fillRect(R()*SPR6.W,R()*SPR6.H,1+R()*2,1+R()*2)}
  x.fillStyle='rgba(40,60,120,.10)';x.fillRect(0,0,SPR6.W,SPR6.H);SPR6.cache[key]=c;return c}
/* the spots, in pixels of village.jpg (2752 x 1536) */
/* ---- Door 6 world: a snowy street of houses at night, drawn once into two layers (sky + far hills, near street) ---- */
const W6={WW:3200,WH:1150,GY:905,FP:420,PAR:.55,cache:null};
function rng6(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function world6(){if(W6.cache)return W6.cache;const {WW,WH,GY,FP,PAR}=W6,rnd6=rng6(1225);const rr6=(a,b)=>a+(b-a)*rnd6();
  const farW=Math.ceil(WW*PAR+FP+1000);const far=document.createElement('canvas');far.width=farW;far.height=WH;const f=far.getContext('2d');
  const near=document.createElement('canvas');near.width=WW;near.height=WH;const n=near.getContext('2d');const spots=[];
  const O='#2b1a12',line=(c,w)=>{c.strokeStyle=O;c.lineWidth=w||2.4;c.lineJoin='round';c.stroke()};
  // ---------- far layer: sky, moon, aurora, hills, little houses ----------
  let g=f.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#070d26');g.addColorStop(.55,'#16265a');g.addColorStop(1,'#3a4f8a');f.fillStyle=g;f.fillRect(0,0,farW,WH);
  for(let i=0;i<520;i++){const x=rnd6()*farW,y=rnd6()*GY*.75,r=rnd6()<.06?1.8:rnd6()*1.1+.3;f.fillStyle=`rgba(255,255,240,${.4+rnd6()*.6})`;f.beginPath();f.arc(x,y,r,0,6.283);f.fill()}
  for(let b=0;b<3;b++){f.save();f.globalAlpha=.16;const y0=120+b*55;const ag=f.createLinearGradient(0,y0-60,0,y0+90);ag.addColorStop(0,'rgba(90,255,180,0)');ag.addColorStop(.5,b===1?'rgba(140,120,255,1)':'rgba(90,255,180,1)');ag.addColorStop(1,'rgba(90,255,180,0)');f.fillStyle=ag;f.beginPath();f.moveTo(0,y0);for(let x=0;x<=farW;x+=40)f.lineTo(x,y0+Math.sin(x*.0021+b*2)*55+Math.sin(x*.0063)*18);for(let x=farW;x>=0;x-=40)f.lineTo(x,y0+70+Math.sin(x*.0021+b*2+.6)*55);f.closePath();f.fill();f.restore()}
  const mx=FP+WW*PAR*.62,my=150;g=f.createRadialGradient(mx,my,0,mx,my,220);g.addColorStop(0,'rgba(255,248,220,.45)');g.addColorStop(1,'rgba(255,248,220,0)');f.fillStyle=g;f.fillRect(mx-220,my-220,440,440);f.fillStyle='#fff6d8';f.beginPath();f.arc(mx,my,48,0,6.283);f.fill();f.fillStyle='rgba(200,190,160,.35)';[[-14,-10,9],[12,8,7],[-4,18,5]].forEach(([a,b,r])=>{f.beginPath();f.arc(mx+a,my+b,r,0,6.283);f.fill()});
  const hill=(y,amp,col,snowCol,k)=>{f.beginPath();f.moveTo(0,WH);for(let x=0;x<=farW;x+=20)f.lineTo(x,y+Math.sin(x*.0017*k+k)*amp+Math.sin(x*.006+k)*amp*.3);f.lineTo(farW,WH);f.closePath();const hg=f.createLinearGradient(0,y-amp,0,y+200);hg.addColorStop(0,snowCol);hg.addColorStop(1,col);f.fillStyle=hg;f.fill()};
  hill(560,70,'#2a3a6a','#8fa3cf',1);hill(640,50,'#24325c','#6f84b8',2.3);
  for(let i=0;i<46;i++){const x=rr6(0,farW),y=640+Math.sin(x*.0017*2.3+2.3)*50+Math.sin(x*.006+2.3)*15+rr6(4,30),w=rr6(22,40),h=rr6(16,30);f.fillStyle='#3a3f5e';f.fillRect(x,y-h,w,h);f.fillStyle='#e6ecf8';f.beginPath();f.moveTo(x-4,y-h);f.lineTo(x+w/2,y-h-w*.45);f.lineTo(x+w+4,y-h);f.closePath();f.fill();if(rnd6()<.8){f.fillStyle='#ffd77a';f.fillRect(x+w*.2,y-h*.6,w*.18,h*.28);if(rnd6()<.6)f.fillRect(x+w*.6,y-h*.6,w*.18,h*.28)}}
  for(let i=0;i<80;i++){const x=rr6(0,farW),y=700+rr6(0,140),s=rr6(14,30);f.fillStyle='#1d2c4c';f.beginPath();f.moveTo(x,y-s*1.6);f.lineTo(x+s*.5,y);f.lineTo(x-s*.5,y);f.closePath();f.fill();f.fillStyle='rgba(230,240,255,.8)';f.beginPath();f.moveTo(x,y-s*1.6);f.lineTo(x+s*.18,y-s*1.05);f.lineTo(x-s*.18,y-s*1.05);f.closePath();f.fill()}
  // ---------- near layer: the street ----------
  // ground
  g=n.createLinearGradient(0,GY-30,0,WH);g.addColorStop(0,'#e9eff9');g.addColorStop(1,'#c3cfe6');n.fillStyle=g;n.fillRect(0,GY-30,WW,WH-GY+30);
  n.fillStyle='rgba(120,140,190,.25)';n.fillRect(0,GY+95,WW,70);n.strokeStyle='rgba(120,140,190,.35)';n.lineWidth=3;for(const yy of [GY+110,GY+150]){n.beginPath();for(let x=0;x<=WW;x+=30)n.lineTo(x,yy+Math.sin(x*.01)*3);n.stroke()}
  const PAL=[['#9b3a2e','#7a2a22','brick'],['#e8d7b4','#cdb88f','timber'],['#4a6f94','#3a5a7c','board'],['#5f8a5a','#4a7046','board'],['#c9a24a','#a8822e','board'],['#7a5a8a','#5f4470','board'],['#b85a3a','#94442a','brick'],['#efe6d2','#d4c6a8','timber']];
  const ROOF=['#4a2c2a','#3a4656','#4a3a2e','#5a3434'];
  let x=60;const houses=[];
  while(x<WW-440){const w=rr6(270,380),h=rr6(250,360),pal=PAL[houses.length%PAL.length],gap=rr6(50,110);const kind=houses.length%3===1?'flat':'gable';houses.push({x,w,h,pal,kind,roof:ROOF[houses.length%ROOF.length]});x+=w+gap;
    if(houses.length===4||houses.length===8){houses[houses.length-1].treeAfter=true;x+=150}}
  for(const H of houses){const bx=H.x,by=GY-H.h,bw=H.w,rh=bw*(H.kind==='flat'?.36:.5),ov=18;
    // chimneys (drawn first so the roof covers their base)
    const nch=H.kind==='flat'?1:(rnd6()<.5?2:1);const chs=[];for(let c=0;c<nch;c++){const cx=bx+bw*(nch===1?(rnd6()<.5?.28:.72):(c?.78:.22)),cw=rr6(40,54);
      const roofY=H.kind==='flat'?by-rh+Math.max(0,(Math.abs(cx-(bx+bw/2))-bw*.22))/(bw*.28)*rh:by-rh*(1-Math.abs(cx-(bx+bw/2))/(bw/2+ov));const top=roofY-rr6(70,100);chs.push({cx,cw,top,roofY})}
    for(const c of chs){n.beginPath();n.rect(c.cx-c.cw/2,c.top,c.cw,c.roofY-c.top+30);n.fillStyle='#8e3a2c';n.fill();line(n,2.2);n.strokeStyle='rgba(60,20,12,.45)';n.lineWidth=1.4;for(let yy=c.top+12;yy<c.roofY+20;yy+=12){n.beginPath();n.moveTo(c.cx-c.cw/2,yy);n.lineTo(c.cx+c.cw/2,yy);n.stroke();for(let xx=c.cx-c.cw/2+((yy/12)%2?8:16);xx<c.cx+c.cw/2;xx+=16){n.beginPath();n.moveTo(xx,yy-12);n.lineTo(xx,yy);n.stroke()}}
      n.beginPath();n.rect(c.cx-c.cw/2-6,c.top-8,c.cw+12,12);n.fillStyle='#6a2a20';n.fill();line(n,2);n.beginPath();n.moveTo(c.cx-c.cw/2-8,c.top-6);n.quadraticCurveTo(c.cx,c.top-24,c.cx+c.cw/2+8,c.top-6);n.closePath();n.fillStyle='#f6f9ff';n.fill();line(n,1.8);
      spots.push({t:'chim',x:c.cx,y:c.top-8,w:c.cw})}
    // walls
    g=n.createLinearGradient(0,by,0,GY);g.addColorStop(0,H.pal[0]);g.addColorStop(1,H.pal[1]);n.beginPath();n.rect(bx,by,bw,H.h);n.fillStyle=g;n.fill();
    n.save();n.beginPath();n.rect(bx,by,bw,H.h);n.clip();
    if(H.pal[2]==='brick'){n.strokeStyle='rgba(50,18,10,.35)';n.lineWidth=1.2;for(let yy=by+10;yy<GY;yy+=14){n.beginPath();n.moveTo(bx,yy);n.lineTo(bx+bw,yy);n.stroke();for(let xx=bx+((yy-by)/14%2?10:24);xx<bx+bw;xx+=28){n.beginPath();n.moveTo(xx,yy-14);n.lineTo(xx,yy);n.stroke()}}}
    else if(H.pal[2]==='board'){n.strokeStyle='rgba(20,20,30,.22)';n.lineWidth=1.6;for(let yy=by+14;yy<GY;yy+=16){n.beginPath();n.moveTo(bx,yy);n.lineTo(bx+bw,yy);n.stroke()}}
    else{n.strokeStyle='#5a3a24';n.lineWidth=9;for(const xx of [bx+bw*.02,bx+bw*.5,bx+bw*.98]){n.beginPath();n.moveTo(xx,by);n.lineTo(xx,GY);n.stroke()}n.beginPath();n.moveTo(bx,by+H.h*.45);n.lineTo(bx+bw,by+H.h*.45);n.stroke();n.lineWidth=7;n.beginPath();n.moveTo(bx,by+H.h*.45);n.lineTo(bx+bw*.25,by);n.moveTo(bx+bw,by+H.h*.45);n.lineTo(bx+bw*.75,by);n.stroke()}
    n.restore();n.beginPath();n.rect(bx,by,bw,H.h);line(n);
    g=n.createLinearGradient(0,by,0,by+38);g.addColorStop(0,'rgba(10,6,20,.45)');g.addColorStop(1,'rgba(10,6,20,0)');n.fillStyle=g;n.fillRect(bx,by,bw,38);
    // roof with a thick snow blanket and fairy lights
    n.beginPath();if(H.kind==='flat'){n.moveTo(bx-ov,by);n.lineTo(bx+bw*.22,by-rh);n.lineTo(bx+bw*.78,by-rh);n.lineTo(bx+bw+ov,by)}else{n.moveTo(bx-ov,by);n.lineTo(bx+bw/2,by-rh);n.lineTo(bx+bw+ov,by)}n.closePath();
    g=n.createLinearGradient(0,by-rh,0,by);g.addColorStop(0,H.roof);g.addColorStop(1,'#241612');n.fillStyle=g;n.fill();
    n.save();n.clip();for(let yy=by-rh-10,row=0;yy<by+10;yy+=15,row++){for(let xx=bx-ov-20+(row%2)*9;xx<bx+bw+ov+20;xx+=18){n.beginPath();n.arc(xx,yy,9,0,Math.PI);n.strokeStyle='rgba(0,0,0,.28)';n.lineWidth=1.6;n.stroke();n.beginPath();n.arc(xx,yy-1.5,7,Math.PI*1.1,Math.PI*1.9);n.strokeStyle='rgba(255,255,255,.07)';n.stroke()}}n.restore();
    n.beginPath();if(H.kind==='flat'){n.moveTo(bx-ov,by);n.lineTo(bx+bw*.22,by-rh);n.lineTo(bx+bw*.78,by-rh);n.lineTo(bx+bw+ov,by)}else{n.moveTo(bx-ov,by);n.lineTo(bx+bw/2,by-rh);n.lineTo(bx+bw+ov,by)}n.closePath();line(n);
    n.beginPath();const top=H.kind==='flat'?[[bx-ov-4,by-2],[bx+bw*.22,by-rh-14],[bx+bw*.78,by-rh-14],[bx+bw+ov+4,by-2]]:[[bx-ov-4,by-2],[bx+bw/2,by-rh-16],[bx+bw+ov+4,by-2]];
    {const pts=[];for(let i=1;i<top.length;i++){const [ax,ay]=top[i-1],[bx2,by2]=top[i],L=Math.hypot(bx2-ax,by2-ay),m=Math.ceil(L/12);for(let k=(i===1?0:1);k<=m;k++)pts.push([ax+(bx2-ax)*k/m,ay+(by2-ay)*k/m])}
     n.moveTo(pts[0][0],pts[0][1]-4);pts.forEach(p=>n.lineTo(p[0],p[1]-4));for(let i=pts.length-1;i>=0;i--){const [px,py]=pts[i];n.lineTo(px,Math.min(by+8,py+24+Math.sin(i*1.3)*6+Math.sin(i*.4)*4))}n.closePath();
     g=n.createLinearGradient(0,by-rh,0,by);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d6e1f3');n.fillStyle=g;n.fill();line(n,2);
     n.fillStyle='rgba(150,175,215,.45)';n.beginPath();pts.forEach((p,i)=>{const y2=Math.min(by+8,p[1]+24+Math.sin(i*1.3)*6+Math.sin(i*.4)*4);i?n.lineTo(p[0],y2-5):n.moveTo(p[0],y2-5)});for(let i=pts.length-1;i>=0;i--){const p=pts[i];n.lineTo(p[0],Math.min(by+8,p[1]+24+Math.sin(i*1.3)*6+Math.sin(i*.4)*4))}n.closePath();n.fill();
     for(let xx=bx-ov+8;xx<bx+bw+ov-6;xx+=19){const L=8+rnd6()*16;n.beginPath();n.moveTo(xx-4,by+4);n.lineTo(xx,by+4+L);n.lineTo(xx+4,by+4);n.closePath();n.fillStyle='rgba(235,245,255,.95)';n.fill();n.strokeStyle='rgba(43,26,18,.5)';n.lineWidth=1;n.stroke()}}
    if(H.kind==='flat')spots.push({t:'run',x0:bx+bw*.24,x1:bx+bw*.76,y:by-rh-10,s:52});
    // fairy lights along the eaves
    const cols=['#ff5a5a','#ffd84a','#5ac8ff','#7aff8a','#ff9ae0'];n.beginPath();for(let i=0;i<=72;i++){const t=i/72;n.lineTo(bx-ov+t*(bw+ov*2),by+10+Math.sin(t*Math.PI*6)*5)}n.strokeStyle='#1d1a1e';n.lineWidth=1.5;n.stroke();for(let i=0;i<=18;i++){const t=i/18,ex=bx-ov+t*(bw+ov*2),ey=by+10+Math.sin(t*Math.PI*6)*5;n.fillStyle=cols[i%5];n.beginPath();n.arc(ex,ey,4.2,0,6.283);n.fill();n.fillStyle='rgba(255,255,255,.18)';n.beginPath();n.arc(ex,ey,9,0,6.283);n.fill()}
    // windows: two rows, warm light, curtains, frames, snowy sills
    const rows=H.h>300?2:1,colsN=bw>330?3:2,ww=Math.min(66,bw/(colsN*1.9)),wh=ww*1.15;
    for(let r=0;r<rows;r++)for(let c=0;c<colsN;c++){if(r===rows-1&&c===Math.floor(colsN/2)&&colsN===3)continue;const wx=bx+bw*(c+.5)/colsN-ww/2,wy=by+30+r*(wh+40);if(r===rows-1&&colsN===2&&c===1&&rnd6()<.0)continue;
      g=n.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,'#fff0b8');g.addColorStop(1,'#f0a848');n.fillStyle=g;n.fillRect(wx,wy,ww,wh);
      n.fillStyle='#b8302c';n.beginPath();n.moveTo(wx,wy);n.quadraticCurveTo(wx+ww*.3,wy+wh*.3,wx+ww*.12,wy+wh);n.lineTo(wx,wy+wh);n.closePath();n.fill();n.beginPath();n.moveTo(wx+ww,wy);n.quadraticCurveTo(wx+ww*.7,wy+wh*.3,wx+ww*.88,wy+wh);n.lineTo(wx+ww,wy+wh);n.closePath();n.fill();
      spots.push({t:'win',x:wx,y:wy,w:ww,h:wh});
      n.strokeStyle='#f6f1e4';n.lineWidth=5;n.strokeRect(wx,wy,ww,wh);n.lineWidth=3;n.beginPath();n.moveTo(wx+ww/2,wy);n.lineTo(wx+ww/2,wy+wh);n.moveTo(wx,wy+wh/2);n.lineTo(wx+ww,wy+wh/2);n.stroke();n.beginPath();n.rect(wx-3,wy-3,ww+6,wh+6);line(n,1.8);
      n.beginPath();n.roundRect(wx-8,wy+wh+2,ww+16,9,4);n.fillStyle='#f6f9ff';n.fill();line(n,1.6);
      const glow=n.createRadialGradient(wx+ww/2,wy+wh/2,0,wx+ww/2,wy+wh/2,ww*1.3);glow.addColorStop(0,'rgba(255,210,120,.18)');glow.addColorStop(1,'rgba(255,210,120,0)');n.fillStyle=glow;n.fillRect(wx-ww,wy-wh,ww*3,wh*3)}
    // door with wreath and snowy step
    const dw=58,dh=96,dx0=bx+bw*(colsN===3?.5:.72)-dw/2;n.beginPath();n.roundRect(dx0,GY-dh,dw,dh,[22,22,0,0]);n.fillStyle=['#2f6b45','#9b2a2a','#2a3f6a','#6a3a1e'][houses.indexOf(H)%4];n.fill();line(n);
    n.beginPath();n.arc(dx0+dw/2,GY-dh*.62,15,0,6.283);n.strokeStyle='#2f6b45';n.lineWidth=8;n.stroke();n.fillStyle='#d33a30';n.beginPath();n.arc(dx0+dw/2,GY-dh*.62+15,5,0,6.283);n.fill();n.fillStyle='#e9bf4a';n.beginPath();n.arc(dx0+dw-12,GY-dh*.42,3.5,0,6.283);n.fill();
    n.beginPath();n.roundRect(dx0-10,GY-6,dw+20,14,4);n.fillStyle='#f6f9ff';n.fill();line(n,1.6);
    // snowbank along the wall
    n.beginPath();n.moveTo(bx-10,GY+6);for(let xx=bx-10;xx<=bx+bw+10;xx+=26)n.quadraticCurveTo(xx+13,GY-22-rnd6()*10,xx+26,GY+4);n.lineTo(bx+bw+10,GY+12);n.lineTo(bx-10,GY+12);n.closePath();n.fillStyle='#f4f8ff';n.fill();
    // trees between some houses
    if(H.treeAfter){const tx=bx+bw+rr6(130,150)-40,ty=GY+10,th=360;n.fillStyle='#5a3420';n.fillRect(tx-10,ty-40,20,40);for(let k=0;k<4;k++){const yy=ty-40-k*72,ww2=150-k*28;n.beginPath();n.moveTo(tx-ww2/2,yy);n.quadraticCurveTo(tx,yy+18,tx+ww2/2,yy);n.lineTo(tx,yy-110);n.closePath();g=n.createLinearGradient(tx-ww2/2,0,tx+ww2/2,0);g.addColorStop(0,'#2f7a46');g.addColorStop(1,'#14432a');n.fillStyle=g;n.fill();line(n,2);n.beginPath();n.moveTo(tx-ww2/2+6,yy-2);n.quadraticCurveTo(tx,yy+12,tx+ww2/2-6,yy-2);n.strokeStyle='rgba(255,255,255,.85)';n.lineWidth=5;n.stroke()}
      for(let k=0;k<26;k++){const yy=ty-50-rnd6()*280,half=(1-(ty-50-yy)/320)*60;n.fillStyle=cols[k%5];n.beginPath();n.arc(tx+(rnd6()*2-1)*half,yy,5,0,6.283);n.fill()}
      n.fillStyle='#ffd84a';star5(n,tx,ty-40-3*72-110,16);n.fill();line(n,1.6);spots.push({t:'side',x:tx+52,y:ty-70,dir:1,s:60,lift:30},{t:'side',x:tx-52,y:ty-70,dir:-1,s:60,lift:30})}}
  // lamp posts and a snowman in front
  for(let lx=330;lx<WW;lx+=720){n.fillStyle='#22262e';n.fillRect(lx-5,GY-170,10,190);n.beginPath();n.rect(lx-16,GY-200,32,34);n.fillStyle='#ffe7a0';n.fill();line(n,2.2);n.beginPath();n.moveTo(lx-22,GY-200);n.lineTo(lx,GY-222);n.lineTo(lx+22,GY-200);n.closePath();n.fillStyle='#22262e';n.fill();g=n.createRadialGradient(lx,GY-183,0,lx,GY-183,170);g.addColorStop(0,'rgba(255,220,140,.35)');g.addColorStop(1,'rgba(255,220,140,0)');n.fillStyle=g;n.fillRect(lx-170,GY-353,340,340)}
  {const sx=1640,sy=GY+70;[[0,0,46],[0,-62,34],[0,-108,24]].forEach(([a,b,r])=>{n.beginPath();n.arc(sx+a,sy+b,r,0,6.283);g=n.createRadialGradient(sx+a-r*.3,sy+b-r*.3,0,sx+a,sy+b,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d6ea');n.fillStyle=g;n.fill();line(n,2)});
    n.fillStyle='#22262e';n.fillRect(sx-22,sy-150,44,28);n.fillRect(sx-30,sy-126,60,7);n.fillStyle='#e8762a';n.beginPath();n.moveTo(sx,sy-108);n.lineTo(sx+26,sy-104);n.lineTo(sx,sy-100);n.fill();n.fillStyle='#c8312f';n.fillRect(sx-30,sy-90,60,10);
    spots.push({t:'side',x:sx+44,y:sy+40,dir:1,s:62,lift:40},{t:'side',x:sx-44,y:sy+40,dir:-1,s:62,lift:40})}
  W6.cache={far,near,spots,farW,endX:Math.min(WW,Math.max(...houses.map(H=>H.x+H.w+(H.treeAfter?260:0)))+90)};return W6.cache}
NEW[6]={title:'Catch Santa on Camera',type:'Snap',icon:'gift',startLabel:'Start filming',againLabel:'Film again',
 how:'Santa is sneaking along Snowberry Lane tonight! Drag to look around and tap to snap his photo. Wait until he is all the way out and hold the camera still for a sharp shot. Catch his sleigh flying over for a big bonus! Careful: elves, reindeer and a nosy cat pop up too. On a TV remote, the arrows move the camera and OK snaps. You have 16 photos and one minute.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx(),Wd=world6(),SP=Wd.spots;
  const {WW,WH,FP,PAR}=W6,TIME=60,FILM=16;
  let T=-.4,state='play',cam={x:Wd.endX*.5,y:WH*.55},vel={x:0,y:0},speed=0,film=FILM,flash=0,photos=[],pts=0,sharp=0,soft=0,oops=0,sleighs=0,next=1.4,events=[],msg=null,shake=0,albumT=0,held={},drag=null,lastSpot=-1,sleigh=null,nextSleigh=16+R()*6;
  const flakes=Array.from({length:110},()=>({x:R(),y:R(),z:.3+R()*.9,p:R()*6}));
  const smokes=SP.filter(s=>s.t==='chim').map(s=>({s,ph:R()*6}));
  function view(){const w=C.w,h=C.h;let vw=Math.min(980,WW),vh=vw*h/w;if(vh>WH*.92){vh=WH*.92;vw=vh*w/h}return{vw,vh,sc:w/vw}}
  function clampCam(){const v=view();cam.x=clamp(cam.x,v.vw/2,Wd.endX-v.vw/2);cam.y=clamp(cam.y,v.vh/2,WH-v.vh/2)}
  const toScreen=(x,y)=>{const v=view();return[(x-cam.x)*v.sc+C.w/2,(y-cam.y)*v.sc+C.h/2]};
  function upTime(){return Math.max(1.05,2.4-T*.022)}
  function spawn(isSanta){const v=view();let cands=SP.map((s,i)=>i).filter(i=>i!==lastSpot&&!events.some(e=>e.i===i));
    if(isSanta&&R()<.78){const off=cands.filter(i=>{const s=SP[i],sx=s.x!==undefined?s.x:s.x0;return Math.abs(sx-cam.x)>v.vw*.45||Math.abs(s.y-cam.y)>v.vh*.45});if(off.length)cands=off}
    const i=pick(cands);lastSpot=i;let kind=isSanta?'santa':pick(['elf','deer','cat']);if(SP[i].t==='win'&&kind==='deer')kind='cat';if(SP[i].t==='run'&&kind==='cat')kind='elf';
    events.push({i,kind,t:0,up:upTime()*(SP[i].t==='run'?1.25:1),snapped:false});if(isSanta){if(!(window.SFXB&&SFXB.play('21B')))jingle()}else{if(!(window.SFXB&&SFXB.play('21C')))T2(660,0,.08,.03,'triangle')}}
  function jingle(){[1568,1760,1976,1760].forEach((f,k)=>T2(f,k*.07,.12,.035,'triangle'))}
  function prog(e){const r=.35,s=.3;if(e.t<r)return e.t/r;if(e.t<r+e.up)return 1;return Math.max(0,1-(e.t-r-e.up)/s)}
  function runX(e){const s=SP[e.i],k=clamp((e.t-.2)/(e.up+.3),0,1);return lerp(s.x0,s.x1,(e.i%2)?1-k:k)}
  function headPos(e){const s=SP[e.i],k=prog(e);if(s.t==='chim')return[s.x,s.y-s.w*.55*k];if(s.t==='win')return[s.x+s.w/2,s.y+s.h*(1.05-.62*k)];if(s.t==='run')return[runX(e),s.y-s.s*.5*k];return[s.x+s.dir*s.s*.3*k,s.y-s.lift-s.s*.75]}
  function drawChar(e,now){const s=SP[e.i],k=prog(e);if(k<=0)return;const fr=(Math.sin(now*9+e.i)>0)?1:0;const spr=sprite6(e.kind,fr);let bw,ax,ay,rot=0;
    ctx.save();ctx.beginPath();
    if(s.t==='chim'){bw=s.w*1.05;ctx.rect(s.x-s.w*4,s.y-s.w*6,s.w*8,s.w*6+.5);ax=s.x;ay=s.y+bw*(.3+1.15*(1-k))}
    else if(s.t==='win'){bw=s.w*.95;ctx.rect(s.x,s.y,s.w,s.h);ax=s.x+s.w/2;ay=s.y+s.h+bw*.55*(1-k)+bw*.25}
    else if(s.t==='run'){bw=s.s;ctx.rect(s.x0-200,s.y-400,s.x1-s.x0+400,400+3);ax=runX(e);ay=s.y+bw*(.32+1.15*(1-k))+Math.abs(Math.sin(now*12))*3;rot=Math.sin(now*12)*.06}
    else{bw=s.s;if(s.dir>0)ctx.rect(s.x,s.y-s.s*4,s.s*3,s.s*4);else ctx.rect(s.x-s.s*3,s.y-s.s*4,s.s*3,s.s*4);ax=s.x-s.dir*bw*.15;ay=s.y-s.lift;rot=s.dir*(.1+.55*k)}
    ctx.clip();const sc=bw/100/SPR6.F;ctx.translate(ax,ay);ctx.rotate(rot);ctx.scale(sc,sc);if(s.t==='win')ctx.globalAlpha=.92;ctx.drawImage(spr,-SPR6.OX,-SPR6.OY);ctx.restore();
    if(s.t==='win'){ctx.save();ctx.strokeStyle='#f6f1e4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x+s.w/2,s.y);ctx.lineTo(s.x+s.w/2,s.y+s.h);ctx.moveTo(s.x,s.y+s.h*.5);ctx.lineTo(s.x+s.w,s.y+s.h*.5);ctx.stroke();ctx.restore()}}
  // Santa's sleigh crossing the sky (far layer, so it moves with the parallax)
  function sleighPos(){if(!sleigh)return null;const k=sleigh.t/sleigh.dur;const fx_=lerp(sleigh.x0,sleigh.x1,k),fy=sleigh.y+Math.sin(k*Math.PI*2)*30;const nx=fx_-(cam.x*PAR+FP)+cam.x;return[nx,fy]}
  function drawSleigh(now){const p=sleighPos();if(!p)return;const [x,y]=p,d=sleigh.x1>sleigh.x0?1:-1;ctx.save();ctx.translate(x,y);ctx.scale(d,1);
    ctx.strokeStyle='rgba(255,240,180,.5)';ctx.lineWidth=2;ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(-40,8);ctx.lineTo(-260,20+Math.sin(now*3)*6);ctx.stroke();ctx.setLineDash([]);
    for(let r=0;r<4;r++){const rx=70+r*46,ry=-6+Math.sin(now*10+r)*4;ctx.fillStyle='#7a4a28';ctx.beginPath();ctx.ellipse(rx,ry,17,8,0,0,6.283);ctx.fill();ctx.strokeStyle='#7a4a28';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(rx-10,ry+5);ctx.lineTo(rx-14+Math.sin(now*14+r)*6,ry+17);ctx.moveTo(rx+9,ry+5);ctx.lineTo(rx+13-Math.sin(now*14+r)*6,ry+17);ctx.stroke();ctx.beginPath();ctx.arc(rx+18,ry-7,6,0,6.283);ctx.fill();ctx.strokeStyle='#d9b98a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rx+16,ry-12);ctx.lineTo(rx+12,ry-22);ctx.moveTo(rx+20,ry-12);ctx.lineTo(rx+24,ry-22);ctx.stroke()}
    ctx.strokeStyle='#e9bf4a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(30,-4);ctx.lineTo(205,-6);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-40,-14);ctx.quadraticCurveTo(-42,12,-20,14);ctx.lineTo(36,14);ctx.quadraticCurveTo(44,0,40,-8);ctx.lineTo(10,-8);ctx.lineTo(4,-22);ctx.closePath();ctx.fillStyle='#c8312f';ctx.fill();ink6(ctx,2);ctx.strokeStyle='#e9bf4a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-34,20);ctx.lineTo(42,20);ctx.quadraticCurveTo(52,20,50,10);ctx.stroke();
    ctx.fillStyle='#d8473e';ctx.beginPath();ctx.arc(-8,-24,10,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-6,-20,7,0,Math.PI);ctx.fill();ctx.fillStyle='#d8473e';ctx.beginPath();ctx.moveTo(-15,-30);ctx.lineTo(-2,-46);ctx.lineTo(0,-30);ctx.fill();ctx.fillStyle='#8a5a34';ctx.beginPath();ctx.ellipse(-28,-20,12,10,0,0,6.283);ctx.fill();ctx.restore()}
  function snap(){if(state!=='play'||T<1.2)return;if(film<=0){say('Out of film!','#ffd0d0');return}
    film--;flash=1;shake=.25;if(!(window.SFXB&&SFXB.play('21A'))){noise(.07,.25,'highpass',2500);T2(1400,0,.04,.03,'square');T2(700,.05,.05,.025,'square');}
    const v=view();let best=null,bd=1e9,label,col,good=0,focus=null;
    const sp=sleighPos();if(sp&&!sleigh.snapped){const dx=(sp[0]-cam.x)/(v.vw/2),dy=(sp[1]-cam.y)/(v.vh/2);if(Math.abs(dx)<.85&&Math.abs(dy)<.85){sleigh.snapped=true;focus=sp;if(speed>650){soft++;pts+=2;label='Blurry sleigh!';col='#ffe9a8';good=1}else{sleighs++;pts+=5;label='The sleigh! +5';col='#a8ffc0';good=3;sfx.win?sfx.win():sfx.good()}}}
    if(!focus){for(const e of events){if(e.snapped||prog(e)<.12)continue;const [hx,hy]=headPos(e);const dx=(hx-cam.x)/(v.vw/2),dy=(hy-cam.y)/(v.vh/2);if(Math.abs(dx)>.92||Math.abs(dy)>.92)continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=e}}
      if(best&&best.kind==='santa'&&bd>.75){label='Missed him! Aim at Santa';col='#dfe8ff';best=null;bd=1e9;sfx.pop()}
      else if(!best){label='Just snow!';col='#dfe8ff'}
      else if(best.kind!=='santa'){best.snapped=true;oops++;pts=Math.max(0,pts-1);label={elf:'That’s an elf!',deer:'A reindeer!',cat:'Only the cat!'}[best.kind];col='#ffd0d0';if(!(window.SFXB&&SFXB.play('21E')))sfx.bad();focus=headPos(best)}
      else{best.snapped=true;focus=headPos(best);best.t=Math.max(best.t,.35+best.up-.05);const k=prog(best),blur=speed>450||k<.75;
        if(blur){soft++;pts+=1;label=k<.75?'Too soon, half a Santa!':'Blurry! Hold still';col='#ffe9a8';good=1}else if(bd<.3){sharp++;pts+=3;label='Perfect shot!';col='#a8ffc0';good=3}else{sharp++;pts+=2;label='Got him!';col='#c8ffd0';good=2}
        if(!(window.SFXB&&SFXB.play('21D'))){if(good>1)sfx.good();else sfx.pop()}}}
    // keep a crop of the frame around the subject as a real photo
    const pc=document.createElement('canvas');pc.width=360;pc.height=270;const px=pc.getContext('2d');const dpr=C.c.width/C.w;let [fx0,fy0]=focus?toScreen(focus[0],focus[1]+30):[C.w/2,C.h/2];const cw=Math.min(C.w,C.h)*.62,ch=cw*.75;fx0=clamp(fx0,cw/2,C.w-cw/2);fy0=clamp(fy0,ch/2,C.h-ch/2);
    if(good===1)px.filter='blur(3px)';try{px.drawImage(C.c,(fx0-cw/2)*dpr,(fy0-ch/2)*dpr,cw*dpr,ch*dpr,0,0,360,270)}catch(e){}
    photos.push({c:pc,label,good,kind:focus?(label.includes('sleigh')?'santa':best?best.kind:'santa'):'none'});say(label,col)}
  function say(t,col){msg={t,col,a:1.6}}
  api.on(C.c,'pointerdown',e=>{const [x,y]=C.pos(e);drag={x,y,moved:0};try{C.c.setPointerCapture(e.pointerId)}catch(_){}});
  api.on(C.c,'pointermove',e=>{if(!drag)return;const [x,y]=C.pos(e);const v=view();cam.x-=(x-drag.x)/v.sc;cam.y-=(y-drag.y)/v.sc;drag.moved+=Math.hypot(x-drag.x,y-drag.y);drag.x=x;drag.y=y;clampCam()});
  api.on(C.c,'pointerup',()=>{if(drag&&drag.moved<12)snap();drag=null});
  api.on(C.c,'pointercancel',()=>{drag=null});
  api.key((e,down)=>{if(e.key.startsWith('Arrow')){held[e.key]=down;return true}if(e.key==='Enter'||e.key===' '){if(down&&!e.repeat)snap();return true}});
  function frame(w,h,u,now){const L=u*4,m=u*3;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=Math.max(2,u*.45);
    for(const [x,y,sx,sy] of [[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]]){ctx.beginPath();ctx.moveTo(x,y+sy*L);ctx.lineTo(x,y);ctx.lineTo(x+sx*L,y);ctx.stroke()}
    const fw=Math.min(w,h)*.22;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=Math.max(1.5,u*.25);ctx.strokeRect(w/2-fw/2,h/2-fw/2,fw,fw);
    const fs=Math.max(13,u*2.6);ctx.font=`700 ${fs}px Fredoka, system-ui, sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';
    if(Math.sin(now*5)>-.3){ctx.fillStyle='#ff3b3b';ctx.beginPath();ctx.arc(m+u*3,m+u*3.4,fs*.32,0,6.283);ctx.fill()}ctx.fillStyle='#fff';ctx.fillText('REC',m+u*3+fs*.6,m+u*3.4);
    ctx.textAlign='right';const left=Math.max(0,Math.ceil(TIME-T));ctx.fillText(left>=60?'1:00':'0:'+String(left).padStart(2,'0'),w-m-u*3,m+u*3.4);
    ctx.fillText(`${film} photos left`,w-m-u*3,h-m-u*3.4);ctx.textAlign='left';ctx.fillText(`★ ${pts}`,m+u*3,h-m-u*3.4)}
  function arrows(w,h,u,now){const list=events.filter(e=>!e.snapped&&prog(e)>.05).map(e=>headPos(e));const sp=sleighPos();if(sp&&!sleigh.snapped)list.push(sp);
    for(const [hx,hy] of list){const [sx,sy]=toScreen(hx,hy);if(sx>u*4&&sx<w-u*4&&sy>u*4&&sy<h-u*4)continue;
      const cx=w/2,cy=h/2,a=Math.atan2(sy-cy,sx-cx);const r=Math.min((w/2-u*7)/Math.abs(Math.cos(a)||1e-6),(h/2-u*7)/Math.abs(Math.sin(a)||1e-6));const ex=cx+Math.cos(a)*r,ey=cy+Math.sin(a)*r;
      const S=u*2.6*(1+Math.sin(now*10)*.12);ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle='rgba(255,226,122,.95)';ctx.strokeStyle='rgba(60,36,20,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(S,0);ctx.lineTo(-S*.7,-S*.75);ctx.lineTo(-S*.35,0);ctx.lineTo(-S*.7,S*.75);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
  function album(w,h,u,dt){albumT+=dt;const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4a2c1a');g.addColorStop(1,'#2a170c');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    text(ctx,'Our Santa photo album',w/2,u*7,Math.max(18,u*4.6),'#fff3c4','#2a170c');
    const keep=photos.filter(p=>p.kind==='santa').concat(photos.filter(p=>p.kind!=='santa'&&p.kind!=='none')).slice(0,12);
    if(!keep.length){text(ctx,'No Santa photos this time… he’s sneaky!',w/2,h*.45,Math.max(16,u*3.4),'#fff3c4','#2a170c');return}
    const n=keep.length,cols=w>h?Math.min(4,n):Math.min(2,n),rows=Math.ceil(n/cols);const cw=Math.min((w-u*8)/cols,(h-u*28)/rows*1.25),ph=cw*.82;
    keep.forEach((p,i)=>{const r=Math.floor(i/cols),c=i%cols,cnt=Math.min(cols,n-r*cols);const x=w/2+(c-(cnt-1)/2)*cw,y=u*13+r*ph*1.08+ph/2;const a=clamp((albumT-i*.18)/.4,0,1);if(a<=0)return;
      ctx.save();ctx.translate(x,y+(1-a)*u*6);ctx.rotate(((i*37)%7-3)*.02);ctx.globalAlpha=a;ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=u*1.4;ctx.fillStyle='#fbf6ea';ctx.fillRect(-cw*.47,-ph*.47,cw*.94,ph*.94);ctx.shadowColor='transparent';
      const sih=ph*.7,siw=sih*4/3;ctx.drawImage(p.c,-siw/2,-ph*.47+cw*.03,siw,sih);ctx.fillStyle='#3b2414';ctx.font=`600 ${Math.max(11,cw*.07)}px Fredoka, system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.label,0,ph*.47-cw*.08);ctx.restore()})}
  api.loop((dt,now)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;
   if(state==='album'){album(w,h,u,dt);return}
   T+=dt;const v0={x:cam.x,y:cam.y};const ax=(held.ArrowRight?1:0)-(held.ArrowLeft?1:0),ay=(held.ArrowDown?1:0)-(held.ArrowUp?1:0);const V=view();
   vel.x=lerp(vel.x,ax*V.vw*.8,Math.min(1,dt*6));vel.y=lerp(vel.y,ay*V.vw*.8,Math.min(1,dt*6));cam.x+=vel.x*dt;cam.y+=vel.y*dt;clampCam();
   speed=lerp(speed,Math.hypot(cam.x-v0.x,cam.y-v0.y)/Math.max(dt,1e-3),Math.min(1,dt*10));
   if(state==='play'&&T>0){next-=dt;if(next<=0){const santaDue=R()<.62||events.every(e=>e.kind!=='santa')&&R()<.8;spawn(santaDue);if(T>14&&R()<.4)spawn(!santaDue);next=lerp(2.4,1.3,clamp(T/TIME,0,1))+R()*.6}
     nextSleigh-=dt;if(nextSleigh<=0&&!sleigh){const d=R()<.5?1:-1,cx=cam.x*PAR+FP;sleigh={x0:cx-d*900,x1:cx+d*1400,y:140+R()*160,t:0,dur:5.5,snapped:false};nextSleigh=18+R()*8;if(!(window.SFXB&&SFXB.play('21F'))){[523,659,784,1047].forEach((f,k)=>T2(f,k*.1,.25,.03,'triangle'))}}}
   if(sleigh){sleigh.t+=dt;if(sleigh.t>sleigh.dur)sleigh=null}
   for(const e of events)e.t+=dt;events=events.filter(e=>e.t<.35+e.up+.32);
   if(state==='play'&&(T>=TIME||film<=0)){state='done';api.later(()=>{state='album';albumT=0;const b=api.btn('See our score','green',()=>{api.end({stars:pts>=22?3:pts>=11?2:pts>0?1:0,title:pts>=22?'Santa spotters!':pts>=11?'Say cheese, Santa!':'Sneaky Santa!',text:`You took <b>${sharp}</b> sharp Santa photo${sharp===1?'':'s'}${sleighs?` and caught the sleigh${sleighs>1?` ${sleighs} times`:''}`:''}${soft?`, plus ${soft} blurry one${soft===1?'':'s'}`:''}${oops?`, and ${oops} of the wrong visitor`:''}. That’s <b>${pts}</b> point${pts===1?'':'s'}!`})});const row=el('div','tk-row');row.append(b);api.stage.append(row);setTimeout(()=>b.focus({preventScroll:true}),60)},1400)}
   const sh=shake>0?(shake-=dt,u*.5*shake*4):0,jx=(R()-.5)*sh,jy=(R()-.5)*sh;
   // far layer (parallax)
   ctx.save();ctx.translate(w/2+jx,h/2+jy);ctx.scale(V.sc,V.sc);ctx.translate(-(cam.x*PAR+FP),-cam.y);ctx.drawImage(Wd.far,0,0);ctx.restore();
   // near layer + characters
   ctx.save();ctx.translate(w/2+jx,h/2+jy);ctx.scale(V.sc,V.sc);ctx.translate(-cam.x,-cam.y);
   drawSleigh(now);
   ctx.drawImage(Wd.near,0,0);
   for(const sm of smokes){const s=sm.s;if(Math.abs(s.x-cam.x)>V.vw)continue;for(let k=0;k<5;k++){const t=((now*.35+k/5+sm.ph)%1);const px=s.x+Math.sin(t*5+sm.ph)*14+t*30,py=s.y-10-t*150,pr=10+t*26;const sg=ctx.createRadialGradient(px,py,0,px,py,pr);sg.addColorStop(0,`rgba(225,232,248,${.3*(1-t)})`);sg.addColorStop(1,'rgba(225,232,248,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(px,py,pr,0,6.283);ctx.fill()}}
   for(const e of events)drawChar(e,now);
   ctx.restore();
   // snow at two depths
   for(const f of flakes){f.y+=dt*.05*f.z;if(f.y>1.02){f.y=-.02;f.x=R()}const x=((f.x+Math.sin(now*.8+f.p)*.01-(cam.x/WW)*.3*f.z)%1+1)%1*w;ctx.fillStyle=`rgba(255,255,255,${.4+f.z*.5})`;ctx.beginPath();ctx.arc(x,f.y*h,f.z*u*.35,0,6.283);ctx.fill()}
   const vg=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.6);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,10,.5)');ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
   arrows(w,h,u,now);frame(w,h,u,now);
   if(T<3.5&&state==='play'){ctx.globalAlpha=clamp(3.5-T,0,1);const t='Drag to look around · Tap to snap';ctx.font=`600 ${Math.max(13,u*2.6)}px Fredoka, system-ui, sans-serif`;const tw=ctx.measureText(t).width;ctx.fillStyle='rgba(20,16,30,.6)';rr(ctx,w/2-tw/2-u*2,h*.78-u*2.6,tw+u*4,u*5.2,u*2.6);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(t,w/2,h*.78);ctx.globalAlpha=1}
   if(msg){msg.a-=dt;if(msg.a<=0)msg=null;else{ctx.globalAlpha=clamp(msg.a,0,1);text(ctx,msg.t,w/2,h*.2,Math.max(18,u*4.6),msg.col,'#2a170c');ctx.globalAlpha=1}}
   if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash*.85})`;ctx.fillRect(0,0,w,h);flash=Math.max(0,flash-dt*4)}
   if(state==='done'){ctx.fillStyle='rgba(10,10,30,.45)';ctx.fillRect(0,0,w,h);text(ctx,film<=0?'Out of film!':'That’s a wrap!',w/2,h/2,Math.max(24,u*7),'#fff3c4','#2a170c')}
   readyGo(ctx,w,h,T+.4);api.score(`Santa photos ${sharp+soft}`)});
 }};

/* =====================================================================
   Door 5: Hot Cocoa Service. A rhythm game in the dining car.
   ===================================================================== */
function passenger(ctx,s,kind,arm,mood,t){ctx.save();ctx.lineCap='round';const skin=kind==='bear'?'#f4f1ea':'#f3d2b0';
  const body={girl:'#c62f3a',grandpa:'#2f6b45',elf:'#4a9a63',bear:'#f4f1ea'}[kind];ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-.42*s,0);ctx.quadraticCurveTo(-.44*s,-.55*s,0,-.6*s);ctx.quadraticCurveTo(.44*s,-.55*s,.42*s,0);ctx.closePath();ctx.fill();
  if(kind==='bear'){ctx.fillStyle='#c62f3a';ctx.fillRect(-.3*s,-.62*s,.6*s,.12*s)}
  if(arm>0){ctx.strokeStyle=body==='#f4f1ea'?'#e6e2da':body;ctx.lineWidth=s*.14;ctx.beginPath();ctx.moveTo(.3*s,-.45*s);ctx.lineTo(.5*s,(-.6-arm*.45)*s);ctx.stroke();ctx.fillStyle=skin;ctx.beginPath();ctx.arc(.52*s,(-.66-arm*.45)*s,.08*s,0,6.283);ctx.fill()}
  ctx.translate(0,-.85*s);
  if(kind==='bear'){ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.arc(-.2*s,-.2*s,.1*s,0,6.283);ctx.arc(.2*s,-.2*s,.1*s,0,6.283);ctx.fill()}
  ctx.fillStyle=skin;ctx.beginPath();ctx.arc(0,0,.27*s,0,6.283);ctx.fill();
  if(kind==='girl'){ctx.fillStyle='#7a4a1e';ctx.beginPath();ctx.arc(0,-.06*s,.28*s,Math.PI,0);ctx.fill();ctx.beginPath();ctx.arc(-.3*s,.02*s,.1*s,0,6.283);ctx.arc(.3*s,.02*s,.1*s,0,6.283);ctx.fill()}
  if(kind==='grandpa'){ctx.fillStyle='#e6e6e6';ctx.beginPath();ctx.arc(-.24*s,-.02*s,.08*s,0,6.283);ctx.arc(.24*s,-.02*s,.08*s,0,6.283);ctx.fill();ctx.strokeStyle='#3b2414';ctx.lineWidth=s*.025;ctx.beginPath();ctx.arc(-.1*s,-.03*s,.07*s,0,6.283);ctx.moveTo(.17*s,-.03*s);ctx.arc(.1*s,-.03*s,.07*s,0,6.283);ctx.stroke();ctx.fillStyle='#e6e6e6';ctx.beginPath();ctx.ellipse(0,.1*s,.12*s,.04*s,0,0,6.283);ctx.fill()}
  if(kind==='elf'){ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.moveTo(-.28*s,-.08*s);ctx.quadraticCurveTo(0,-.5*s,.35*s,-.55*s);ctx.lineTo(.28*s,-.08*s);ctx.closePath();ctx.fill();ctx.fillStyle='#f5d36a';ctx.beginPath();ctx.arc(.36*s,-.56*s,.06*s,0,6.283);ctx.fill();ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(-.25*s,0);ctx.lineTo(-.42*s,-.12*s);ctx.lineTo(-.24*s,.06*s);ctx.moveTo(.25*s,0);ctx.lineTo(.42*s,-.12*s);ctx.lineTo(.24*s,.06*s);ctx.fill()}
  ctx.fillStyle='#2a1a10';const ey=kind==='grandpa'?-.03:-.04;if(mood==='happy'){ctx.strokeStyle='#2a1a10';ctx.lineWidth=s*.03;ctx.beginPath();ctx.arc(-.1*s,(ey+.02)*s,.04*s,Math.PI,0);ctx.moveTo(.14*s,(ey+.02)*s);ctx.arc(.1*s,(ey+.02)*s,.04*s,Math.PI,0);ctx.stroke()}
  else{ctx.beginPath();ctx.arc(-.1*s,ey*s,.03*s,0,6.283);ctx.arc(.1*s,ey*s,.03*s,0,6.283);ctx.fill()}
  if(kind==='bear'){ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.ellipse(0,.07*s,.05*s,.035*s,0,0,6.283);ctx.fill()}
  ctx.strokeStyle='#8a3a2a';ctx.lineWidth=s*.03;ctx.beginPath();if(mood==='shock'){ctx.arc(0,.13*s,.05*s,0,6.283)}else if(mood==='sad'){ctx.arc(0,.18*s,.07*s,Math.PI+.4,-.4)}else ctx.arc(0,.08*s,.08*s,.3,Math.PI-.3);ctx.stroke();
  ctx.fillStyle='rgba(255,140,140,.35)';ctx.beginPath();ctx.arc(-.17*s,.06*s,.04*s,0,6.283);ctx.arc(.17*s,.06*s,.04*s,0,6.283);ctx.fill();ctx.restore()}
function mug(ctx,x,y,s,cream,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle='#fff8ec';rr(ctx,-s*.3,-s*.5,s*.6,s*.5,s*.08);ctx.fill();ctx.strokeStyle='#fff8ec';ctx.lineWidth=s*.08;ctx.beginPath();ctx.arc(s*.32,-s*.27,s*.12,-1.3,1.3);ctx.stroke();
  ctx.fillStyle='#c62f3a';ctx.fillRect(-s*.3,-s*.32,s*.6,s*.07);ctx.fillStyle='#6a3a1a';ctx.beginPath();ctx.ellipse(0,-s*.5,s*.28,s*.06,0,0,6.283);ctx.fill();
  if(cream){ctx.fillStyle='#fffdf6';ctx.beginPath();ctx.arc(-s*.12,-s*.56,s*.13,0,6.283);ctx.arc(s*.12,-s*.56,s*.13,0,6.283);ctx.arc(0,-s*.7,s*.14,0,6.283);ctx.arc(0,-s*.82,s*.07,0,6.283);ctx.fill();
    ctx.fillStyle='#f9e7f0';[[-.15,-.62],[.17,-.6],[.02,-.75]].forEach(([a,b])=>{ctx.fillRect(s*a-s*.04,s*b-s*.04,s*.08,s*.08)})}ctx.restore()}
NEW[5]={title:'Hot Cocoa Service',type:'Rhythm',icon:'cocoa',startLabel:'Start serving',againLabel:'Serve again',
 how:'Everyone in the dining car wants hot cocoa! When a passenger raises a hand, a ring shrinks around their table. Tap them just as the ring lands to slide a mug over. Perfect timing gets whipped cream and marshmallows. Too late and it lands in their lap! On a keyboard or remote, the four arrow keys serve the four seats.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();const KINDS=['girl','grandpa','elf','bear'];const KEYMAP={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3};
  const ROUNDS=[{bpm:88,beats:24,dens:.45,dbl:0},{bpm:100,beats:24,dens:.6,dbl:.15},{bpm:112,beats:28,dens:.7,dbl:.25}];
  const orders=[],flying=[],marks=[];let t0=2.4,T=0,perfect=0,good=0,miss=0,score=0,combo=0,best=0,banners=[],lastBeat=-1,beatTimes=[],done=false,moods=[0,0,0,0].map(()=>({m:'idle',t:0}));
  // build the chart
  {let t=t0;ROUNDS.forEach((r,ri)=>{const sp=60/r.bpm;banners.push({t:t-sp*1.5,s:ri?`Round ${ri+1}! Faster!`:'Round 1'});let last=-1;for(let b=0;b<r.beats;b++){beatTimes.push({t,ri,b});if(b>=2&&b<r.beats-1&&R()<r.dens){let s;do{s=(R()*4)|0}while(s===last);last=s;orders.push({t,seat:s,state:'wait'});
      if(R()<r.dbl){let s2;do{s2=(R()*4)|0}while(s2===s);orders.push({t,seat:s2,state:'wait'})}}t+=sp}t+=sp*2})}
  const endT=orders[orders.length-1].t+1.6,total=orders.length;
  const LEAD=1.3;
  function geo(){const w=C.w,h=C.h;const tw=Math.min(w*.22,h*.36),gap=(w-tw*4)/5;return{w,h,tw,gap,ty:h*.6,seatX:i=>gap+tw/2+i*(tw+gap)}}
  function hit(seat){if(done||T<t0-LEAD)return;let best=null,bd=1e9;for(const o of orders){if(o.seat!==seat||o.state!=='wait')continue;const d=T-o.t;if(Math.abs(d)<bd){bd=Math.abs(d);best=o}}
    if(!best||bd>.32)return;const d=T-best.t,ad=Math.abs(d);let q=ad<=.085?'perfect':ad<=.18?'good':'oops';best.state=q;const G=geo();const sx=G.seatX(seat);
    flying.push({seat,t:0,q,flip:combo>=4&&q==='perfect'});
    if(q==='perfect'){perfect++;combo++;score+=100+combo*10;fx.add(sx,G.ty-G.tw*.9,'Perfect!','#ffe27a');T2(1046,0,.15,.05,'triangle');T2(1568,.05,.2,.04,'triangle')}
    else if(q==='good'){good++;combo++;score+=50;fx.add(sx,G.ty-G.tw*.9,'Good!','#bfe8ff');sfx.pop()}
    else{miss++;combo=0;fx.add(sx,G.ty-G.tw*.9,d<0?'Too early!':'Oops! In the lap!','#ffb0c0');sfx.bad()}best=null;best=Math.max(best||0,combo)}
  api.on(C.c,'pointerdown',e=>{const [x]=C.pos(e),G=geo();let s=Math.floor((x-G.gap/2)/(G.tw+G.gap));hit(clamp(s,0,3))});
  api.key((e,down)=>{if(e.key in KEYMAP){if(down&&!e.repeat)hit(KEYMAP[e.key]);return true}});
  const melody=[523,659,784,659,587,698,880,698,523,659,784,1046,988,784,659,587];
  api.loop((dt,now)=>{const G=geo(),{w,h,tw}=G,u=Math.min(w,h)/100;T+=dt;
   // music on each beat
   for(let i=0;i<beatTimes.length;i++){const b=beatTimes[i];if(i>lastBeat&&T>=b.t){lastBeat=i;const bass=[131,175,196,165][(b.b>>2)%4];if(b.b%2===0)T2(bass,0,.35,.07,'triangle');T2(b.b%2?2600:1800,0,.03,.015,'square');T2(melody[b.b%16]*(b.ri===2?1.0:1),0,.22,.035,'triangle')}}
   // misses
   for(const o of orders)if(o.state==='wait'&&T-o.t>.32){o.state='miss';miss++;combo=0;moods[o.seat]={m:'sad',t:1};fx.add(G.seatX(o.seat),G.ty-tw*.9,'Missed!','#ffb0c0')}
   // the swaying dining car
   ctx.save();const sway=Math.sin(now*1.3)*.006;ctx.translate(w/2,h/2);ctx.rotate(sway);ctx.translate(-w/2,-h/2);
   const wall=ctx.createLinearGradient(0,0,0,h);wall.addColorStop(0,'#6a2e1c');wall.addColorStop(1,'#3a170c');ctx.fillStyle=wall;ctx.fillRect(-20,-20,w+40,h+40);
   const wy=h*.06,wh=h*.3;for(let i=0;i<4;i++){const wx=G.seatX(i)-tw*.45,ww=tw*.9;ctx.save();rr(ctx,wx,wy,ww,wh,ww*.12);ctx.clip();const sg=ctx.createLinearGradient(0,wy,0,wy+wh);sg.addColorStop(0,'#0e1a40');sg.addColorStop(1,'#2a3a6a');ctx.fillStyle=sg;ctx.fillRect(wx,wy,ww,wh);
     ctx.fillStyle='#e8eef8';ctx.fillRect(wx,wy+wh*.78,ww,wh*.22);for(let k=0;k<6;k++){const tx=wx+((k*ww*.45-now*ww*.9)%(ww*2.7)+ww*2.7)%(ww*2.7)-ww*.3,th2=wh*(.35+((k*7)%3)*.08);ctx.fillStyle='#14303a';ctx.beginPath();ctx.moveTo(tx,wy+wh*.8-th2);ctx.lineTo(tx+th2*.35,wy+wh*.82);ctx.lineTo(tx-th2*.35,wy+wh*.82);ctx.closePath();ctx.fill()}
     ctx.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<12;k++){ctx.beginPath();ctx.arc(wx+((k*53-now*ww*.7)%ww+ww)%ww,wy+((k*37+now*30)%wh),1.5,0,6.283);ctx.fill()}ctx.restore();
     ctx.strokeStyle='#c99a3e';ctx.lineWidth=Math.max(3,u*.6);rr(ctx,wx,wy,ww,wh,ww*.12);ctx.stroke();
     const lx=G.seatX(i)+(i<3?tw*.5+G.gap*.5:0);if(i<3){const lg=ctx.createRadialGradient(lx,wy+wh*.3,0,lx,wy+wh*.3,u*8);lg.addColorStop(0,'rgba(255,214,140,.6)');lg.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=lg;ctx.fillRect(lx-u*8,wy+wh*.3-u*8,u*16,u*16);ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.arc(lx,wy+wh*.3,u*1.1,0,6.283);ctx.fill()}}
   // passengers, tables and timing rings
   for(let i=0;i<4;i++){const x=G.seatX(i),ty=G.ty;const md=moods[i];md.t=Math.max(0,md.t-dt);if(md.t<=0)md.m='idle';
     const pend=orders.filter(o=>o.seat===i&&o.state==='wait'&&o.t-T<LEAD);const raise=pend.length?clamp(1-(pend[0].t-T)/LEAD+.3,0,1):0;
     ctx.fillStyle='#8a2a24';rr(ctx,x-tw*.42,ty-tw*1.25,tw*.84,tw*.9,tw*.12);ctx.fill();
     ctx.save();ctx.translate(x,ty);passenger(ctx,tw*.8,KINDS[i],raise,md.m,now);ctx.restore();
     ctx.fillStyle='#f4efe2';rr(ctx,x-tw*.5,ty-tw*.06,tw,tw*.32,tw*.05);ctx.fill();ctx.fillStyle='#c62f3a';ctx.fillRect(x-tw*.5,ty+tw*.14,tw,tw*.04);
     const mk=[x,ty+tw*.06];ctx.strokeStyle='rgba(122,59,18,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(mk[0],mk[1],tw*.16,tw*.05,0,0,6.283);ctx.stroke();
     pend.forEach(o=>{const k=clamp((o.t-T)/LEAD,0,1);const r=tw*(.16+k*.55);ctx.strokeStyle=k<.08?'#ffe27a':'rgba(255,240,200,.9)';ctx.lineWidth=Math.max(3,u*.7);ctx.beginPath();ctx.ellipse(mk[0],mk[1],r,r*.32,0,0,6.283);ctx.stroke();
       ctx.fillStyle='#fffaf0';rr(ctx,x+tw*.12,ty-tw*1.42,tw*.36,tw*.3,tw*.08);ctx.fill();mug(ctx,x+tw*.3,ty-tw*1.16,tw*.3,false)});
     if(api.__kb){text(ctx,['←','↓','↑','→'][i],x,ty+tw*.45,u*3,'#fff3c4','#3b2414')}}
   // flying mugs from the tray
   for(let i=flying.length-1;i>=0;i--){const f=flying[i];f.t+=dt;const x1=w/2,y1=h*.97,x2=G.seatX(f.seat),y2=G.ty+tw*.06,k=clamp(f.t/.35,0,1);
     if(f.q==='oops'){const y3=G.ty-tw*.3;const kk=clamp(f.t/.45,0,1);const x=lerp(x1,x2,kk),y=lerp(y1,y3,kk)-Math.sin(kk*Math.PI)*tw*.4;mug(ctx,x,y,tw*.28,false,kk*6);if(kk>=1&&!f.sp){f.sp=1;moods[f.seat]={m:'shock',t:1.2};noise(.3,.15,'lowpass',900)}
       if(f.sp){ctx.fillStyle='rgba(106,58,26,.8)';for(let j=0;j<6;j++){ctx.beginPath();ctx.arc(x2+Math.cos(j)*tw*.18,y3+tw*.1+Math.sin(j*2)*tw*.05,tw*.05,0,6.283);ctx.fill()}}if(f.t>1.4)flying.splice(i,1);continue}
     const x=lerp(x1,x2,k),y=lerp(y1,y2,k)-Math.sin(k*Math.PI)*tw*.35;const bounce=k>=1?Math.abs(Math.sin((f.t-.35)*12))*Math.max(0,1-(f.t-.35)*2)*tw*.08:0;
     mug(ctx,x,y-bounce,tw*.3,f.q==='perfect'&&k>=1,f.flip?k*6.283:0);if(k>=1&&!f.happy){f.happy=1;moods[f.seat]={m:'happy',t:1}}if(f.t>1.6)flying.splice(i,1)}
   // tray and server's hands at the bottom
   ctx.fillStyle='#c99a3e';ctx.beginPath();ctx.ellipse(w/2,h*.99,tw*.6,tw*.12,0,0,6.283);ctx.fill();for(let j=-1;j<=1;j++)mug(ctx,w/2+j*tw*.3,h*.98,tw*.22,false);
   ctx.restore();
   for(const b of banners)if(T>b.t&&T<b.t+1.4)title(ctx,b.s,w,h*.5,1-(T-b.t)/1.4);
   fx.draw(ctx,dt,u);if(T<1.6)title(ctx,T<1?'Ready…':'Go!',w,h*.5,T<1?1:1-(T-1)/.6);
   api.score(`Score ${score}${combo>2?` · Combo ${combo}`:''}`);
   if(!done&&T>endT){done=true;const acc=(perfect+good*.6)/total;api.later(()=>api.end({stars:acc>=.8?3:acc>=.5?2:1,title:acc>=.8?'Best waiters on the train!':'Cocoa for everyone!',text:`You served <b>${perfect}</b> perfect mugs and <b>${good}</b> good ones out of ${total} orders. Score: <b>${score}</b>.`}),300)}});
  api.on(window,'keydown',e=>{if(e.key in KEYMAP)api.__kb=true});
 }};

/* =====================================================================
   Door 2: Trap the Burglars. Hide traps in the house, then watch two clumsy burglars sneak in.
   Traps in plain sight (in the light) get spotted; traps round corners, behind doors and in the dark work.
   ===================================================================== */
const TRAPS=[{id:'marbles',label:'Marbles'},{id:'paint',label:'Paint can'},{id:'ice',label:'Icy patch'},{id:'pillow',label:'Pillow drop'},{id:'train',label:'Toy train'}];
function drawTrap(ctx,id,x,y,s,t=0){ctx.save();ctx.translate(x,y);ctx.lineCap='round';
  if(id==='marbles'){['#e0474f','#4f86cf','#f2c14e','#4a9a63','#a066c9','#fff'].forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc((i%3-1)*s*.22+(i>2?s*.1:0),-s*.08-(i>2?s*.14:0),s*.1,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc((i%3-1)*s*.22+(i>2?s*.1:0)-s*.03,-s*.11-(i>2?s*.14:0),s*.03,0,6.283);ctx.fill()})}
  else if(id==='paint'){ctx.strokeStyle='#8a6a42';ctx.lineWidth=s*.04;ctx.beginPath();ctx.moveTo(0,-s*1.6);ctx.lineTo(0,-s*.55);ctx.stroke();ctx.fillStyle='#9aa4b0';rr(ctx,-s*.22,-s*.55,s*.44,s*.45,s*.05);ctx.fill();ctx.fillStyle='#4f86cf';ctx.fillRect(-s*.22,-s*.42,s*.44,s*.16);ctx.strokeStyle='#555';ctx.lineWidth=s*.03;ctx.beginPath();ctx.arc(0,-s*.55,s*.2,Math.PI,0);ctx.stroke()}
  else if(id==='ice'){ctx.fillStyle='rgba(190,230,255,.85)';ctx.beginPath();ctx.ellipse(0,-s*.03,s*.48,s*.1,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(-s*.15,-s*.05,s*.12,s*.03,0,0,6.283);ctx.fill()}
  else if(id==='pillow'){ctx.strokeStyle='#8a6a42';ctx.lineWidth=s*.03;ctx.beginPath();ctx.moveTo(0,-s*1.6);ctx.lineTo(0,-s*1.1);ctx.stroke();ctx.fillStyle='#fdfbf4';rr(ctx,-s*.35,-s*1.12,s*.7,s*.35,s*.15);ctx.fill();ctx.fillStyle='#e6a0b0';ctx.fillRect(-s*.35,-s*.98,s*.7,s*.05)}
  else if(id==='train'){ctx.fillStyle='#c62f3a';rr(ctx,-s*.35,-s*.32,s*.45,s*.2,s*.04);ctx.fill();rr(ctx,0,-s*.45,s*.25,s*.33,s*.04);ctx.fill();ctx.fillStyle='#2a2a30';ctx.fillRect(-s*.28,-s*.48,s*.08,s*.16);[-.25,-.05,.15].forEach(wx=>{ctx.beginPath();ctx.arc(wx*s,-s*.1,s*.08,0,6.283);ctx.fill()})}
  ctx.restore()}
function burglar(ctx,s,b,t){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const tall=b.tall,hh=tall?1.25:1,ww=tall?.8:1.15;const walk=b.walking?Math.sin(t*10+b.ph):0;
  ctx.scale(b.dir,1);ctx.rotate(b.rot||0);
  ctx.strokeStyle='#2a2a33';ctx.lineWidth=s*.13;[[-.1,walk],[.1,-walk]].forEach(([x,a])=>{ctx.beginPath();ctx.moveTo(x*s*ww,-.45*s*hh);ctx.lineTo((x+a*.18)*s,-.02*s);ctx.stroke()});
  ctx.fillStyle=tall?'#6a4a2a':'#5a3a6a';ctx.beginPath();ctx.ellipse(0,-.68*s*hh,.28*s*ww,.32*s*hh,0,0,6.283);ctx.fill();
  if(b.feathers){ctx.fillStyle='#fffdf6';for(let i=0;i<14;i++){const a=i*2.4;ctx.beginPath();ctx.ellipse(Math.cos(a)*.22*s*ww,-.7*s*hh+Math.sin(a*1.3)*.25*s*hh,.07*s,.03*s,a,0,6.283);ctx.fill()}}
  ctx.strokeStyle=tall?'#6a4a2a':'#5a3a6a';ctx.lineWidth=s*.11;ctx.beginPath();ctx.moveTo(.15*s*ww,-.85*s*hh);ctx.lineTo((.38+walk*.1)*s,-.55*s*hh);ctx.stroke();
  ctx.fillStyle=tall?'#c8a030':'#3a8a5a';ctx.fillRect(-.25*s*ww,-.98*s*hh,.5*s*ww,.09*s);
  ctx.translate(0,-1.12*s*hh);ctx.fillStyle='#f0c8a0';ctx.beginPath();ctx.arc(0,0,.2*s,0,6.283);ctx.fill();ctx.beginPath();ctx.ellipse(.18*s,.03*s,.09*s,.06*s,0,0,6.283);ctx.fill();
  ctx.fillStyle=tall?'#2f6b45':'#c62f3a';ctx.beginPath();ctx.arc(0,-.04*s,.21*s,Math.PI,0);ctx.fill();ctx.fillRect(-.22*s,-.06*s,.44*s,.06*s);ctx.beginPath();ctx.arc(0,-.27*s,.05*s,0,6.283);ctx.fill();
  if(b.dizzy>0){ctx.strokeStyle='#2a1a10';ctx.lineWidth=s*.02;[-.04,.1].forEach(ex=>{ctx.beginPath();ctx.moveTo((ex-.03)*s,.0);ctx.lineTo((ex+.03)*s,.05*s);ctx.moveTo((ex+.03)*s,0);ctx.lineTo((ex-.03)*s,.05*s);ctx.stroke()})}
  else{ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(.04*s,.0,.025*s,0,6.283);ctx.arc(.12*s,0,.025*s,0,6.283);ctx.fill()}
  if(!tall){ctx.fillStyle='#4a3020';ctx.beginPath();ctx.ellipse(.08*s,.1*s,.08*s,.025*s,0,0,6.283);ctx.fill()}
  ctx.restore();
  if(b.dizzy>0){ctx.save();for(let i=0;i<3;i++){const a=t*5+i*2.1;ctx.fillStyle='#ffe27a';star5(ctx,Math.cos(a)*s*.25,-1.42*s*(tall?1.25:1)+Math.sin(a)*s*.07,s*.07);ctx.fill()}ctx.restore()}}
const OLD2={title:'Trap the Burglars (house version)',type:'Puzzle',icon:'gift',startLabel:'Set the traps',againLabel:'Try new spots',
 how:'Two clumsy burglars are coming for the presents! Choose where to hide your 4 traps around the house. Be sneaky: a trap sitting in the light gets spotted and stepped over. Traps round corners, behind doors and in the dark catch them every time. Then press GO and watch!',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();const MAXT=4;let T=0,phase='place',sel=-1,placed={},bur=[],runT=0,hits=0,spotted=0,ended=false,bubbles=[],parts=[];
  /* house in a 1000×620 world */
  const FL1=580,FL2=320;
  const SPOTS=[{x:120,y:FL1,lit:true,name:'Front step',why:'right under the porch light'},{x:215,y:FL1,lit:false,name:'Behind the front door',why:'hidden behind the door'},
    {x:450,y:FL1,lit:true,name:'Living room rug',why:'under the bright lamp'},{x:660,y:FL1,lit:false,name:'Round the kitchen corner',why:'round the corner'},
    {x:880,y:FL1,lit:true,name:'Bottom of the stairs',why:'in the kitchen light'},{x:760,y:FL2,lit:false,name:'Top of the dark stairs',why:'at the top of the dark stairs'},
    {x:500,y:FL2,lit:true,name:'Upstairs hallway',why:'under the hall lamp'},{x:300,y:FL2,lit:false,name:'Behind the bedroom door',why:'hidden behind the door'}];
  /* path the burglars walk: door → kitchen → up the stairs → left along the landing → the tree */
  const PATH=[[30,FL1],[930,FL1],[930,FL1],[700,FL2],[140,FL2]];const segL=[];let PL=0;for(let i=0;i<PATH.length-1;i++){const L=Math.hypot(PATH[i+1][0]-PATH[i][0],PATH[i+1][1]-PATH[i][1]);segL.push(L);PL+=L}
  const at=s=>{s=clamp(s,0,PL);for(let i=0;i<segL.length;i++){if(s<=segL[i]||i===segL.length-1){const k=segL[i]?s/segL[i]:0;const [ax,ay]=PATH[i],[bx,by]=PATH[i+1];return[lerp(ax,bx,k),lerp(ay,by,k),Math.sign(bx-ax)||1]}s-=segL[i]}};
  const sOf=sp=>{let best=0,bd=1e9;for(let s=0;s<=PL;s+=4){const [x,y]=at(s);const d=Math.hypot(x-sp.x,y-sp.y);if(d<bd){bd=d;best=s}}return best};SPOTS.forEach(sp=>sp.s=sOf(sp));
  const stairBottom=sOf({x:930,y:FL1})+1;
  let S=1,OX=0,OY=0;const W2S=(x,y)=>[OX+x*S,OY+y*S];
  /* ---- placement UI (real buttons, so it works with a TV remote) ---- */
  const btns=[];const bar=el('div','tp-bar');const msg=el('div','tp-msg','');bar.append(msg);api.stage.append(bar);
  const goBtn=api.btn('GO!','green',()=>startRun());goBtn.disabled=true;goBtn.style.opacity=.5;bar.append(goBtn);
  const picker=el('div','tp-pick');picker.hidden=true;api.stage.append(picker);
  function setMsg(){const n=Object.keys(placed).length;msg.textContent=phase==='place'?(n<MAXT?`Tap a spot to hide a trap (${MAXT-n} left)`:'All traps hidden! Press GO'):'';goBtn.disabled=!n;goBtn.style.opacity=n?1:.5}
  SPOTS.forEach((sp,i)=>{const b=el('button','tp-spot','+');b.type='button';b.setAttribute('aria-label',sp.name);b.onclick=()=>openPicker(i);api.stage.append(b);btns.push(b)});
  function openPicker(i){if(phase!=='place')return;sel=i;btns.forEach((b,j)=>b.classList.toggle('sel',j===i));picker.innerHTML='';
    const used=Object.keys(placed).length;const sp=SPOTS[i];
    TRAPS.forEach(tr=>{const b=el('button',placed[i]===tr.id?'on':'',tr.label);b.type='button';b.onclick=()=>{if(!placed[i]&&used>=MAXT){fx.add(OX+sp.x*S,OY+(sp.y-80)*S,'No traps left!','#ffb0c0');return}placed[i]=tr.id;sfx.good();closePicker()};picker.append(b)});
    if(placed[i]){const b=el('button','','Remove');b.type='button';b.onclick=()=>{delete placed[i];closePicker()};picker.append(b)}
    const c=el('button','','Cancel');c.type='button';c.onclick=closePicker;picker.append(c);picker.hidden=false;setTimeout(()=>picker.firstChild.focus({preventScroll:true}),30)}
  function closePicker(){picker.hidden=true;btns.forEach((b,j)=>{b.classList.remove('sel');b.classList.toggle('set',!!placed[j]);b.textContent=placed[j]?'✓':'+'});const f=btns[sel];sel=-1;setMsg();f&&f.focus({preventScroll:true})}
  setMsg();setTimeout(()=>btns[0].focus({preventScroll:true}),80);
  function startRun(){if(phase!=='place')return;phase='run';runT=0;picker.hidden=true;btns.forEach(b=>b.hidden=true);goBtn.hidden=true;msg.textContent='Here they come…';
    bur=[{s:0,tall:true,dir:1,ph:0,walking:true,dizzy:0,rot:0,busy:0,y:0,vy:0,lift:0},{s:-70,tall:false,dir:1,ph:1.5,walking:true,dizzy:0,rot:0,busy:0,y:0,vy:0,lift:0}];
    SPOTS.forEach((sp,i)=>{if(placed[i])sp.trap={id:placed[i],used:false,anim:0};else sp.trap=null});T2(392,0,.2,.05,'triangle');T2(330,.2,.2,.05,'triangle');T2(262,.4,.4,.05,'triangle')}
  const say=(b,t,dur=1.4)=>{bubbles.push({b,t,life:dur})};
  function trigger(sp,lead,follow){const tr=sp.trap;tr.used=true;tr.anim=0;
    if(sp.lit){spotted++;lead.busy=1.1;lead.hop=1;follow.busy=1.1;follow.hop=1;say(lead,pick(['Ha! Nice try!','I see that!','Not falling for that!']));say(follow,'!',.8);T2(660,0,.1,.04,'triangle');return}
    hits++;const t=tr.id;noise(.35,.25,'lowpass',500);T2(180,0,.3,.06,'triangle');
    const fall=(b,d)=>{b.busy=2.4+d;b.fallT=-d;b.dizzy=3+d};fall(lead,0);fall(follow,.35);
    if(t==='marbles'){for(let i=0;i<14;i++)parts.push({x:sp.x,y:sp.y-5,vx:rnd(-160,160),vy:rnd(-160,-40),c:pick(['#e0474f','#4f86cf','#f2c14e','#4a9a63']),t:0,r:5});say(lead,'Whoa-oa-oa!')}
    if(t==='paint'){say(lead,'BONK!');lead.tumble=1;follow.tumble=1}
    if(t==='ice'){say(lead,'Wheeee!');lead.spin=1}
    if(t==='pillow'){lead.feathers=true;follow.feathers=true;for(let i=0;i<30;i++)parts.push({x:sp.x,y:sp.y-120,vx:rnd(-90,90),vy:rnd(-60,30),c:'#fffdf6',t:0,r:6,f:1});say(lead,'Achoo! Feathers!')}
    if(t==='train'){say(lead,'Choo choooo!');lead.ride=150}
    setTimeout(()=>say(follow,pick(['Oof!','Ow, my nose!','Watch it!'])),400)}
  /* ---- painting the house ---- */
  function drawHouse(t){ctx.save();ctx.translate(OX,OY);ctx.scale(S,S);
    const sky=ctx.createLinearGradient(0,-40,0,620);sky.addColorStop(0,'#0e1a40');sky.addColorStop(1,'#2a3a6a');ctx.fillStyle=sky;ctx.fillRect(-500,-200,2000,1000);
    ctx.fillStyle='#e8eef8';ctx.fillRect(-500,FL1,2000,300);
    // roof
    ctx.fillStyle='#3a2230';ctx.beginPath();ctx.moveTo(40,90);ctx.lineTo(500,-30);ctx.lineTo(960,90);ctx.closePath();ctx.fill();ctx.fillStyle='#f4f8ff';ctx.beginPath();ctx.moveTo(30,92);ctx.lineTo(500,-34);ctx.lineTo(970,92);ctx.lineTo(950,100);ctx.lineTo(500,-14);ctx.lineTo(50,100);ctx.closePath();ctx.fill();
    // walls (cutaway): two floors of rooms
    const room=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(0,0,0,.06)';for(let i=x;i<x+w;i+=26)ctx.fillRect(i,y,2,h)};
    room(60,FL2+20,880,FL1-FL2-20,'#c9a27a');room(60,90,880,FL2-90,'#b0886a');
    room(60,FL2+20,250,FL1-FL2-20,'#a8b08a');room(620,FL2+20,320,FL1-FL2-20,'#d8c08a');room(60,90,330,FL2-90,'#9a8ab0');
    ctx.fillStyle='#5a3214';ctx.fillRect(40,FL1,920,14);ctx.fillRect(40,FL2,920,20);ctx.fillRect(40,90,16,FL1-76);ctx.fillRect(944,90,16,FL1-76);
    // inner walls with doorways
    ctx.fillStyle='#6a4024';ctx.fillRect(300,FL2+20,14,150);ctx.fillRect(614,FL2+20,14,140);ctx.fillRect(386,90,14,130);
    // front door (open, swung inward: this hides the spot behind it)
    ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.moveTo(56,FL1);ctx.lineTo(56,FL1-150);ctx.lineTo(250,FL1-160);ctx.lineTo(250,FL1);ctx.closePath();ctx.globalAlpha=.0;ctx.fill();ctx.globalAlpha=1;
    // stairs
    ctx.fillStyle='#7a4a2a';for(let i=0;i<12;i++){const k=i/12;ctx.fillRect(lerp(930,700,k)-30,lerp(FL1,FL2,k)-1,60,(FL1-FL2)/12+2)}ctx.strokeStyle='#5a3214';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(950,FL1-60);ctx.lineTo(720,FL2-60);ctx.stroke();
    // furniture and decor
    ctx.fillStyle='#8a2a24';rr(ctx,380,FL1-70,160,60,16);ctx.fill();ctx.fillStyle='#a8323a';rr(ctx,370,FL1-110,180,50,18);ctx.fill();
    ctx.fillStyle='#5a3214';ctx.fillRect(700,FL1-90,120,10);ctx.fillRect(710,FL1-80,8,80);ctx.fillRect(802,FL1-80,8,80);ctx.fillStyle='#fdfbf4';ctx.fillRect(650,FL1-200,90,60);
    ctx.fillStyle='#4a3020';ctx.fillRect(180,FL2-90,170,70);ctx.fillStyle='#e8d6b0';ctx.fillRect(185,FL2-100,160,20);
    // the Christmas tree and presents (the burglars' goal)
    ctx.fillStyle='#1f5a34';ctx.beginPath();ctx.moveTo(110,FL2-170);ctx.lineTo(170,FL2-20);ctx.lineTo(50,FL2-20);ctx.closePath();ctx.fill();ctx.fillStyle='#f5c94a';star5(ctx,110,FL2-172,12);ctx.fill();
    for(let i=0;i<8;i++){ctx.fillStyle=['#ffd76a','#ff7a7a','#8fd0ff'][i%3];ctx.beginPath();ctx.arc(80+((i*29)%60),FL2-140+i*15,4,0,6.283);ctx.fill()}
    GKIT.present(ctx,150,FL2-12,34,24,GKIT.WRAPS[0][0],GKIT.WRAPS[0][1]);GKIT.present(ctx,190,FL2-14,30,28,GKIT.WRAPS[2][0],GKIT.WRAPS[2][1]);
    // lamps: their pools of light show which spots are in plain sight
    const lamps=[[120,FL1-170,'porch'],[450,FL1-210],[880,FL1-200],[500,FL2-200]];
    lamps.forEach(([x,y])=>{ctx.fillStyle='#3b2414';ctx.fillRect(x-2,y-30,4,30);ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.moveTo(x-18,y+10);ctx.lineTo(x+18,y+10);ctx.lineTo(x+10,y-6);ctx.lineTo(x-10,y-6);ctx.closePath();ctx.fill()});
    ctx.restore();
    // darkness with light pools on top
    ctx.save();ctx.translate(OX,OY);ctx.scale(S,S);ctx.fillStyle='rgba(8,12,34,.45)';ctx.fillRect(56,90,888,FL1-90);ctx.fillRect(-500,FL1-210,556,210);
    ctx.globalCompositeOperation='lighter';lamps.forEach(([x,y])=>{const g=ctx.createRadialGradient(x,y+60,0,x,y+60,170);g.addColorStop(0,'rgba(255,214,140,.45)');g.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-14,y+8);ctx.lineTo(x+14,y+8);ctx.lineTo(x+130,y+210);ctx.lineTo(x-130,y+210);ctx.closePath();ctx.fill()});
    ctx.restore();
    // front door drawn open over the spot behind it; bedroom door too
    ctx.save();ctx.translate(OX,OY);ctx.scale(S,S);ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.moveTo(60,FL1);ctx.lineTo(60,FL1-150);ctx.lineTo(245,FL1-135);ctx.lineTo(245,FL1-8);ctx.closePath();ctx.globalAlpha=phase==='place'?.55:.92;ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(230,FL1-70,5,0,6.283);ctx.fill();
    ctx.fillStyle='#7a4a2a';ctx.beginPath();ctx.moveTo(386,FL2);ctx.lineTo(386,FL2-130);ctx.lineTo(250,FL2-120);ctx.lineTo(250,FL2-6);ctx.closePath();ctx.globalAlpha=phase==='place'?.55:.92;ctx.fill();ctx.globalAlpha=1;
    // the corner wall by the kitchen
    ctx.fillStyle='#6a4024';ctx.globalAlpha=phase==='place'?.6:.95;ctx.fillRect(614,FL1-150,40,150);ctx.globalAlpha=1;ctx.restore()}
  function drawTraps(t){SPOTS.forEach((sp,i)=>{const id=phase==='place'?placed[i]:(sp.trap&&sp.trap.id);if(!id)return;if(phase!=='place'&&sp.trap.used&&!sp.lit&&id!=='paint'&&id!=='pillow'&&id!=='ice')return;const [X,Y]=W2S(sp.x,sp.y);drawTrap(ctx,id,X,Y,60*S,t)})}
  api.loop((dt,now)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;S=Math.min(w/1000,h/640);OX=(w-1000*S)/2;OY=(h-620*S)/2+S*20;
   drawHouse(now);
   if(phase==='place')SPOTS.forEach((sp,i)=>{const b=btns[i];const [X,Y]=W2S(sp.x,sp.y-34);b.style.left=X+'px';b.style.top=Y+'px'});
   drawTraps(now);
   if(phase==='run'||phase==='done'){runT+=dt;const lead=bur[0],fol=bur[1];
     for(const b of bur){b.dizzy=Math.max(0,b.dizzy-dt);if(b.busy>0){b.busy-=dt;b.walking=false;if(b.fallT!=null){b.fallT+=dt;const k=b.fallT;if(k>0){b.rot=k<.4?-k*4:k<b.busy+k-.6?-1.5:-1.5*Math.max(0,1-(k-(b.busy+k-.6))/.5)}}
         if(b.spin){b.dir=Math.sin(now*20)>0?1:-1}if(b.ride){const d=Math.min(b.ride,dt*400);b.s+=d;b.ride-=d}if(b.tumble&&b.s>stairBottom){b.s=Math.max(stairBottom-10,b.s-dt*500)}
         if(b.hop){b.lift=Math.sin(Math.min(1,(1.1-b.busy)/1.1)*Math.PI)*40}
         if(b.busy<=0){b.rot=0;b.fallT=null;b.spin=0;b.tumble=0;b.hop=0;b.lift=0;b.dir=1}}
       else if(phase==='run'){b.walking=true;b.s+=dt*(b.dizzy>0?70:120)}}
     if(fol.s>lead.s-60&&fol.busy<=0)fol.s=lead.s-60;
     SPOTS.forEach(sp=>{if(sp.trap&&!sp.trap.used&&lead.busy<=0&&lead.s>=sp.s-(sp.lit?60:0)&&lead.s<sp.s+30)trigger(sp,lead,fol)});
     if(lead.s>=PL-10&&phase==='run'){phase='done';const caught=hits>=3;lead.busy=99;fol.busy=99;lead.walking=fol.walking=false;
       say(lead,caught?'I give up! This house is bonkers!':'Mmm, a cookie! We got away!',3);msg.textContent=caught?'They ran off empty-handed!':'They nibbled a cookie and sneaked off!';if(caught)sfx.win();
       api.later(()=>api.end({stars:hits>=4?3:hits>=2?2:hits>=1?1:0,title:hits>=3?'Burglars bamboozled!':hits?'Nearly got them!':'They spotted everything!',
         text:`Your traps got the burglars <b>${hits}</b> time${hits===1?'':'s'}${spotted?`, and they spotted <b>${spotted}</b> trap${spotted===1?'':'s'} sitting in the light`:''}. ${hits<4?'Try hiding traps round corners, behind doors and in the dark!':'Nothing gets past this house!'}`}),3200)}
     for(const b of bur){if(b.s<0)continue;const [x,y]=at(b.s);const [X,Y]=W2S(x,y-(b.lift||0));ctx.save();ctx.translate(X,Y);burglar(ctx,70*S,b,now);ctx.restore()}}
   // effects
   for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.f?40:500)*dt;if(p.t>2.5){parts.splice(i,1);continue}const [X,Y]=W2S(p.x,p.y);ctx.fillStyle=p.c;ctx.beginPath();p.f?ctx.ellipse(X,Y,p.r*S*1.5,p.r*S*.5,p.t*3,0,6.283):ctx.arc(X,Y,p.r*S,0,6.283);ctx.fill()}
   for(let i=bubbles.length-1;i>=0;i--){const bb=bubbles[i];bb.life-=dt;if(bb.life<=0){bubbles.splice(i,1);continue}const [x,y]=at(Math.max(0,bb.b.s));const [X,Y]=W2S(x,y-190*(bb.b.tall?1.1:1));const fs=Math.max(12,Math.min(22,u*2.6));
     ctx.font=`600 ${fs}px Fredoka, sans-serif`;const tw=ctx.measureText(bb.t).width;ctx.fillStyle='#fffaf0';rr(ctx,X-tw/2-fs*.5,Y-fs*1.4,tw+fs,fs*1.6,fs*.5);ctx.fill();ctx.fillStyle='#3b2414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bb.t,X,Y-fs*.6)}
   fx.draw(ctx,dt,u);
   api.score(phase==='place'?`Traps ${Object.keys(placed).length} of ${MAXT}`:`Got them ${hits}×`)});
 }};

/* =====================================================================
   Door 2: Trap the Burglars (v2). Three nights in the real painted town square.
   Two burglars sneak in from the edges of town to rob the toy shop. Hide 3 traps on their paths:
   traps under the lamps get spotted and stepped around, traps in the shadows catch them.
   While they sneak, tap a burglar to throw a snowball. They remember where they slipped.
   ===================================================================== */
const B2={
 lamps:[[1227,950],[1555,970],[1395,1145],[1602,1260],[1122,1536],[1780,872]],
 spots:[{x:1475,y:1072,lit:1},{x:1497,y:1178,lit:1},{x:1388,y:1325,lit:0},{x:1302,y:1428,lit:0},{x:1080,y:950,lit:0},
        {x:1300,y:985,lit:1},{x:1780,y:1285,lit:0},{x:1630,y:925,lit:1},{x:1728,y:884,lit:1},{x:1980,y:1320,lit:0}],
 routes:{
  bottom:[[1205,1560],[1262,1478],[1340,1380],[1440,1262],[1497,1178],[1478,1110],[1475,1040],[1490,995],[1630,925],[1728,884],[1778,868]],
  left:[[760,915],[1080,950],[1300,985],[1440,1000],[1490,995],[1630,925],[1728,884],[1778,868]],
  right:[[2190,1325],[1980,1320],[1780,1285],[1650,1240],[1497,1178],[1478,1110],[1475,1040],[1490,995],[1630,925],[1728,884],[1778,868]]},
 region:{x:780,y:640,w:1370,h:896}
};
function polyLen(p){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L}
function polyAt(p,s){for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],l=Math.hypot(dx,dy);if(s<=l||i===p.length-1){const k=clamp(s/l,0,1);return{x:p[i-1][0]+dx*k,y:p[i-1][1]+dy*k,nx:-dy/l,ny:dx/l,dx:dx/l}}s-=l}}
function polyProject(p,x,y){let best={d:1e9,s:0},acc=0;for(let i=1;i<p.length;i++){const ax=p[i-1][0],ay=p[i-1][1],dx=p[i][0]-ax,dy=p[i][1]-ay,l=Math.hypot(dx,dy);const k=clamp(((x-ax)*dx+(y-ay)*dy)/(l*l),0,1);const d=Math.hypot(ax+dx*k-x,ay+dy*k-y);if(d<best.d)best={d,s:acc+k*l};acc+=l}return best}
/* burglars, inked like the painting: feet at 0, about 100 units tall */
function drawBurglar2(ctx,b,t){const lou=b.kind==='lou',walk=b.moving?Math.sin(b.ph):0,bob=b.moving?Math.abs(Math.cos(b.ph))*2:0;
  ctx.save();ctx.scale(b.face,1);ctx.translate(0,-bob);if(b.fall)ctx.rotate(-b.fall);
  const H=lou?112:92,coat=lou?['#58543f','#33301f']:['#3d4766','#232a40'];
  // sack over the shoulder (behind)
  if(b.sack){ctx.save();ctx.translate(-14,-H*.62);ctx.rotate(-.3+walk*.06);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-30,-6,-38,30,-14,38);ctx.bezierCurveTo(6,44,22,24,8,2);ctx.closePath();shadeFill(ctx,'#c9a46a','#8a6a3a',-30,0,10,40);ink6(ctx,2);ctx.beginPath();ctx.moveTo(-6,10);ctx.lineTo(4,22);ctx.strokeStyle='rgba(43,26,18,.5)';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}
  // legs
  for(const [x,a] of [[-7,walk],[7,-walk]]){ctx.beginPath();ctx.moveTo(x,-H*.36);ctx.lineTo(x+a*13,-3);ctx.strokeStyle=INK6;ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle='#26262e';ctx.lineWidth=7;ctx.stroke();ctx.beginPath();ctx.ellipse(x+a*13+4,-2,8,4,0,0,6.283);ctx.fillStyle='#1d1612';ctx.fill()}
  // body
  ctx.beginPath();if(lou){ctx.moveTo(-15,-H*.32);ctx.bezierCurveTo(-18,-H*.6,-14,-H*.78,0,-H*.8);ctx.bezierCurveTo(14,-H*.78,18,-H*.6,15,-H*.32);ctx.closePath()}else{ctx.ellipse(0,-H*.5,25,H*.25,0,0,6.283)}
  shadeFill(ctx,coat[0],coat[1],-20,-H*.8,20,-H*.3);ink6(ctx);
  // stripy jumper for Bert, scarf for Lou
  if(!lou){ctx.save();ctx.beginPath();ctx.ellipse(0,-H*.5,25,H*.25,0,0,6.283);ctx.clip();ctx.fillStyle='rgba(240,236,226,.85)';for(let y=-H*.7;y<-H*.25;y+=9)ctx.fillRect(-30,y,60,4);ctx.restore();ctx.beginPath();ctx.ellipse(0,-H*.5,25,H*.25,0,0,6.283);ink6(ctx)}
  else{ctx.beginPath();ctx.moveTo(-12,-H*.79);ctx.quadraticCurveTo(0,-H*.74,12,-H*.79);ctx.lineTo(10,-H*.72);ctx.lineTo(16,-H*.55);ctx.lineTo(9,-H*.55);ctx.lineTo(4,-H*.7);ctx.quadraticCurveTo(-4,-H*.7,-12,-H*.72);ctx.closePath();ctx.fillStyle='#3f8a4e';ctx.fill();ink6(ctx,1.6)}
  // arm (holds a torch when spotting)
  ctx.save();ctx.translate(10,-H*.68);ctx.rotate(b.torch?-1.25:.3-walk*.5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,H*.26);ctx.strokeStyle=INK6;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=coat[0];ctx.lineWidth=6;ctx.stroke();
  ctx.beginPath();ctx.arc(0,H*.28,4.5,0,6.283);ctx.fillStyle='#2a2420';ctx.fill();
  if(b.torch){ctx.fillStyle='#55595f';ctx.fillRect(-3,H*.28,6,12);ctx.beginPath();ctx.moveTo(-6,H*.28+12);ctx.lineTo(-40,H*.28+150);ctx.lineTo(40,H*.28+150);ctx.lineTo(6,H*.28+12);ctx.closePath();const g=ctx.createLinearGradient(0,H*.28,0,H*.28+150);g.addColorStop(0,'rgba(255,245,190,.55)');g.addColorStop(1,'rgba(255,245,190,0)');ctx.fillStyle=g;ctx.fill()}
  ctx.restore();
  // head
  const hy=lou?-H*.9:-H*.86,hr=lou?12:14;ctx.beginPath();ctx.arc(0,hy,hr,0,6.283);shadeFill(ctx,'#f3cfae','#d9a27c',-hr,hy-hr,hr,hy+hr);ink6(ctx);
  ctx.beginPath();ctx.ellipse(hr*.75,hy+2,lou?9:5,lou?4:4.5,lou?.15:0,0,6.283);ctx.fillStyle='#ecb28e';ctx.fill();ink6(ctx,1.5);
  // eye mask
  ctx.beginPath();ctx.roundRect(-hr*.2,hy-hr*.42,hr*1.15,hr*.42,3);ctx.fillStyle='#1d1a1e';ctx.fill();
  const look=b.dizzy?0:1;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(hr*.25,hy-hr*.21,2.2,0,6.283);ctx.arc(hr*.72,hy-hr*.21,2.2,0,6.283);ctx.fill();
  if(b.dizzy){ctx.strokeStyle='#fff';ctx.lineWidth=1.2;for(const ex of [hr*.25,hr*.72]){ctx.beginPath();ctx.moveTo(ex-2,hy-hr*.3);ctx.lineTo(ex+2,hy-hr*.12);ctx.moveTo(ex+2,hy-hr*.3);ctx.lineTo(ex-2,hy-hr*.12);ctx.stroke()}}
  else{ctx.fillStyle=INK6;ctx.beginPath();ctx.arc(hr*.3*look,hy-hr*.21,1.1,0,6.283);ctx.arc(hr*.77*look,hy-hr*.21,1.1,0,6.283);ctx.fill()}
  if(!lou){ctx.fillStyle='rgba(60,40,30,.55)';for(let i=0;i<14;i++){ctx.fillRect(-hr*.3+((i*7)%11)*1.6,hy+hr*.25+((i*5)%4)*1.6,1.3,1.3)}}
  ctx.beginPath();ctx.arc(hr*.35,hy+hr*.45,3.5,b.oops?3.6:.3,b.oops?5.8:2.8);ctx.strokeStyle=INK6;ctx.lineWidth=1.6;ctx.stroke();
  // hats: Bert's striped bobble beanie, Lou's flat cap
  if(!lou){ctx.save();ctx.beginPath();ctx.arc(0,hy-2,hr+1,Math.PI,0);ctx.closePath();ctx.clip();ctx.fillStyle='#c8312f';ctx.fillRect(-20,hy-20,40,20);ctx.fillStyle='#f3eee4';for(let y=hy-15;y<hy;y+=6)ctx.fillRect(-20,y,40,3);ctx.restore();ctx.beginPath();ctx.arc(0,hy-2,hr+1,Math.PI,0);ctx.closePath();ink6(ctx,1.8);ctx.beginPath();ctx.arc(-2,hy-hr-4,5,0,6.283);ctx.fillStyle='#f3eee4';ctx.fill();ink6(ctx,1.5)}
  else{ctx.beginPath();ctx.moveTo(-hr-1,hy-3);ctx.quadraticCurveTo(-hr,hy-hr-5,2,hy-hr-4);ctx.quadraticCurveTo(hr+2,hy-hr-2,hr+1,hy-5);ctx.lineTo(hr+11,hy-3);ctx.quadraticCurveTo(hr+4,hy-1,-hr-1,hy-3);ctx.closePath();shadeFill(ctx,'#7a6448','#4a3a28',-hr,hy-hr,hr,hy);ink6(ctx,1.8)}
  ctx.restore();
  if(b.dizzy){for(let i=0;i<3;i++){const a=t*6+i*2.1;ctx.fillStyle='#ffe27a';star5(ctx,Math.cos(a)*18,-(b.fall?40:H+8)+Math.sin(a)*5,4.5);ctx.fill();ctx.strokeStyle=INK6;ctx.lineWidth=1;ctx.stroke()}}}
function drawTrap2(ctx,type,x,y,t,a=1){ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;
  if(type==='ice'){ctx.beginPath();ctx.ellipse(0,0,30,11,0,0,6.283);shadeFill(ctx,'rgba(214,240,255,.95)','rgba(130,180,225,.95)',-30,-10,30,10);ink6(ctx,1.6);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-14,-3);ctx.lineTo(-4,-6);ctx.moveTo(4,2);ctx.lineTo(14,-1);ctx.stroke()}
  else if(type==='baubles'){[['#d8473e',-14,2],['#e9bf4a',-2,-4],['#4f86cf',10,3],['#4f9c5b',2,6],['#c95fa8',18,-3],['#d8473e',-22,-4]].forEach(([c,bx,by])=>{ctx.beginPath();ctx.arc(bx,by-5,6,0,6.283);shadeFill(ctx,'#fff',c,bx-6,by-11,bx+3,by);ink6(ctx,1.3)})}
  else{ctx.beginPath();ctx.moveTo(-26,2);ctx.bezierCurveTo(-30,-10,-10,-12,0,-8);ctx.bezierCurveTo(14,-14,32,-8,26,2);ctx.bezierCurveTo(18,10,-18,10,-26,2);shadeFill(ctx,'#ffb3cf','#e0629a',-26,-12,26,8);ink6(ctx,1.6);ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-8,-5,6,2,0,0,6.283);ctx.fill()}
  ctx.restore()}
const TR2={
 jack:{name:'Boxing box',say:'Ow! A boxing glove?!',reach:.55},
 train:{name:'Toy train',say:'Choo choo… WHOA!',reach:.1},
 tinsel:{name:'Tinsel net',say:'I’m all wrapped up!',reach:.06},
 pudding:{name:'Pudding flinger',say:'Pudding in my eyes!',reach:.75},
 ice:{name:'Ice patch',say:'Whoooa!',reach:.08},
 taffy:{name:'Sticky taffy',say:'I’m stuck!',reach:.08}};
function spring2(ctx,x0,y0,x1,y1,n){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;ctx.beginPath();ctx.moveTo(x0,y0);for(let i=1;i<n;i++){const k=i/n,q=(i%2?1:-1)*5;ctx.lineTo(x0+dx*k+nx*q,y0+dy*k+ny*q)}ctx.lineTo(x1,y1);ctx.lineJoin='round';ctx.strokeStyle=INK6;ctx.lineWidth=4.5;ctx.stroke();ctx.strokeStyle='#d6dae0';ctx.lineWidth=2.4;ctx.stroke()}
function glove2(ctx,x,y,ang){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.beginPath();ctx.roundRect(-15,-6,9,12,2);ctx.fillStyle='#f4efe4';ctx.fill();ink6(ctx,1.4);ctx.beginPath();ctx.ellipse(2,0,12,10,0,0,6.283);shadeFill(ctx,'#ff7262','#b8231c',-8,-10,10,10);ink6(ctx,1.7);ctx.beginPath();ctx.ellipse(-1,-9,5.5,4,-.4,0,6.283);shadeFill(ctx,'#ff7262','#b8231c',-6,-13,4,-4);ink6(ctx,1.4);ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(5,-3,4,2,-.3,0,6.283);ctx.fill();ctx.restore()}
function pudding2(ctx,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.arc(0,0,9,Math.PI,0);ctx.lineTo(9,2);ctx.quadraticCurveTo(0,6,-9,2);ctx.closePath();shadeFill(ctx,'#7a4524','#3e1f0e',-9,-9,9,4);ink6(ctx,1.4);ctx.beginPath();ctx.moveTo(-7.5,-4);ctx.quadraticCurveTo(-5,0,-3,-3);ctx.quadraticCurveTo(-1,1,2,-3);ctx.quadraticCurveTo(4,0,7.5,-4);ctx.quadraticCurveTo(0,-12,-7.5,-4);ctx.fillStyle='#fffaf0';ctx.fill();ctx.fillStyle='#2f7a46';ctx.beginPath();ctx.ellipse(-2.5,-9,3.2,1.5,-.5,0,6.283);ctx.ellipse(2.5,-9,3.2,1.5,.5,0,6.283);ctx.fill();ctx.fillStyle='#d8312f';ctx.beginPath();ctx.arc(0,-9.6,1.9,0,6.283);ctx.fill();ctx.restore()}
function tinselBall2(ctx,x,y,t){ctx.save();ctx.translate(x,y);for(let i=0;i<16;i++){const a=i/16*6.283+t*.6,l=i%2?13:10;ctx.strokeStyle=i%2?'#ffd84a':'#e0a224';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*l,Math.sin(a)*l);ctx.stroke()}ctx.fillStyle='#fff3a8';ctx.beginPath();ctx.arc(0,0,4,0,6.283);ctx.fill();for(let i=0;i<3;i++){const a=t*3+i*2.1;ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(Math.cos(a)*10,Math.sin(a)*10,1.6,0,6.283);ctx.fill()}ctx.restore()}
function engine2(ctx,face,car){ctx.save();ctx.scale(face,1);ctx.lineJoin='round';
  if(car){ctx.beginPath();ctx.roundRect(-8,-12,16,9,2);shadeFill(ctx,'#6aa0e6','#2f5f9f',0,-12,0,-3);ink6(ctx,1.3);ctx.beginPath();ctx.rect(-4,-18,8,6);ctx.fillStyle='#e9bf4a';ctx.fill();ink6(ctx,1.1);ctx.fillStyle='#c8312f';ctx.fillRect(-1,-18,2,6)}
  else{ctx.beginPath();ctx.roundRect(-10,-13,15,10,2);shadeFill(ctx,'#ff6a5a','#a8231c',0,-13,0,-3);ink6(ctx,1.3);ctx.beginPath();ctx.roundRect(-11,-20,8,17,2);shadeFill(ctx,'#3f8a5a','#1f5a35',0,-20,0,-3);ink6(ctx,1.3);ctx.beginPath();ctx.rect(1,-19,4,6);ctx.fillStyle='#2a2420';ctx.fill();ink6(ctx,1.1);ctx.beginPath();ctx.moveTo(5,-3);ctx.lineTo(10,-3);ctx.lineTo(5,-9);ctx.closePath();ctx.fillStyle='#e9bf4a';ctx.fill();ink6(ctx,1.1)}
  ctx.fillStyle='#2a2420';for(const wx of [-5,3]){ctx.beginPath();ctx.arc(wx,-2.5,2.8,0,6.283);ctx.fill()}ctx.restore()}
/* a trap drawn at the floor origin (a floor tile is ~62 units wide). sp = seconds since it sprang (-1 while armed); tgt = [x,y] of the burglar it hit */
function drawTrapX(ctx,id,t,sp,tgt,icon){ctx.lineJoin='round';
 if(id==='ice'||id==='taffy'){drawTrap2(ctx,id,0,0,t,1);return}
 if(id==='train'){const a=sp<0?t*1.1:t*1.1+sp*9;ctx.beginPath();ctx.ellipse(0,0,26,12,0,0,6.283);ctx.strokeStyle='#5a3420';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#c9ced6';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(0,0,23.5,10.3,0,0,6.283);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,28.5,13.7,0,0,6.283);ctx.stroke();
   const cars=[[a-.62,1],[a,0]].sort((p,q)=>Math.sin(p[0])-Math.sin(q[0]));for(const [aa,car] of cars){const x=Math.cos(aa)*26,y=Math.sin(aa)*12;ctx.save();ctx.translate(x,y);engine2(ctx,Math.sin(aa)>0?-1:1,car);ctx.restore()}
   const ex=Math.cos(a)*26,ey=Math.sin(a)*12;for(let k=0;k<3;k++){const ph=(t*1.5+k/3)%1;ctx.fillStyle=`rgba(255,255,255,${(1-ph)*.7})`;ctx.beginPath();ctx.arc(ex+(Math.sin(a)>0?-3:3),ey-20-ph*18,3+ph*4,0,6.283);ctx.fill()}return}
 if(id==='jack'){const s=12,h=20,open=sp>=0;
   ctx.beginPath();ctx.moveTo(-s,-h);ctx.lineTo(0,-h+s*.5);ctx.lineTo(0,s*.5);ctx.lineTo(-s,0);ctx.closePath();shadeFill(ctx,'#e0554a','#a8231c',-s,-h,0,0);ink6(ctx,1.5);
   ctx.beginPath();ctx.moveTo(0,-h+s*.5);ctx.lineTo(s,-h);ctx.lineTo(s,0);ctx.lineTo(0,s*.5);ctx.closePath();shadeFill(ctx,'#c23a30','#86190f',0,-h,s,0);ink6(ctx,1.5);
   ctx.strokeStyle='#f2c14e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-s/2,-h+s*.25);ctx.lineTo(-s/2,s*.25);ctx.moveTo(s/2,-h+s*.25);ctx.lineTo(s/2,s*.25);ctx.stroke();
   const ca=t*(open?0:5);ctx.save();ctx.translate(s+1,-h*.5);ctx.strokeStyle=INK6;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(ca)*6,Math.sin(ca)*6);ctx.stroke();ctx.fillStyle='#e9bf4a';ctx.beginPath();ctx.arc(Math.cos(ca)*6,Math.sin(ca)*6,2.2,0,6.283);ctx.fill();ctx.restore();
   if(!open){ctx.beginPath();ctx.moveTo(-s,-h);ctx.lineTo(0,-h-s*.5);ctx.lineTo(s,-h);ctx.lineTo(0,-h+s*.5);ctx.closePath();ctx.fillStyle='#f27a6e';ctx.fill();ink6(ctx,1.5);ctx.fillStyle='#ffe27a';ctx.font='900 11px Fredoka, system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,-h+.5);return}
   ctx.beginPath();ctx.moveTo(-s,-h);ctx.lineTo(0,-h-s*.5);ctx.lineTo(0,-h-s*.5-16);ctx.lineTo(-s,-h-16);ctx.closePath();ctx.fillStyle='#f27a6e';ctx.fill();ink6(ctx,1.5);
   ctx.beginPath();ctx.moveTo(-s,-h);ctx.lineTo(0,-h-s*.5);ctx.lineTo(s,-h);ctx.lineTo(0,-h+s*.5);ctx.closePath();ctx.fillStyle='#3a1410';ctx.fill();
   const base=[0,-h];let end;if(tgt&&sp<.8){const e=sp<.1?sp/.1:sp<.5?1:1-(sp-.5)/.3;end=[lerp(0,tgt[0]*.85,e),lerp(-h-22,tgt[1],e)]}else{const w=Math.exp(-(sp-.8)*1.5);end=[Math.sin(sp*10)*9*w,-h-34]}
   spring2(ctx,base[0],base[1],end[0],end[1],9);glove2(ctx,end[0],end[1],Math.atan2(end[1]-base[1],end[0]-base[0]));return}
 if(id==='pudding'){ctx.beginPath();ctx.roundRect(-16,-8,30,9,2);shadeFill(ctx,'#b07d50','#6a4428',0,-8,0,1);ink6(ctx,1.4);ctx.beginPath();ctx.moveTo(4,-8);ctx.lineTo(8,-15);ctx.lineTo(12,-8);ctx.closePath();ctx.fillStyle='#8a8f98';ctx.fill();ink6(ctx,1.2);
   const fired=sp>=0,th=fired?lerp(Math.PI-.18,Math.PI*.42,clamp(sp/.09,0,1)):Math.PI-.18;const px=8,py=-15,ax=px+Math.cos(th)*28,ay=py-Math.sin(th)*28;ctx.beginPath();ctx.moveTo(px-Math.cos(th)*7,py+Math.sin(th)*7);ctx.lineTo(ax,ay);ctx.strokeStyle=INK6;ctx.lineWidth=5.5;ctx.stroke();ctx.strokeStyle='#c99a62';ctx.lineWidth=3.2;ctx.stroke();ctx.beginPath();ctx.ellipse(ax,ay,7,4,-th+Math.PI/2,0,Math.PI);ctx.fillStyle='#c99a62';ctx.fill();ink6(ctx,1.3);
   if(!fired)pudding2(ctx,ax,ay-3,.9);else if(sp<.32&&tgt){const k=sp/.32;pudding2(ctx,lerp(ax,tgt[0],k),lerp(ay,tgt[1],k)-Math.sin(k*Math.PI)*30,.9)}return}
 if(id==='tinsel'){if(icon){ctx.strokeStyle='#8a6a42';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(0,-22);ctx.stroke();tinselBall2(ctx,0,-14,t);return}
   if(sp>=0)return;const y=-74+Math.sin(t*2)*2;ctx.fillStyle='rgba(10,8,20,.28)';ctx.beginPath();ctx.ellipse(0,0,11,4.5,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(200,170,110,.9)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-92);ctx.lineTo(0,y);ctx.stroke();tinselBall2(ctx,0,y,t)}}
/* extra layers on a burglar caught by a trap (burglar units, feet at 0,0) */
function drawReact2(ctx,b,t){const lou=b.kind==='lou',H=lou?112:92;
 if(b.state==='wrap'){if(b.st<.22){const y=lerp(-H-130,-H*.55,b.st/.22);ctx.save();ctx.scale(1.7,1.7);tinselBall2(ctx,0,y/1.7,t);ctx.restore();return}
   for(let k=0;k<6;k++){const y=-H*.1-k*H*.16,tl=(k%2?1:-1)*7;ctx.beginPath();ctx.moveTo(-31,y+tl);ctx.quadraticCurveTo(0,y-6,31,y-tl);ctx.strokeStyle='#7a4e10';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=k%2?'#ffd84a':'#f2b632';ctx.lineWidth=5;ctx.stroke()}
   for(let i=0;i<5;i++){const a=t*4+i*1.3;ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(Math.cos(a)*26,-H*.5+Math.sin(a*1.3)*H*.4,2,0,6.283);ctx.fill()}
   ctx.save();ctx.translate(0,-H*1.0);ctx.fillStyle='#d8312f';for(const sx of [-1,1]){ctx.beginPath();ctx.ellipse(sx*10,-4,10,6,sx*.5,0,6.283);ctx.fill();ink6(ctx,1.5)}ctx.beginPath();ctx.arc(0,-2,4.5,0,6.283);ctx.fill();ink6(ctx,1.5);ctx.restore();return}
 if(b.state==='splat'&&b.st>.32){const hy=lou?-H*.9:-H*.86;ctx.save();ctx.scale(b.face,1);ctx.beginPath();ctx.ellipse(7,hy+1,18,15,0,0,6.283);shadeFill(ctx,'#7a4524','#3e1f0e',-10,hy-15,20,hy+15);ink6(ctx,1.6);
   ctx.beginPath();ctx.moveTo(-9,hy-6);ctx.quadraticCurveTo(-7,hy+5,-4,hy-2);ctx.quadraticCurveTo(-1,hy+9,3,hy-1);ctx.quadraticCurveTo(7,hy+6,11,hy-2);ctx.quadraticCurveTo(15,hy+4,22,hy-6);ctx.quadraticCurveTo(8,hy-20,-9,hy-6);ctx.fillStyle='#fffaf0';ctx.fill();
   ctx.fillStyle='#2f7a46';ctx.beginPath();ctx.ellipse(3,hy-14,5,2.2,-.5,0,6.283);ctx.ellipse(11,hy-14,5,2.2,.5,0,6.283);ctx.fill();ctx.fillStyle='#d8312f';ctx.beginPath();ctx.arc(7,hy-15,2.6,0,6.283);ctx.fill();
   const dr=(b.st*20)%14;ctx.fillStyle='#4a2614';ctx.beginPath();ctx.ellipse(-4,hy+14+dr,2.4,3.4,0,0,6.283);ctx.fill();ctx.restore()}}
/* =====================================================================
   Door 2: Trap the Burglars (v3). Its own world: a cosy house at night, seen as a 3D cutaway.
   Three nights. Two burglars sneak in by the front door, the back door or down the chimney
   to steal the presents under the tree. Hide 3 traps on their way: traps in lamplight get
   spotted and stepped around, traps in the dark catch them. Tap a burglar to throw a pillow.
   They remember where they slipped, and get faster each night.
   ===================================================================== */
const H3={GW:12,GH:9,WALL:2.6,
 lights:[{x:1.8,y:1.8,r:1.45,c:'255,214,150'},{x:7,y:.9,r:1.75,c:'255,150,70',fire:1},{x:10.8,y:1.9,r:2.2,c:'255,220,150',tree:1},{x:8.7,y:7.3,r:1.6,c:'255,214,150'},{x:4.45,y:4.0,r:1.0,c:'255,214,150'},{x:.9,y:4.5,r:.95,c:'170,200,255',moon:1}],
 spots:[{x:1.6,y:7.1},{x:3.2,y:6.0},{x:3.1,y:1.5},{x:3.6,y:2.8},{x:4.5,y:4.0},{x:6.4,y:4.4},{x:9.3,y:3.0},{x:6.6,y:1.6},{x:6.5,y:3.0},{x:7.75,y:3.62},{x:8.6,y:3.27}],
 routes:{
  front:{ent:'door',p:[[-.4,7.1],[.3,7.1],[1.6,7.1],[3.2,6.0],[3.6,4.4],[4.5,4.0],[6.4,4.4],[7.8,3.6],[9.3,3.0],[10.0,2.6]]},
  back:{ent:'back',p:[[3.05,-.5],[3.05,.3],[3.1,1.5],[3.6,2.8],[4.5,4.0],[6.4,4.4],[7.8,3.6],[9.3,3.0],[10.0,2.6]]},
  chimney:{ent:'chimney',p:[[7,.55],[6.6,1.6],[6.5,3.0],[7.8,3.6],[9.3,3.0],[10.0,2.6]]}},
 gifts:[[10.0,2.3,'#c8312f','#f6e3a0'],[10.5,2.75,'#2f6b45','#f2c14e'],[11.2,2.8,'#4f86cf','#fff'],[11.5,2.2,'#e9bf4a','#c8312f'],[9.9,1.5,'#a066c9','#f6e3a0'],[11.4,1.3,'#c8312f','#2f6b45']]
};
H3.spots.forEach(s=>{s.lit=H3.lights.some(l=>!l.moon&&Math.hypot(l.x-s.x,l.y-s.y)<l.r)});
NEW[2]={title:'Trap the Burglars',type:'Puzzle',icon:'gift',startLabel:'Set the traps',againLabel:'Play again',
 how:'Two burglars are after the presents under the tree, three nights in a row! Each night you can see their footprints. Pick a trap from the tray, then tap a glowing spot on their path to hide it there (spots in the lamplight are too bright, they’d see it). Press Go and watch your traps spring! While they sneak, tap a burglar to throw a snowball. Three bonks and a burglar runs away.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();
  const NIGHTS=3,MAXT=3,BALLS=3;let slots=[],selK=0,pt={},sprT={},reserve=0,night=0,phase='intro',T=0,PT=0,placed=[],sprung=new Set(),bur=[],balls=[],poofs=[],snow=BALLS,known=new Set(),presents=6,bonks=0,dodged=0,sel=0,banner=null,bubbles=[],goBtn=null,kb=false,over=false,doorOpen={door:0,back:0},soot=[];
  let G={a:40,b:20,c:22,ox:0,oy:0,TW:80};
  const dark=document.createElement('canvas'),dx=dark.getContext('2d');
  const outside=Array.from({length:40},()=>({x:R(),y:R(),v:.05+R()*.08}));
  function layout(){const w=C.w,h=C.h,top=h<500?34:Math.max(40,h*.08),fs=Math.max(13,Math.min(w,h)/100*2.5),bot=Math.max(h<500?50:Math.max(58,h*.1),reserve+fs*2.6);const tall=h>w*1.3,TW=Math.min(tall?w/8.3:w/10.9,(h-top-bot)/(5.25+H3.WALL*.55));G={TW,a:TW/2,b:TW/4,c:TW*.55,ox:w/2-(tall?1.0:1.5)*TW/2,oy:top+(h-top-bot-TW*(5.25+H3.WALL*.55))/2+H3.WALL*TW*.55}}
  const P=(x,y,z=0)=>[G.ox+(x-y)*G.a,G.oy+(x+y)*G.b-z*G.c];
  const isLit=i=>H3.spots[i].lit||known.has(i);
  function poly(pts,fill,stroke,lw){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke()}}
  function box(x0,y0,x1,y1,z0,h,top,left,right,line='rgba(40,24,14,.55)'){const z1=z0+h;
    poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],left,line,1);
    poly([P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)],right,line,1);
    poly([P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)],top,line,1)}
  function grad(x0,y0,x1,y1,c0,c1){const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g}
  function floorEllipse(x,y,r,fill,stroke,lw,dash){const [sx,sy]=P(x,y);ctx.save();ctx.translate(sx,sy);ctx.scale(1,.5);ctx.beginPath();ctx.arc(0,0,r*G.a*1.414,0,6.283);ctx.restore();if(dash)ctx.setLineDash(dash);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}ctx.setLineDash([])}
  /* ---------- the house ---------- */
  function drawRoom(now){const {GW,GH,WALL}=H3;
    // floors: kitchen tiles, hall boards, living-room boards with a rug
    for(let x=0;x<4;x++)for(let y=0;y<4;y++)poly([P(x,y),P(x+1,y),P(x+1,y+1),P(x,y+1)],(x+y)%2?'#d9cdb4':'#ece3cf','rgba(120,100,70,.35)',1);
    for(let y=4;y<GH;y+=.5)poly([P(0,y),P(4,y),P(4,y+.5),P(0,y+.5)],((y*2)%2)?'#a8754a':'#b07d50','rgba(70,40,20,.35)',1);
    for(let x=4;x<GW;x+=.5)poly([P(x,0),P(x+.5,0),P(x+.5,GH),P(x,GH)],((x*2)%2)?'#9a6a42':'#a37148','rgba(70,40,20,.3)',1);
    // big round rug and a hall runner
    {const [sx,sy]=P(7.6,5.2);ctx.save();ctx.translate(sx,sy);ctx.scale(1,.5);ctx.beginPath();ctx.arc(0,0,2.1*G.a*1.414,0,6.283);ctx.fillStyle='#8e2a2e';ctx.fill();ctx.lineWidth=G.TW*.12;ctx.strokeStyle='#d9b45a';ctx.beginPath();ctx.arc(0,0,1.8*G.a*1.414,0,6.283);ctx.stroke();ctx.lineWidth=G.TW*.05;ctx.strokeStyle='#f3e3b5';ctx.beginPath();ctx.arc(0,0,1.25*G.a*1.414,0,6.283);ctx.stroke();ctx.restore()}
    poly([P(.7,5.0),P(2.2,5.0),P(2.2,8.6),P(.7,8.6)],'#3f6b5a','rgba(30,40,30,.5)',1);poly([P(.85,5.15),P(2.05,5.15),P(2.05,8.45),P(.85,8.45)],null,'rgba(230,210,150,.7)',2);
    // back walls: wallpaper with stripes, wainscot, skirting
    const wallA=[P(0,0),P(GW,0),P(GW,0,WALL),P(0,0,WALL)],wallB=[P(0,0),P(0,GH),P(0,GH,WALL),P(0,0,WALL)];
    poly(wallA,grad(0,P(0,0,WALL)[1],0,P(0,0)[1],'#cfa98a','#b88c6c'));poly(wallB,grad(0,P(0,0,WALL)[1],0,P(0,GH)[1],'#b99a7c','#a07e60'));
    ctx.save();ctx.beginPath();wallA.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();ctx.strokeStyle='rgba(255,240,220,.18)';ctx.lineWidth=G.TW*.08;for(let x=.25;x<GW;x+=.5){ctx.beginPath();ctx.moveTo(...P(x,0,0));ctx.lineTo(...P(x,0,WALL));ctx.stroke()}ctx.restore();
    ctx.save();ctx.beginPath();wallB.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();ctx.strokeStyle='rgba(255,240,220,.14)';ctx.lineWidth=G.TW*.08;for(let y=.25;y<GH;y+=.5){ctx.beginPath();ctx.moveTo(...P(0,y,0));ctx.lineTo(...P(0,y,WALL));ctx.stroke()}ctx.restore();
    poly([P(0,0),P(GW,0),P(GW,0,.9),P(0,0,.9)],'rgba(110,62,36,.55)');poly([P(0,0),P(0,GH),P(0,GH,.9),P(0,0,.9)],'rgba(96,54,30,.6)');
    poly([P(0,0,.9),P(GW,0,.9),P(GW,0,.98),P(0,0,.98)],'#5a3420');poly([P(0,0,.9),P(0,GH,.9),P(0,GH,.98),P(0,0,.98)],'#4e2d1a');
    poly([P(0,0,WALL),P(GW,0,WALL),P(GW,-.15,WALL),P(-.15,-.15,WALL),P(-.15,GH,WALL),P(0,GH,WALL)],'#6a4028','rgba(30,16,8,.6)',1);
    // window on the left wall (moon and snow outside)
    {const q=[P(0,3.8,1.05),P(0,5.2,1.05),P(0,5.2,2.05),P(0,3.8,2.05)];ctx.save();ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();const [x0,y0]=P(0,3.8,2.05),[x1,y1]=P(0,5.2,1.05);ctx.fillStyle=grad(0,y0,0,y1,'#0d1736','#2b3f74');ctx.fillRect(Math.min(x0,x1)-5,Math.min(y0,y1)-40,Math.abs(x1-x0)+10,Math.abs(y1-y0)+80);
      const [mx,my]=P(0,4.2,1.75);ctx.fillStyle='#fdf6d8';ctx.beginPath();ctx.arc(mx,my,G.TW*.12,0,6.283);ctx.fill();ctx.fillStyle='#e8eef8';ctx.beginPath();ctx.moveTo(...P(0,3.8,1.25));ctx.quadraticCurveTo(...P(0,4.5,1.45),...P(0,5.2,1.2));ctx.lineTo(...P(0,5.2,1.05));ctx.lineTo(...P(0,3.8,1.05));ctx.fill();
      ctx.fillStyle='#fff';for(const f of outside){f.y=(f.y+f.v*.016)%1;const [fx_,fy_]=P(0,3.8+f.x*1.4,2.05-f.y);ctx.beginPath();ctx.arc(fx_,fy_,G.TW*.018,0,6.283);ctx.fill()}ctx.restore();
      poly(q,null,'#f3ead8',G.TW*.06);ctx.strokeStyle='#f3ead8';ctx.lineWidth=G.TW*.035;ctx.beginPath();ctx.moveTo(...P(0,4.5,1.05));ctx.lineTo(...P(0,4.5,2.05));ctx.moveTo(...P(0,3.8,1.55));ctx.lineTo(...P(0,5.2,1.55));ctx.stroke();
      poly([P(0,3.7,1.0),P(0,5.3,1.0),P(.25,5.3,.95),P(.25,3.7,.95)],'#f3ead8','rgba(40,24,14,.4)',1)}
    // front door (left wall)
    {const o=doorOpen.door,q=[P(0,6.6,0),P(0,7.6,0),P(0,7.6,2),P(0,6.6,2)];poly(q,'#1a120c');
      const sw=o*1.2;poly([P(0,6.6,0),P(sw*.8,6.6+1-sw*.6,0),P(sw*.8,6.6+1-sw*.6,2),P(0,6.6,2)].map((p,i)=>p),grad(0,0,0,1,'#8a3f2a','#6a2c1c'),'rgba(30,16,8,.7)',1.5);
      if(o<.3){const [wx,wy]=P(0,7.1,1.45);ctx.strokeStyle='#2f6b45';ctx.lineWidth=G.TW*.07;ctx.beginPath();ctx.ellipse(wx,wy,G.TW*.13,G.TW*.16,0,0,6.283);ctx.stroke();ctx.fillStyle='#c8312f';ctx.beginPath();ctx.arc(wx,wy+G.TW*.14,G.TW*.04,0,6.283);ctx.fill();const [kx,ky]=P(0,7.45,1.0);ctx.fillStyle='#e9bf4a';ctx.beginPath();ctx.arc(kx,ky,G.TW*.03,0,6.283);ctx.fill()}
      poly([P(0,6.5,2.0),P(0,7.7,2.0),P(0,7.7,2.12),P(0,6.5,2.12)],'#4e2d1a')}
    // back door (back wall, kitchen)
    {const o=doorOpen.back,q=[P(2.6,0,0),P(3.5,0,0),P(3.5,0,2),P(2.6,0,2)];poly(q,'#1a120c');const sw=o*.9;poly([P(2.6,0,0),P(2.6+.9-sw*.5,sw*.7,0),P(2.6+.9-sw*.5,sw*.7,2),P(2.6,0,2)],'#7a5a3a','rgba(30,16,8,.7)',1.5);
      if(o<.3){const g=[P(2.75,0,1.25),P(3.35,0,1.25),P(3.35,0,1.8),P(2.75,0,1.8)];poly(g,'#22305a','#f3ead8',G.TW*.03)}}
    // kitchen: fridge, counter with sink window
    {const q=[P(1.0,0,1.25),P(2.2,0,1.25),P(2.2,0,1.95),P(1.0,0,1.95)];poly(q,'#1b2850','#f3ead8',G.TW*.05);const [mx,my]=P(1.7,0,1.75);ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(mx,my,G.TW*.03,0,6.283);ctx.fill()}
    // pictures and a clock on the living-room wall
    {const fr=(x,z,w,h,c)=>{poly([P(x,0,z),P(x+w,0,z),P(x+w,0,z+h),P(x,0,z+h)],c,'#e9bf4a',G.TW*.04)};fr(4.6,1.3,.8,.6,'#4f6f5a');fr(8.3,1.4,.6,.75,'#6a4a7a');
      const [cx,cy]=P(5.9,0,1.85);ctx.fillStyle='#fff8ec';ctx.beginPath();ctx.ellipse(cx,cy,G.TW*.17,G.TW*.2,0,0,6.283);ctx.fill();ctx.strokeStyle='#5a3420';ctx.lineWidth=G.TW*.035;ctx.stroke();ctx.lineWidth=G.TW*.02;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,cy-G.TW*.12);ctx.moveTo(cx,cy);ctx.lineTo(cx+G.TW*.09,cy+G.TW*.03);ctx.stroke()}
    // garland along the top of the walls
    ctx.strokeStyle='#2f5a3a';ctx.lineWidth=G.TW*.09;ctx.beginPath();for(let x=4;x<=GW;x+=.1){const p=P(x,0,WALL-.2-Math.abs(Math.sin(x*1.6))*.18);x===4?ctx.moveTo(...p):ctx.lineTo(...p)}ctx.stroke();
    for(let x=4.3;x<GW;x+=.65){const p=P(x,0,WALL-.36);ctx.fillStyle=['#c8312f','#e9bf4a','#4f86cf'][Math.round(x*3)%3];ctx.beginPath();ctx.arc(p[0],p[1],G.TW*.045,0,6.283);ctx.fill()}}
  /* furniture etc. as depth-sorted items */
  function items(now){const L=[];const add=(k,f)=>L.push({k,f});
    add(.9+.9,()=>{box(0,0,.85,.85,0,2.0,'#eef1f4','#d6dce2','#c3c9d0');const [hx,hy]=P(.85,.5,1.2);ctx.fillStyle='#9aa4b0';ctx.fillRect(hx+1,hy-G.TW*.25,G.TW*.04,G.TW*.3)});
    add(2.4+.7,()=>{box(.85,0,2.45,.7,0,.9,'#e8dcc4','#7a5232','#6a4428');box(.85,0,2.45,.7,.9,.06,'#d8cbb0','#a89a80','#9a8c72');const [sx,sy]=P(1.65,.35,.97);ctx.fillStyle='#9aa4b0';ctx.beginPath();ctx.ellipse(sx,sy,G.TW*.2,G.TW*.07,0,0,6.283);ctx.fill()});
    // kitchen table and pendant lamp
    add(1.6+4.0,()=>{for(const [lx,ly] of [[.55,3.05],[1.45,3.05],[.55,3.85],[1.45,3.85]])box(lx,ly,lx+.08,ly+.08,0,.7,'#5a3420','#6a4028','#5a3420');box(.45,2.95,1.6,4.0,.7,.08,'#c08a5a','#9a6a42','#8a5a36');const [px,py]=P(1.0,3.45,.8);ctx.fillStyle='#d8473e';ctx.beginPath();ctx.ellipse(px,py,G.TW*.12,G.TW*.05,0,0,6.283);ctx.fill()});
    add(1.8+1.8+.2,()=>{const [cx,cy]=P(1.8,1.8,2.15),[tx,ty]=P(1.8,1.8,H3.WALL+.6);ctx.strokeStyle='#2a1a10';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(cx,cy);ctx.stroke();ctx.fillStyle='#2f6b45';ctx.beginPath();ctx.moveTo(cx-G.TW*.18,cy+G.TW*.14);ctx.lineTo(cx+G.TW*.18,cy+G.TW*.14);ctx.lineTo(cx+G.TW*.07,cy);ctx.lineTo(cx-G.TW*.07,cy);ctx.closePath();ctx.fill();ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.ellipse(cx,cy+G.TW*.15,G.TW*.12,G.TW*.03,0,0,6.283);ctx.fill()});
    // inner wall with a doorway (cut low so you can see in)
    add(4.1+3.2,()=>box(3.9,0,4.1,3.2,0,.55,'#e8d8c0','#b48c6c','#a07a5c'));
    add(4.1+9,()=>box(3.9,4.8,4.1,9,0,.55,'#e8d8c0','#b48c6c','#a07a5c'));
    add(4.1+4.85,()=>{const [lx,ly]=P(4.0,4.85,.72);ctx.fillStyle='#e9bf4a';ctx.fillRect(lx-G.TW*.03,ly,G.TW*.06,G.TW*.18);ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.moveTo(lx-G.TW*.12,ly+G.TW*.02);ctx.lineTo(lx+G.TW*.12,ly+G.TW*.02);ctx.lineTo(lx+G.TW*.07,ly-G.TW*.14);ctx.lineTo(lx-G.TW*.07,ly-G.TW*.14);ctx.closePath();ctx.fill()});
    // hall: coat stand
    add(.5+5.6,()=>{box(.4,5.5,.55,5.65,0,1.7,'#5a3420','#6a4028','#5a3420');const [hx,hy]=P(.47,5.57,1.6);ctx.fillStyle='#2f4a7a';ctx.beginPath();ctx.ellipse(hx+G.TW*.08,hy+G.TW*.12,G.TW*.1,G.TW*.22,.2,0,6.283);ctx.fill();ctx.fillStyle='#c8312f';ctx.beginPath();ctx.ellipse(hx-G.TW*.06,hy+G.TW*.18,G.TW*.07,G.TW*.18,-.2,0,6.283);ctx.fill()});
    // living room: fireplace with fire and stockings
    add(7.8+.55,()=>{box(6.1,0,7.9,.55,0,1.55,'#8a8278','#9a9086','#857c72');box(6.0,0,8.0,.65,1.45,.12,'#5a3420','#6a4028','#5a3420');
      const m=[P(6.5,.55,0),P(7.5,.55,0),P(7.5,.55,.95),P(6.5,.55,.95)];poly(m,'#1a0e08');const fl=Math.sin(now*14)*.5+Math.sin(now*23)*.3;
      for(let k=0;k<3;k++){const [fx0,fy0]=P(6.75+k*.25,.55,0);const hgt=G.TW*(.45+.15*Math.sin(now*11+k*2)+fl*.05);const g=ctx.createLinearGradient(0,fy0,0,fy0-hgt);g.addColorStop(0,'#ffde7a');g.addColorStop(.5,'#ff8a30');g.addColorStop(1,'rgba(220,60,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(fx0-G.TW*.12,fy0);ctx.quadraticCurveTo(fx0-G.TW*.1,fy0-hgt*.5,fx0+Math.sin(now*9+k)*G.TW*.04,fy0-hgt);ctx.quadraticCurveTo(fx0+G.TW*.1,fy0-hgt*.5,fx0+G.TW*.12,fy0);ctx.fill()}
      [6.35,7.0,7.65].forEach((x,i)=>{const [sx,sy]=P(x,.65,1.42);ctx.fillStyle=['#c8312f','#2f6b45','#c8312f'][i];ctx.beginPath();ctx.moveTo(sx-G.TW*.06,sy);ctx.lineTo(sx+G.TW*.06,sy);ctx.lineTo(sx+G.TW*.06,sy+G.TW*.22);ctx.quadraticCurveTo(sx+G.TW*.16,sy+G.TW*.24,sx+G.TW*.14,sy+G.TW*.3);ctx.lineTo(sx-G.TW*.06,sy+G.TW*.3);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(sx-G.TW*.07,sy-G.TW*.02,G.TW*.14,G.TW*.06)})});
    // armchair, sofa, coffee table, floor lamp
    add(5.9+1.9,()=>{box(5.0,1.0,5.9,1.9,0,.45,'#3f6a8a','#355a76','#2c4c64');box(5.0,1.0,5.25,1.9,.45,.5,'#4a7a9a','#3a6582','#2f546c');box(5.0,1.0,5.9,1.18,.45,.3,'#4a7a9a','#3a6582','#2f546c');box(5.0,1.72,5.9,1.9,.45,.3,'#4a7a9a','#3a6582','#2f546c')});
    add(8.2+8.1,()=>{box(5.4,7.0,8.2,7.8,0,.42,'#a83a34','#8a2c28','#74241f');box(5.4,7.65,8.2,8.1,0,1.0,'#b8443c','#8a2c28','#74241f');[[5.7,7.1],[6.6,7.1],[7.5,7.1]].forEach(([x,y])=>box(x,y,x+.75,y+.6,.42,.12,'#c04c42','#9a3630','#842e28'));box(5.3,7.0,5.5,8.1,0,.62,'#b8443c','#8a2c28','#74241f');box(8.1,7.0,8.3,8.1,0,.62,'#b8443c','#8a2c28','#74241f')});
    add(8.0+5.7,()=>{box(7.0,5.0,8.0,5.7,.32,.08,'#7a4a28','#5a3420','#4e2d1a');for(const [lx,ly] of [[7.05,5.05],[7.9,5.05],[7.05,5.6],[7.9,5.6]])box(lx,ly,lx+.06,ly+.06,0,.32,'#4e2d1a','#5a3420','#4e2d1a');const [mx,my]=P(7.5,5.35,.42);ctx.fillStyle='#fff8ec';ctx.beginPath();ctx.ellipse(mx,my,G.TW*.07,G.TW*.03,0,0,6.283);ctx.fill();ctx.fillStyle='#c8312f';ctx.fillRect(mx-G.TW*.05,my-G.TW*.08,G.TW*.1,G.TW*.08)});
    add(8.75+7.35,()=>{box(8.7,7.3,8.8,7.4,0,1.6,'#3a3a40','#2a2a30','#22222a');const [lx,ly]=P(8.75,7.35,1.6);ctx.fillStyle='#f6e2b0';ctx.beginPath();ctx.moveTo(lx-G.TW*.2,ly+G.TW*.05);ctx.lineTo(lx+G.TW*.2,ly+G.TW*.05);ctx.lineTo(lx+G.TW*.12,ly-G.TW*.2);ctx.lineTo(lx-G.TW*.12,ly-G.TW*.2);ctx.closePath();ctx.fill()});
    // the tree and the presents
    add(10.8+1.9,()=>{const [bx,by]=P(10.8,1.9,0);box(10.6,1.7,11.0,2.1,0,.25,'#8a3a2a','#6a2c1c','#5a2416');const tiers=[[.32,1.0,.95],[.85,.82,.78],[1.35,.62,.6],[1.8,.4,.45]];
      tiers.forEach(([z,rw,hh],i)=>{const [cx,cy]=P(10.8,1.9,z);const top=cy-hh*G.c*1.35,rx=rw*G.a*1.25;ctx.beginPath();ctx.moveTo(cx-rx,cy);ctx.quadraticCurveTo(cx,cy+rx*.28,cx+rx,cy);ctx.lineTo(cx,top);ctx.closePath();ctx.fillStyle=grad(cx-rx,0,cx+rx,0,'#2f7a46','#174a2a');ctx.fill();ctx.strokeStyle='rgba(10,30,15,.6)';ctx.lineWidth=1;ctx.stroke()});
      for(let i=0;i<22;i++){const z=.45+((i*37)%17)/17*1.75,wid=(1-(z-.3)/2.1)*.8,ang=i*2.4;const [cx,cy]=P(10.8,1.9,z);const x=cx+Math.cos(ang)*wid*G.a*1.1,y=cy+Math.abs(Math.sin(ang))*G.TW*.06-G.TW*.05;const on=Math.sin(now*3+i*1.7)>-.2;ctx.fillStyle=on?['#ffde7a','#ff6a6a','#7ac0ff','#9dff9d'][i%4]:'rgba(80,60,40,.6)';ctx.beginPath();ctx.arc(x,y,G.TW*(on?.045:.03),0,6.283);ctx.fill()}
      const [sx,sy]=P(10.8,1.9,2.35);ctx.fillStyle='#ffd84a';star5(ctx,sx,sy,G.TW*.14);ctx.fill()});
    H3.gifts.forEach(([x,y,c,rb],i)=>{if(i>=presents)return;add(x+y+.4,()=>{const s=.32+(i%3)*.06;box(x-s/2,y-s/2,x+s/2,y+s/2,0,s*.9,c,c,c,'rgba(20,10,5,.5)');const [rx,ry]=P(x,y,s*.9);ctx.fillStyle=rb;ctx.fillRect(rx-G.TW*.02,ry-G.TW*.02,G.TW*.04,G.TW*.12);ctx.beginPath();ctx.arc(rx-G.TW*.05,ry-G.TW*.03,G.TW*.04,0,6.283);ctx.arc(rx+G.TW*.05,ry-G.TW*.03,G.TW*.04,0,6.283);ctx.fill()})});
    // traps
    placed.forEach(i=>{const s=H3.spots[i],id=pt[i],sr=sprT[i],sp=sr?T-sr.t0:-1;if(sp>2.6)return;add(sr&&(id==='jack'||id==='pudding')?98:s.x+s.y-.05,()=>drawTrapAt(i,sp))});
    // burglars
    bur.forEach(b=>{if(b.state==='gone'||b.hidden)return;add(b.x+b.y+.02,()=>{const [sx,sy]=P(b.x,b.y,b.z||0);ctx.save();ctx.translate(sx,sy);ctx.fillStyle='rgba(10,8,20,.3)';ctx.beginPath();ctx.ellipse(0,(b.z||0)*G.c,G.TW*.28,G.TW*.1,0,0,6.283);ctx.fill();if(b.state==='stuck'||b.state==='wrap')ctx.translate(Math.sin(b.ph)*2.5,0);if(b.state==='splat')ctx.rotate(Math.sin(b.st*7)*.12);const k=G.TW*1.0/100;ctx.scale(k,k);drawBurglar2(ctx,b,T);drawReact2(ctx,b,T);if(b.sooty){ctx.fillStyle='rgba(20,20,20,.35)';ctx.beginPath();ctx.ellipse(0,-60,26,40,0,0,6.283);ctx.fill()}ctx.restore()})});
    // snowballs in flight
    for(const o of balls)add(99,()=>{const k=o.t/o.dur,x=lerp(o.x0,o.x1,k),y=lerp(o.y0,o.y1,k)-Math.sin(k*Math.PI)*G.TW*1.8;snowball(x,y,G.TW*lerp(.32,.16,k))});
    L.sort((a,b)=>a.k-b.k).forEach(o=>o.f())}
  function lighting(w,h,now){if(dark.width!==C.c.width||dark.height!==C.c.height){dark.width=C.c.width;dark.height=C.c.height}const s=C.c.width/w;dx.setTransform(s,0,0,s,0,0);dx.globalCompositeOperation='source-over';dx.clearRect(0,0,w,h);dx.fillStyle='rgba(8,10,34,.66)';dx.fillRect(0,0,w,h);dx.globalCompositeOperation='destination-out';
    for(const l of H3.lights){const [sx,sy]=P(l.x,l.y);const fl=l.fire?1+Math.sin(now*13)*.05+Math.sin(now*7)*.04:l.tree?1+Math.sin(now*2)*.03:1;const r=l.r*G.a*1.414*fl;dx.save();dx.translate(sx,sy-(l.moon?0:G.c*.3));dx.scale(1,.62);const g=dx.createRadialGradient(0,0,0,0,0,r*1.18);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.72,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');dx.fillStyle=g;dx.beginPath();dx.arc(0,0,r*1.18,0,6.283);dx.fill();dx.restore()}
    ctx.drawImage(dark,0,0,w,h);ctx.save();ctx.globalCompositeOperation='lighter';for(const l of H3.lights){const [sx,sy]=P(l.x,l.y);const r=l.r*G.a*1.2;ctx.save();ctx.translate(sx,sy-G.c*.3);ctx.scale(1,.62);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${l.c},${l.fire?.22:.13})`);g.addColorStop(1,`rgba(${l.c},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();ctx.restore()}ctx.restore()}
  function markers(now){const rs=routeSpots();trails();
    rs.forEach(i=>{const s=H3.spots[i],on=placed.includes(i),pulse=1+Math.sin(T*4+i)*.07;const [bx,by]=P(s.x,s.y);
      if(s.lit){floorEllipse(s.x,s.y,.36,'rgba(255,200,110,.14)','rgba(255,215,140,.6)',2,[6,6]);eye(bx,by-G.TW*.05,Math.max(8,G.TW*.13));return}
      if(on)floorEllipse(s.x,s.y,.5,'rgba(255,230,140,.16)','#ffe27a',Math.max(2,G.TW*.035));
      else{floorEllipse(s.x,s.y,.56*pulse,'rgba(130,195,255,.14)',null);floorEllipse(s.x,s.y,.44*pulse,'rgba(130,195,255,.3)','rgba(215,235,255,.98)',Math.max(2.5,G.TW*.05),[G.TW*.11,G.TW*.07]);const r=Math.max(8,G.TW*.11);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(2.5,r*.3);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx-r*.5,by);ctx.lineTo(bx+r*.5,by);ctx.moveTo(bx,by-r*.5);ctx.lineTo(bx,by+r*.5);ctx.stroke()}
      if(kb&&sel===i)floorEllipse(s.x,s.y,.62,null,'#ffffff',Math.max(3,G.TW*.06))});
    placed.forEach(i=>drawTrapAt(i,-1))}
  function snowball(x,y,r,empty){ctx.beginPath();ctx.arc(x,y,r,0,6.283);if(empty){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);return}const g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#e6efff');g.addColorStop(1,'#a9bde0');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(40,60,100,.55)';ctx.lineWidth=1.5;ctx.stroke()}
  function drawTrapAt(i,sp){const s=H3.spots[i],id=pt[i],sr=sprT[i];const [sx,sy]=P(s.x,s.y);const k=G.TW/50;let tgt=null;if(sr){const b=sr.b;const [bx,by]=P(b.x,b.y,b.z||0);const hh=(b.kind==='lou'?112:92)*G.TW/100;tgt=[(bx-sx)/k,(by-sy-hh*(id==='jack'?.55:.84))/k]}ctx.save();ctx.translate(sx,sy);ctx.scale(k,k);drawTrapX(ctx,id,T,sp,tgt);ctx.restore()}
  function routeSpots(){const s=new Set();bur.forEach(b=>b.traps.forEach(t=>s.add(t.i)));return s}
  function trails(){const seen=new Set();bur.forEach(b=>{if(seen.has(b.route))return;seen.add(b.route);const col=b.kind==='bert'?'175,210,255':'200,250,175';let n=0;for(let s=.25;s<b.L-.3;s+=.3,n++){const q=polyAt(b.p,s),side=n%2?1:-1;const x=q.x+q.nx*side*.09,y=q.y+q.ny*side*.09;const [ax,ay]=P(x,y),[bx2,by2]=P(x+q.ny,y-q.nx);const wave=Math.max(0,Math.sin(s*1.7-T*4));ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by2-ay,bx2-ax));ctx.fillStyle=`rgba(${col},${.4+wave*.55})`;ctx.beginPath();ctx.ellipse(0,0,G.TW*.075,G.TW*.035,0,0,6.283);ctx.fill();ctx.beginPath();ctx.ellipse(G.TW*.085,0,G.TW*.03,G.TW*.03,0,0,6.283);ctx.fill();ctx.restore()}})}
  function eye(x,y,r){ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y-r*.9,x+r,y);ctx.quadraticCurveTo(x,y+r*.9,x-r,y);ctx.fillStyle='#fff8e6';ctx.fill();ctx.strokeStyle='#2a1a10';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.38,0,6.283);ctx.fillStyle='#2a1a10';ctx.fill()}
  /* ---------- game logic ---------- */
  function startNight(){night++;phase='place';PT=0;placed=[];pt={};sprT={};selK=0;slots=night===1?['jack','train','ice']:night===2?['tinsel','pudding','taffy']:shuffle(Object.keys(TR2)).slice(0,3);sprung=new Set();snow=BALLS;balls=[];bubbles=[];doorOpen={door:0,back:0};
    const names=Object.keys(H3.routes);let r1=pick(names),r2=night===1?r1:pick(names);if(night===3&&r1===r2)r2=pick(names.filter(n=>n!==r1));
    const sp=[0,.95,1.12,1.3][night];bur=[mk('bert',r1,0,sp),mk('lou',r2,night===1?2.4:1.5,sp*1.05)];
    banner={t:`Night ${night}`,s:night===1?'Follow their footprints and hide 3 traps on the path':night===2?'New traps tonight, and the burglars are faster!':'Last night: they’re fastest of all!',a:2.6};
    const rs=[...routeSpots()].filter(i=>!H3.spots[i].lit);sel=rs[0]||0;showGo()}
  function mk(kind,route,delay,speed){const R0=H3.routes[route],p=R0.p;const b={kind,route,ent:R0.ent,p,L:polyLen(p),s:0,delay,speed,ph:R()*6,face:1,moving:false,state:'wait',st:0,bonk:0,sack:true,fall:0,dizzy:false,torch:false,avoid:[],used:new Set(),x:0,y:0,z:0,hidden:true};
    b.traps=H3.spots.map((sp,i)=>{const pr=polyProject(p,sp.x,sp.y);return pr.d<.3?{i,s:pr.s}:null}).filter(Boolean);pos(b);return b}
  function pos(b){const s=clamp(b.s,0,b.L);const q=polyAt(b.p,s);let off=0;for(const a of b.avoid){const k=(s-a.s)/.75;if(Math.abs(k)<1)off+=a.side*.55*Math.cos(k*Math.PI/2)**2}b.x=q.x+q.nx*off;b.y=q.y+q.ny*off;
    if(b.moving){const sxd=(q.dx-(q.dx!==undefined?0:0));const dirx=(polyAt(b.p,Math.min(b.L,s+.05)).x-polyAt(b.p,Math.max(0,s-.05)).x)-(polyAt(b.p,Math.min(b.L,s+.05)).y-polyAt(b.p,Math.max(0,s-.05)).y);if(Math.abs(dirx)>.01)b.face=(b.state==='flee'?-1:1)*Math.sign(dirx)}}
  function say(b,t,col){bubbles.push({b,t,a:1.7,col})}
  function usedIds(){return placed.map(i=>pt[i])}
  function pickNext(){const u=usedIds();if(slots[selK]&&!u.includes(slots[selK]))return;const k=slots.findIndex(id=>!u.includes(id));selK=k<0?0:k}
  function showGo(){if(goBtn){goBtn.__row.remove();goBtn=null}if(phase!=='place')return;const row=el('div','tk-row tp-tray');const u=usedIds();
    slots.forEach((id,k)=>{const used=u.includes(id),on=!used&&k===selK;const c=api.btn(TR2[id].name+(used?' ✓':''),'ghost tp-trap'+(on?' sel':'')+(used?' used':''),()=>{if(used){const i=placed.find(i=>pt[i]===id);toggle(i)}else{selK=k;if(!(window.SFXB&&SFXB.play('9A')))sfx.pop();showGo()}});c.setAttribute('aria-pressed',on?'true':'false');const cv=document.createElement('canvas');cv.width=96;cv.height=96;cv.className='tp-ico';const x=cv.getContext('2d');x.translate(48,id==='tinsel'?62:66);x.scale(1.25,1.25);drawTrapX(x,id,1.2,-1,null,true);c.prepend(cv);row.append(c)});
    const b=api.btn(placed.length?(placed.length<MAXT?`Go! (${placed.length} of ${MAXT})`:'Go!'):'Go!','green',()=>{if(placed.length)run()});b.disabled=!placed.length;b.style.opacity=placed.length?1:.5;row.append(b);api.stage.append(row);b.__row=row;goBtn=b;reserve=Math.max(reserve,row.getBoundingClientRect().height+10);if(placed.length>=MAXT)setTimeout(()=>goBtn&&goBtn.focus({preventScroll:true}),40)}
  function toggle(i){if(phase!=='place'||i==null)return;const s=H3.spots[i];const [x,y]=P(s.x,s.y);const k=placed.indexOf(i);
    if(k>=0){placed.splice(k,1);delete pt[i];sfx.pop();pickNext();showGo();return}
    if(s.lit){fx.add(x,y-G.TW*.5,'Too bright! They’d see it','#ffe0a0');if(!(window.SFXB&&SFXB.play('9C')))sfx.bad();return}
    const id=slots[selK];if(!id||usedIds().includes(id)){fx.add(x,y,'No traps left!','#ffd0d0');sfx.bad();return}
    placed.push(i);pt[i]=id;if(!(window.SFXB&&SFXB.play('9B')))sfx.good();poofs.push({x,y:y-G.TW*.2,a:1,gold:1});pickNext();showGo()}
  function run(){phase='run';PT=0;if(goBtn){goBtn.__row.remove();goBtn=null}if(!(window.SFXB&&SFXB.play('9D'))){T2(392,0,.2,.04,'triangle');T2(330,.22,.3,.04,'triangle')}banner={t:'Here they come…',s:'Tap a burglar to throw a snowball!',a:2.4}}
  function throwAt(b){if(phase!=='run')return;if(snow<=0){const [x,y]=P(b.x,b.y,1.9);fx.add(x,y,'No snowballs left','#dfe8ff');return}snow--;
    const lead=b.state==='walk'?b.speed*.5:0;const q=polyAt(b.p,clamp(b.s+lead,0,b.L));const [x1,y1]=P(q.x,q.y,.9);balls.push({x0:C.w/2,y0:C.h+G.TW*.5,x1,y1,qx:q.x,qy:q.y,t:0,dur:.5,target:b});if(!(window.SFXB&&SFXB.play('9E',1,.9+Math.random()*.2)))noise(.1,.1,'bandpass',600)}
  function landBall(o){const b=o.target;const hit=b.state!=='gone'&&b.state!=='flee'&&!b.hidden&&Math.hypot(b.x-o.qx,b.y-o.qy)<.6;
    poofs.push({x:o.x1,y:o.y1,a:1});if(hit){b.bonk++;bonks++;if(!['slip','stuck','wrap','splat'].includes(b.state)){b.state='stun';b.st=0}b.dizzy=true;say(b,'Oof!','#fff');if(!(window.SFXB&&SFXB.play('9F'))){sfx.pop();noise(.15,.22,'lowpass',600);}checkFlee(b)}else fx.add(o.x1,o.y1,'Missed!','#dfe8ff')}
  function trapSound(id){if(window.SFXB&&SFXB.play({jack:'9G',train:'9H',tinsel:'9I',pudding:'9J'}[id]||'9K'))return;if(id==='jack'){[300,420,560,420].forEach((f,i)=>T2(f,i*.05,.08,.06,'square'))}else if(id==='train'){T2(880,0,.14,.05,'square');T2(660,.15,.22,.05,'square');noise(.3,.18,'lowpass',500)}else if(id==='tinsel'){[1200,1500,1800,2200].forEach((f,i)=>T2(f,i*.06,.25,.04))}else if(id==='pudding'){T2(500,0,.08,.04,'triangle');setTimeout(()=>noise(.25,.28,'lowpass',380),300)}else noise(.25,.22,'lowpass',500)}
  function checkFlee(b){if(b.bonk>=3&&b.state!=='flee'&&b.state!=='gone'){b.state='flee';b.st=0;b.dizzy=false;b.sack=false;b.fall=0;b.torch=false;say(b,pick(['Run for it!','I’m out of here!','This house is haunted!']),'#c8ffd0');if(!(window.SFXB&&SFXB.play('9L')))sfx.good()}}
  function hitTest(x,y){if(phase==='place'){let best=-1,bd=1e9;const rs=routeSpots();H3.spots.forEach((s,i)=>{if(!rs.has(i))return;const [sx,sy]=P(s.x,s.y);const d=Math.hypot(sx-x,(sy-y)*1.6);if(d<bd){bd=d;best=i}});if(bd<Math.max(34,G.TW*.7))toggle(best)}
    else if(phase==='run'){let best=null,bd=1e9;for(const b of bur){if(b.hidden||b.state==='gone'||b.state==='flee'||b.state==='escape')continue;const [sx,sy]=P(b.x,b.y,.9);const d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=b}}if(best&&bd<Math.max(70,G.TW*1.4))throwAt(best)}}
  api.on(C.c,'pointerdown',e=>{if(phase==='intro')return;const [x,y]=C.pos(e);hitTest(x,y)});
  api.key((e,down)=>{const k=e.key;if(!down)return k.startsWith('Arrow')||k==='Enter'||k===' ';kb=true;
    if(phase==='place'){if(k.startsWith('Arrow')){if(goBtn&&document.activeElement===goBtn)goBtn.blur();const cur=P(H3.spots[sel].x,H3.spots[sel].y),dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];let best=sel,bd=1e9;const rs=routeSpots();H3.spots.forEach((s,i)=>{if(i===sel||!rs.has(i))return;const [sx,sy]=P(s.x,s.y);const ddx=sx-cur[0],ddy=sy-cur[1],along=ddx*dir[0]+ddy*dir[1];if(along<=4)return;const d=along+Math.abs(ddx*dir[1]+ddy*dir[0])*2;if(d<bd){bd=d;best=i}});sel=best;return true}
      if((k==='Enter'||k===' ')&&document.activeElement!==goBtn&&!(document.activeElement&&document.activeElement.classList.contains('tp-trap'))){toggle(sel);return true}
      if(/^[123]$/.test(k)&&slots[+k-1]&&!usedIds().includes(slots[+k-1])){selK=+k-1;showGo();return true}}
    if(phase==='run'&&(k==='Enter'||k===' ')){const b=bur.filter(b=>!b.hidden&&(b.state==='walk'||b.state==='spot')).sort((a,c)=>(c.s/c.L)-(a.s/a.L))[0];if(b)throwAt(b);return true}});
  function update(dt){PT+=dt;
    for(const k in doorOpen){const want=bur.some(b=>b.ent===k&&!b.hidden&&b.s<1.6&&b.state!=='gone')||bur.some(b=>b.ent===k&&b.state==='flee'&&b.s<1.8);doorOpen[k]=clamp(doorOpen[k]+(want?dt*3:-dt*2),0,1)}
    for(const b of bur){b.st+=dt;
      if(phase!=='run'){b.moving=false;b.hidden=true;pos(b);continue}
      if(b.state==='wait'){if(PT>b.delay){b.state='walk';b.st=0;b.hidden=false;if(b.ent==='chimney'){b.state='drop';b.z=2.4;b.sooty=true;if(!(window.SFXB&&SFXB.play('9N')))T2(220,0,.25,.05,'sawtooth')}else{noise(.2,.1,'bandpass',300)}}else{pos(b);continue}}
      if(b.state==='drop'){b.z=Math.max(0,b.z-dt*5);if(b.z<=0){b.state='walk';soot.push({x:b.x,y:b.y,a:1});say(b,'*cough*','#fff')}pos(b);continue}
      if(b.state==='walk'){b.moving=true;b.torch=false;b.ph+=dt*9;b.s+=b.speed*dt;
        for(const tr of b.traps){if(!placed.includes(tr.i)||b.used.has(tr.i)||sprung.has(tr.i))continue;const ahead=tr.s-b.s;const id=pt[tr.i],ty=TR2[id];
          if(ahead<ty.reach&&ahead>-.05){b.used.add(tr.i);sprung.add(tr.i);sprT[tr.i]={t0:T,b};b.trapHit=tr.i;b.bonk+=2;bonks++;b.st=0;b.moving=false;b.face0=b.face;
            b.state=id==='taffy'?'stuck':id==='tinsel'?'wrap':id==='pudding'?'splat':'slip';b.fallTo=id==='train'?-1.35:1.35;b.flip=id==='train';b.knock=id==='jack';
            say(b,ty.say,'#fff');sfx.good();trapSound(id);break}}
        if(b.s>=b.L){b.state='steal';b.st=0;b.moving=false;presents=Math.max(0,presents-1);say(b,'Got one!','#ffd0d0');if(!(window.SFXB&&SFXB.play('9M')))sfx.bad()}}
      else if(b.state==='spot'){b.torch=b.st<.9;if(b.st>1.0){b.state='walk';b.torch=false}}
      else if(b.state==='slip'){const F=b.fallTo||1.35,st=b.st;
        if(b.flip&&st<.6){const k=st/.6;b.fall=lerp(0,F-6.283,k);b.z=Math.sin(Math.PI*k)*.55}
        else{if(b.knock&&st<.4){b.s=Math.max(0,b.s-dt*2.4);b.z=Math.sin(Math.PI*st/.4)*.35}else b.z=0;const fin=b.knock?.4:.35;b.fall=st<fin&&!b.flip?lerp(0,F,st/fin):st>2.0?lerp(F,0,clamp((st-2.0)/.35,0,1)):F}
        b.dizzy=st>.5;if(st>2.35){b.fall=0;b.z=0;b.dizzy=false;b.flip=b.knock=false;b.state='walk';checkFlee(b)}else if(st>1.2&&b.bonk>=3){b.fall=0;b.z=0;b.flip=b.knock=false;checkFlee(b)}}
      else if(b.state==='wrap'||b.state==='splat'){b.ph+=dt*(b.state==='wrap'?22:6);b.moving=false;if(b.state==='splat')b.face=(Math.floor(b.st/.4)%2?-1:1)*(b.face0||1);if(b.st>2.4){b.face=b.face0||1;b.state='walk';checkFlee(b)}else if(b.st>1.3&&b.bonk>=3){b.face=b.face0||1;checkFlee(b)}}
      else if(b.state==='stuck'){b.ph+=dt*22;b.moving=false;if(b.st>2.2){b.state='walk';checkFlee(b)}else if(b.st>1.2&&b.bonk>=3)checkFlee(b)}
      else if(b.state==='stun'){if(b.st>.8){b.dizzy=false;b.state='walk'}}
      else if(b.state==='flee'){b.moving=true;b.ph+=dt*16;b.s-=b.speed*2.6*dt;if(b.ent==='chimney'&&b.s<=.05){b.z=(b.z||0)+dt*6;if(b.z>2.6)b.state='gone'}else if(b.s<-0.01)b.state='gone'}
      else if(b.state==='steal'){if(b.st>.9){b.state='escape';b.st=0;b.sack=true}}
      else if(b.state==='escape'){b.moving=true;b.ph+=dt*14;b.s-=b.speed*2.2*dt;if(b.ent==='chimney'&&b.s<=.05){b.z=(b.z||0)+dt*6;if(b.z>2.6)b.state='gone'}else if(b.s<-0.01)b.state='gone';if(b.s>0)pos(b);continue}
      pos(b)}
    for(const o of balls){o.t+=dt;if(o.t>=o.dur&&!o.done){o.done=true;landBall(o)}}balls=balls.filter(o=>!o.done);
    if(phase==='run'&&bur.every(b=>b.state==='gone')){phase='after';PT=0;const scared=bur.filter(b=>b.bonk>=3).length;banner={t:scared===2?'Both scared off!':scared?'One scared off!':'They got away…',s:`${presents} present${presents===1?'':'s'} left under the tree`,a:2.6};api.later(()=>{if(night<NIGHTS)startNight();else finish()},2800)}}
  function finish(){if(over)return;over=true;const st=presents>=5?3:presents>=3?2:presents>=1?1:0;
    api.end({stars:st,title:presents===6?'Not a single present taken!':presents>=3?'Burglars bamboozled!':'Those sneaky burglars!',text:`After three nights, <b>${presents}</b> of the 6 presents ${presents===1?'is':'are'} still under the tree. Your traps and snowballs bonked the burglars <b>${bonks}</b> time${bonks===1?'':'s'}.`})}
  function hud(w,h,u){const fs=Math.max(13,u*2.5);ctx.font=`700 ${fs}px Fredoka, system-ui, sans-serif`;ctx.textBaseline='middle';const pad=u*1.6;const pill=(x,t,align)=>{const tw=ctx.measureText(t).width;const bx=align==='left'?x:align==='right'?x-tw-fs*1.6:x-tw/2-fs*.8;ctx.fillStyle='rgba(20,16,30,.62)';rr(ctx,bx,pad,tw+fs*1.6,fs*2.1,fs*.6);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(t,bx+fs*.8,pad+fs*1.05)};
    pill(pad,`Night ${night||1} of 3`,'left');pill(w-pad,`Presents ${presents} of 6`,'right');
    if(phase==='place')pill(w/2,`Traps left: ${MAXT-placed.length}`,'center');
    const hintY=h-(reserve||G.TW)-fs*1.2;
    const hint=(t,icons)=>{const r=fs*.75,iw=icons?BALLS*r*2.6+fs*.4:0;const tw=ctx.measureText(t).width;const W=tw+iw+fs*1.6;const x0=w/2-W/2;ctx.fillStyle='rgba(20,16,30,.78)';rr(ctx,x0,hintY-fs*1.05,W,fs*2.1,fs*1.05);ctx.fill();ctx.fillStyle='#fff3c4';ctx.textAlign='left';ctx.fillText(t,x0+fs*.8,hintY);if(icons)for(let k=0;k<BALLS;k++)snowball(x0+fs*.8+tw+fs*.4+r*1.3+k*r*2.6,hintY,r,k>=snow)};
    if(phase==='place'&&!banner){const nm=slots[selK]&&!usedIds().includes(slots[selK])?TR2[slots[selK]].name:null;hint(nm&&placed.length<MAXT?`Tap a glowing + spot to hide the ${nm.toLowerCase()}`:'All set! Press Go',false)}
    if(phase==='run'){const anyone=bur.some(b=>!b.hidden&&b.state!=='gone'&&b.state!=='flee'&&b.state!=='escape');hint(snow>0?(anyone?'Tap a burglar to throw a snowball':'Snowballs ready'):'Out of snowballs',true)}}
  function targets(){if(phase!=='run'||snow<=0)return;for(const b of bur){if(b.hidden||['gone','flee','escape'].includes(b.state))continue;const [x,y]=P(b.x,b.y,(b.z||0)+.85);const r=G.TW*.5*(1+Math.sin(T*6)*.06);ctx.save();ctx.translate(x,y);ctx.rotate(T*1.5);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=Math.max(2,G.TW*.035);ctx.setLineDash([r*.5,r*.29]);ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.restore()}}
  api.loop((dt,now)=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;layout();if(phase==='intro'&&T>1.6)startNight();if(phase!=='intro')update(dt);
   const bgG=ctx.createLinearGradient(0,0,0,h);bgG.addColorStop(0,'#0c1330');bgG.addColorStop(1,'#1b2550');ctx.fillStyle=bgG;ctx.fillRect(0,0,w,h);
   drawRoom(now);items(now);
   for(const s of soot){s.a-=dt*.6;ctx.globalAlpha=clamp(s.a,0,1);const [sx,sy]=P(s.x,s.y,.3);ctx.fillStyle='#3a3a3a';for(let k=0;k<6;k++){ctx.beginPath();ctx.arc(sx+Math.cos(k)*G.TW*.3*(1.4-s.a),sy-Math.sin(k*1.3)*G.TW*.2*(1.4-s.a),G.TW*.12,0,6.283);ctx.fill()}ctx.globalAlpha=1}soot=soot.filter(s=>s.a>0);
   lighting(w,h,now);
   if(phase==='place')markers(now);targets();
   for(const p of poofs){p.a-=dt*2;ctx.globalAlpha=clamp(p.a,0,1);ctx.fillStyle=p.gold?'#ffe27a':'#ffffff';for(let k=0;k<9;k++){const a=k*.7;ctx.beginPath();ctx.arc(p.x+Math.cos(a)*G.TW*.38*(1.2-p.a),p.y+Math.sin(a)*G.TW*.22*(1.2-p.a)-G.TW*.1*(1-p.a),G.TW*(p.gold?.035:.055),0,6.283);ctx.fill()}ctx.globalAlpha=1}poofs=poofs.filter(p=>p.a>0);
   for(const bb of bubbles){bb.a-=dt;if(bb.a<=0)continue;const b=bb.b;if(b.hidden||b.state==='gone')continue;const [X,Y0]=P(b.x,b.y,b.z||0);const Y=Y0-G.TW*1.45;ctx.globalAlpha=clamp(bb.a*2,0,1);const fs=Math.max(13,G.TW*.24);ctx.font=`700 ${fs}px Fredoka, system-ui, sans-serif`;const tw=ctx.measureText(bb.t).width;ctx.fillStyle='rgba(255,250,240,.97)';rr(ctx,X-tw/2-fs*.5,Y-fs*.9,tw+fs,fs*1.6,fs*.6);ctx.fill();ctx.strokeStyle='#2a1a10';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#3b2414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bb.t,X,Y-fs*.1);ctx.globalAlpha=1}bubbles=bubbles.filter(b=>b.a>0);
   // during setup, show who is lurking where
   if(phase==='place'&&!banner){const ents=[...new Set(bur.map(b=>b.ent))];ents.forEach((ent,off)=>{const who=bur.filter(b=>b.ent===ent).map(b=>b.kind==='bert'?'Bert':'Lou').join(' & ');const lbl={door:'at the front door',back:'at the back door',chimney:'on the roof'}[ent];const at={door:P(-.2,7.1,2.4),back:P(3.05,-.2,2.6),chimney:P(7,0,3.2)}[ent];const fs=Math.max(12,G.TW*.2);ctx.font=`700 ${fs}px Fredoka, system-ui, sans-serif`;const t=`${who} ${who.includes('&')?'are':'is'} ${lbl}`;const tw=ctx.measureText(t).width;const cx=clamp(at[0],tw/2+fs,w-tw/2-fs);const y=Math.max(at[1]-fs,Math.min(w,h)/100*1.6+Math.max(13,Math.min(w,h)/100*2.5)*3+off*fs*1.9);const bob=Math.sin(T*3+off)*3;ctx.fillStyle='rgba(255,240,200,.96)';rr(ctx,cx-tw/2-fs*.6,y-fs*.85+bob,tw+fs*1.2,fs*1.7,fs*.6);ctx.fill();ctx.strokeStyle='#2a1a10';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#3b2414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,cx,y+bob)})}
   if(phase!=='intro')hud(w,h,u);
   if(banner){banner.a-=dt;if(banner.a<=0)banner=null;else{ctx.globalAlpha=clamp(banner.a*1.5,0,1);const by=w>h?h*.17:h*.3;text(ctx,banner.t,w/2,by,Math.max(24,u*6.5),'#fff3c4','#2a170c');if(banner.s)text(ctx,banner.s,w/2,by+Math.max(30,u*6.5),Math.max(14,u*2.8),'#ffffff','#2a170c');ctx.globalAlpha=1}}
   fx.draw(ctx,dt,u);readyGo(ctx,w,h,T);api.score(`Presents left ${presents}`)});
 }};

/* ---- swap the new games in, keeping the old ones as spares ---- */
window.SPARE_GAMES=window.SPARE_GAMES||{};SPARE_GAMES[OLD2.title]=OLD2;
[2,6].forEach(d=>{const g=GAMES[d];if(g&&!g.__new)SPARE_GAMES[g.title]=g;NEW[d].__new=true;GAMES[d]=NEW[d]});
/* doors 5 and 8 now live in games_door58.js; these first versions are kept as spares */
[5,8].forEach(d=>{SPARE_GAMES[NEW[d].title+' (first version)']=NEW[d]});
window.NEW_GAMES_EARLY=NEW;
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();
})();
