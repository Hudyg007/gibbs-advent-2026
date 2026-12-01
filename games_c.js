/* Party games: doors 3, 6, 9, 12, 15, 16, 17, 19, 20, 23, and the Christmas Eve finale (24). */
(function(){
const {rnd,pick,shuffle,el,sfx,cover,star5}=GKIT;const R=Math.random;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const css=`
.qz{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.2vmin,22px);padding:clamp(10px,3vmin,30px);text-align:center}
.qz .qn{font-size:clamp(13px,1.9vmin,17px);letter-spacing:.12em;text-transform:uppercase;color:#2f6b45;font-weight:600}
.qz .q{font-family:var(--tag);font-size:clamp(24px,5vmin,48px);line-height:1.15;color:#3b2414;max-width:24em;text-wrap:balance}
.qz .lyric{font-family:Georgia,serif;font-style:italic;font-size:clamp(22px,4.4vmin,42px);line-height:1.3;color:#3b2414;max-width:22em;text-wrap:balance}
.qz .lyric u{text-decoration:none;display:inline-block;min-width:3.5em;border-bottom:3px solid #a8232f;color:#a8232f;font-style:normal}
.qz .ans{display:flex;flex-wrap:wrap;gap:clamp(10px,2vmin,18px);justify-content:center;max-width:900px}
.qz .ans button{font:600 clamp(17px,3vmin,28px)/1.15 var(--ui);min-width:min(260px,80vw);padding:.8em 1.1em;border:0;border-radius:18px;background:#fffaf0;color:#3b2414;box-shadow:0 5px 0 #c9a868;cursor:pointer}
.qz .ans button.right{background:#2f8a4f;color:#fff;box-shadow:0 5px 0 #1d5a33}.qz .ans button.wrong{background:#c62f3a;color:#fff;box-shadow:0 5px 0 #7d1720}
.qz .ans button:disabled{cursor:default}
.qz .note{font-size:clamp(15px,2.3vmin,21px);color:#5a3a1c;min-height:1.4em;max-width:34em}
.qz .tf button{min-width:min(220px,40vw)}
.bells{display:grid;grid-template-areas:'. u .' 'l . r' '. d .';gap:clamp(4px,1vmin,10px)}
.bells button{width:clamp(80px,19vmin,170px);aspect-ratio:1;border:0;border-radius:24px;background:#fffaf0;box-shadow:0 6px 0 #c9a868;cursor:pointer;display:grid;place-items:center;transition:transform .12s,box-shadow .12s}
.bells button img{width:72%;transition:transform .12s}
.bells button.lit{transform:scale(1.08);box-shadow:0 0 0 6px #ffe27a,0 0 40px 10px rgba(255,214,90,.8)}.bells button.lit img{transform:rotate(-14deg)}
.bigword{font-family:var(--tag);font-size:clamp(34px,9vmin,96px);color:#a8232f;line-height:1;text-wrap:balance;max-width:90%}
.timer{font:600 clamp(40px,12vmin,120px)/1 var(--ui);color:#2f6b45}
.timer.low{color:#c62f3a}
.drawwrap{position:absolute;inset:0;display:flex;flex-direction:column}
.drawwrap .hold{position:relative;flex:1;min-height:0;margin:8px 12px 0}.drawwrap canvas{position:absolute;inset:0;width:100%;height:100%;background:#fffdf6;border-radius:10px;box-shadow:inset 0 0 0 3px #d9b46a;touch-action:none;cursor:crosshair}
.drawbar{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px}
.drawbar .sw{width:clamp(30px,5vmin,44px);aspect-ratio:1;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #c9a868;cursor:pointer;padding:0}
.drawbar .sw.on{box-shadow:0 0 0 4px #3b2414}
.palette{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:8px}
.palette button{width:clamp(44px,8vmin,70px);aspect-ratio:1;border:0;border-radius:14px;background:#fffaf0;box-shadow:0 3px 0 #c9a868;cursor:pointer;padding:6px}
.palette button img{width:100%}.palette button.on{box-shadow:0 0 0 4px #2f6b45}
.ctrls{display:grid;grid-template-columns:auto auto auto;gap:6px 10px;align-items:center;justify-content:center;font:600 clamp(14px,2.2vmin,20px)/1 var(--ui)}
.ctrls>button{border:0;border-radius:999px;background:#fffaf0;box-shadow:0 3px 0 #c9a868;font:700 clamp(16px,2.6vmin,24px)/1 var(--ui);width:2.2em;height:2.2em;cursor:pointer;color:#3b2414}
.ctrls span{min-width:7em;text-align:center}
.gift-wobble{width:clamp(140px,34vmin,300px)}
.gift-wobble.go{animation:wob .35s ease-in-out infinite alternate}
@keyframes wob{from{transform:rotate(-8deg) scale(1)}to{transform:rotate(8deg) scale(1.05)}}
.forfeit{background:#fffaf0;border:3px solid #e3c78a;border-radius:20px;padding:.9em 1.2em;font-size:clamp(20px,3.8vmin,36px);font-family:var(--tag);color:#3b2414;max-width:20em;box-shadow:0 8px 20px rgba(90,50,10,.2);text-wrap:balance}
.split{position:absolute;inset:0;display:flex}.split canvas{position:relative;flex:1}
`;const st=document.createElement('style');st.textContent=css;document.head.append(st);
const sparkleOn=GKIT.sparkleOn;const {img,text,title,Fx,sleigh}=GKIT;

/* ---- shared quiz ---- */
function quiz(api,qs,{lyric=false,tf=false,label='Question',done}){let k=0,right=0;const wrap=el('div','qz');api.stage.append(wrap);
  function show(){wrap.innerHTML='';const q=qs[k];api.score(`${label} ${k+1} of ${qs.length} · ${right} right`);
   wrap.append(el('div','qn',tf?'True or false?':lyric?'Finish the line':`${label} ${k+1}`));
   wrap.append(el('div',lyric?'lyric':'q',lyric?q.q.replace('___','<u>?</u>'):q.q));
   const ans=el('div','ans'+(tf?' tf':''));const opts=tf?['True','False']:shuffle(q.a);const correct=tf?(q.t?'True':'False'):q.a[0];const note=el('div','note');
   opts.forEach(o=>{const b=el('button','',o);b.type='button';b.onclick=()=>{ans.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.textContent===correct)x.classList.add('right')});
     if(o===correct){right++;sfx.good();sparkleOn(b)}else{b.classList.add('wrong');sfx.bad()}if(lyric){const u=wrap.querySelector('u');u.textContent=correct}
     note.innerHTML=(o===correct?'<b>Yes!</b> ':'<b>Not quite.</b> ')+(q.n||'');api.score(`${label} ${k+1} of ${qs.length} · ${right} right`);
     const nx=api.btn(k+1<qs.length?'Next':'See the score','green',()=>{k++;k<qs.length?show():done(right)});wrap.append(nx);setTimeout(()=>nx.focus({preventScroll:true}),50)};ans.append(b)});
   wrap.append(ans,note);setTimeout(()=>ans.firstChild.focus({preventScroll:true}),50)}
  show()}
const qstars=(r,n)=>r>=n*.8?3:r>=n*.5?2:1;

/* ===== Door 3: Thin Ice Express (steer the train across the cracking lake to the mountain pass) ===== */
GAMES[3]={title:'Thin Ice Express',type:'Steering',icon:'bell',startLabel:'All aboard!',againLabel:'Ride again',
 how:'The train has slid off its tracks onto a frozen lake, and the ice is cracking! Steer between six lanes to dodge the open water and race to the tracks in the mountain pass. It gets faster and faster. Three splashes and the ice gives way! Tap either side of the screen, swipe, or use the arrow keys.',
 start(api){const C=api.canvas(),ctx=C.ctx,fx=Fx();window.__d3=v=>{dist=v};//TESTHOOK
  const N=6,ZT=2.4,SPAWN=24,D=760,LX=l=>l-2.5;
  let crashT=9,splashTxt=null,T=0,dist=0,spd=0,slow=1,lane=2,px=LX(2),pvx=0,camX=0,hits=0,lives=3,bells=0,score=0,rows=0,nextRow=2.2,lastFree=2,state='go',endT=0,trainZ=ZT,shake=0,flash=0,dip=0,sink=0,crackClock=1,nextHeart=22,clean=0;
  const cracks=[],items=[],side=[],drops=[],puffs=[],chips=[],snow=[],herds=[],shards=[],props=[],bubbles=[];
  for(let i=0;i<26;i++)side.push({x:(R()<.5?-1:1)*rnd(3.4,8),z:rnd(3,SPAWN),seed:R()*1e4,big:R()<.3});
  for(let i=0;i<190;i++)snow.push({x:rnd(-9,9),y:rnd(0,4),z:rnd(1,26),s:rnd(.6,1.4)});
  /* ---- sounds ---- */
  const noise=(dur,v,type,freq)=>{try{const a=typeof audio==='function'&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<n;i++){const k=1-i/n;d[i]=(R()*2-1)*k*k*(type==='highpass'?(R()<.25?1:.25):1)}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}};
  const T2=(f,t,dd,v,ty)=>{try{tone(f,t,dd,v,ty)}catch(e){}};
  const snd={crack:(v=.1)=>noise(rnd(.18,.32),v,'highpass',rnd(1200,2600)),splash:()=>{noise(.55,.22,'lowpass',700);noise(.3,.08,'highpass',2500)},
   whistle:(d=.9)=>{T2(523,0,d,.05,'sine');T2(659,0,d,.04,'sine');T2(784,0,d,.03,'sine');T2(1046,.02,d*.8,.015,'triangle')},
   heart:()=>[660,880,1320].forEach((f,i)=>T2(f,i*.08,.3,.05,'triangle')),boo:()=>{T2(392,0,.5,.05,'sine');T2(330,.25,.7,.05,'sine')}};
  {const o={...snd},B=()=>window.SFXB;snd.crack=(v=.1)=>{B()&&B().play('3B',Math.min(1,v*8),.9+R()*.2)||o.crack(v)};snd.whistle=(d=.9)=>{B()&&B().play(d>1.2?'3G':'3A')||o.whistle(d)};snd.heart=()=>{B()&&B().play('3E')||o.heart()};snd.boo=()=>{B()&&B().play('3F')||o.boo()};snd.splash3=()=>B()&&B().play('3C')}
  /* ---- the ghost who rides on the tender ---- */
  const ghost={say:'',sayT:0,cool:0};const say=(t,force)=>{if(!force&&ghost.cool>0)return;ghost.say=t;ghost.sayT=2.2;ghost.cool=3.5};
  /* ---- controls: tap a side, swipe, or arrows ---- */
  const setLane=l=>{if(state!=='go')return;const n=clamp(l,0,N-1);if(n!==lane){lane=n;sfx.tick()}};
  let sx=null,swiped=false;
  api.on(C.c,'pointerdown',e=>{sx=C.pos(e)[0];swiped=false});
  api.on(C.c,'pointermove',e=>{if(sx==null)return;const x=C.pos(e)[0];if(Math.abs(x-sx)>Math.max(26,C.w*.06)){setLane(lane+Math.sign(x-sx));sx=x;swiped=true}});
  api.on(C.c,'pointerup',e=>{if(sx!=null&&!swiped)setLane(lane+(C.pos(e)[0]<C.w/2?-1:1));sx=null});
  api.on(C.c,'pointercancel',()=>{sx=null});
  api.key((e,down)=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(down&&!e.repeat)setLane(lane+(e.key==='ArrowLeft'?-1:1));return true}});
  /* ---- projection ---- */
  let w=1,h=1,hy=1,K=1,camH=1,cx=1,TY0=0,u=1;
  const P=(x,z)=>[cx+(x-camX)*K/z,hy+K*camH/z];
  const P3=(x,y,z)=>[cx+(x-camX)*K/z,hy+K*(camH-y-TY0)/z];
  const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  const lerp=(a,b,t)=>a+(b-a)*t;
  function rr(x,y,ww,hh,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+ww,y,x+ww,y+hh,r);ctx.arcTo(x+ww,y+hh,x,y+hh,r);ctx.arcTo(x,y+hh,x,y,r);ctx.arcTo(x,y,x+ww,y,r);ctx.closePath()}
  function makeCrack(l,z){const r=seeded(1+((R()*1e6)|0)),pts=[],n=16;for(let i=0;i<n;i++){const a=i/n*6.283,k=.82+r()*.22;pts.push([Math.cos(a)*.53*k,Math.sin(a)*.75*k])}
    const lines=[];for(let i=0;i<7;i++){const a=r()*6.283;let x=Math.cos(a)*.4,y=Math.sin(a)*.6;const L=[[x,y]];for(let j=0;j<4;j++){x+=Math.cos(a+(r()-.5)*1.2)*.2;y+=Math.sin(a+(r()-.5)*1.2)*.3;L.push([x,y])}lines.push(L)}
    const bits=[];for(let i=0;i<3;i++)bits.push([(r()-.5)*.5,(r()-.5)*.6,.05+r()*.07,r()*6]);
    return{l,z,pts,lines,bits,hit:false,ph:R()*6}}
  function sideLines(o){const r=seeded(1+(o.seed|0)),L=[];const n=o.big?5:3;for(let i=0;i<n;i++){let x=0,y=0;const a=r()*6.283,seg=[[0,0]];for(let j=0;j<5;j++){x+=Math.cos(a+(r()-.5)*1.4)*(o.big?.5:.3);y+=Math.sin(a+(r()-.5)*1.4)*(o.big?.5:.3);seg.push([x,y])}L.push(seg)}return L}
  side.forEach(o=>o.L=sideLines(o));
  /* a row of cracks: always leaves a reachable gap */
  function addRow(pr){rows++;const blocked=pr<.15?pick([2,2,3]):pr<.4?pick([3,3,4]):pr<.7?pick([3,4,4]):pick([4,4,5]);
    const shift=rows<3?pick([-1,1]):pick([-2,-1,-1,0,1,1,2]);let free=clamp(lastFree+shift,0,N-1);
    const open=new Set([free]);while(open.size<N-blocked){const c=clamp(free+pick([-2,-1,1,2,3,-3]),0,N-1);open.add(c)}
    const z=Math.min(SPAWN,wz-3);for(let l=0;l<N;l++)if(!open.has(l))cracks.push(makeCrack(l,z+rnd(-.25,.25)));
    if(R()<.6)items.push({l:pick([...open]),z:z+rnd(.5,2),got:false,b:R()*6,kind:'bell'});
    if(T>nextHeart&&lives<3){items.push({l:free,z:z+1.2,got:false,b:R()*6,kind:'heart'});nextHeart=T+rnd(18,26)}
    lastFree=free}
  const wallZ=()=>{const pr=clamp(dist/D,0,1);return ZT+3.4+130*Math.pow(1-pr,1.5)};
  let wz=wallZ();
  /* caribou herds standing and galloping beside the lanes */
  function addHerd(z){const sd=R()<.5?-1:1,x0=sd*rnd(3.9,4.8),n=3+((R()*3)|0),run=R()<.6,face=run?sd:(R()<.5?1:-1),H=[];
    for(let i=0;i<n;i++)H.push({dx:rnd(-.6,.6),dz:i*.7+rnd(-.15,.15),ph:R()*6,sc:rnd(.85,1.1),graze:!run&&R()<.5});herds.push({x:x0,z,run,face,H})}
  for(let i=0;i<3;i++)addHerd(6+i*(SPAWN-6)/3+rnd(0,2));
  /* ---- scenery along both banks: snowy shore, pines, ice-fishing huts, drifts, ice ridges, flags, lanterns ---- */
  const PTYPES=['pines','pines','pine','hut','drift','ridge','rock','flag','lamp','drift','pine','ridge','hut','lamp'];
  function setProp(o,z){const sd=o.sd||(R()<.5?-1:1);o.sd=sd;o.z=z;o.seed=R()*1e4;o.h=rnd(.8,1.25);o.ph=R()*6;o.col=pick(['#b8433a','#3f6f9e','#3f7a55','#c98a2e']);if(R()<.4){o.t='shore';o.x=sd*rnd(10,13)}else{o.t=pick(PTYPES);o.x=sd*(['hut','pines'].includes(o.t)?rnd(7,8.2):rnd(6.4,8.4))}return o}
  {let i=0;for(let z=1.5;z<SPAWN+2;z+=1,i++)props.push(setProp({sd:i%2?1:-1},z))} /* each bank gets one prop every 2 units, so nothing piles up */
  const W3=(x,y,z)=>[cx+(x-camX)*K/z,hy+K*(camH-y)/z];
  function pine(X,Y,s,hh){const H=hh*s;ctx.fillStyle='rgba(20,40,70,.22)';ctx.beginPath();ctx.ellipse(X+H*.12,Y,H*.3,H*.06,0,0,6.283);ctx.fill();ctx.fillStyle='#4a3020';ctx.fillRect(X-H*.035,Y-H*.16,H*.07,H*.16);
    for(let i=0;i<4;i++){const y0=Y-H*(.12+i*.2),y1=Y-H*(.48+i*.17),hw=H*(.34-i*.07);ctx.beginPath();ctx.moveTo(X-hw,y0);ctx.quadraticCurveTo(X,y0+H*.05,X+hw,y0);ctx.lineTo(X,y1);ctx.closePath();const g=ctx.createLinearGradient(X-hw,0,X+hw,0);g.addColorStop(0,'#2f6b4f');g.addColorStop(1,'#163a2c');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(10,25,20,.5)';ctx.lineWidth=Math.max(.6,H*.012);ctx.stroke();
      ctx.beginPath();ctx.moveTo(X-hw*.95,y0-H*.005);ctx.quadraticCurveTo(X-hw*.4,y0-H*.06,X,y0-H*.02);ctx.quadraticCurveTo(X+hw*.3,y0-H*.06,X+hw*.6,y0-H*.03);ctx.quadraticCurveTo(X+hw*.2,y0-H*.1,X,y1+H*.08);ctx.quadraticCurveTo(X-hw*.5,y0-H*.08,X-hw*.95,y0-H*.005);ctx.fillStyle='rgba(248,252,255,.95)';ctx.fill()}}
  function hut(o,t){const sd=o.sd,x=o.x,z=o.z,s=K/z;const q=(a,b,c)=>W3(x+a,b,z+c);const poly4=(pts,fill,st)=>{ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(st){ctx.strokeStyle=st;ctx.lineWidth=Math.max(.8,s*.012);ctx.stroke()}};const ix=-sd*.5;
    const [sx0,sy0]=W3(x,0,z);ctx.fillStyle='rgba(20,40,70,.25)';ctx.beginPath();ctx.ellipse(sx0+sd*s*.2,sy0+s*.05,s*.75,s*.14,0,0,6.283);ctx.fill();
    poly4([q(ix,0,0),q(ix,0,.8),q(ix,.8,.8),q(ix,.8,0)],'rgba(0,0,0,.25)');poly4([q(ix,0,0),q(ix,0,.8),q(ix,.8,.8),q(ix,.8,0)],o.col+'cc','rgba(30,20,15,.6)');
    poly4([q(-.5,0,0),q(.5,0,0),q(.5,.8,0),q(-.5,.8,0)],o.col,'rgba(30,20,15,.7)');ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=Math.max(.6,s*.01);for(let k=1;k<5;k++){const a=q(-.5,k*.16,0),b=q(.5,k*.16,0);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
    poly4([q(-.12,0,0),q(.12,0,0),q(.12,.5,0),q(-.12,.5,0)],'#3a2418');
    const wx=sd>0?-.32:.2;poly4([q(wx,.42,0),q(wx+.14,.42,0),q(wx+.14,.6,0),q(wx,.6,0)],'#ffd56a','#3a2418');const [gx,gy]=q(wx+.07,.51,0);ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(gx,gy,0,gx,gy,s*.45);g.addColorStop(0,'rgba(255,200,90,.35)');g.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(gx,gy,s*.45,0,6.283);ctx.fill();ctx.restore();
    poly4([q(-.58,.78,0),q(0,1.16,0),q(0,1.16,.8),q(ix*1.16,.78,.8),q(ix*1.16,.78,0)],'#f4f8ff','rgba(80,110,150,.6)');poly4([q(-.58,.78,0),q(0,1.16,0),q(.58,.78,0),q(.5,.8,0),q(0,1.06,0),q(-.5,.8,0)],'#ffffff','rgba(80,110,150,.6)');
    const [cxp,cyp]=q(sd*.22,1.0,.4);ctx.fillStyle='#3b3b42';ctx.fillRect(cxp-s*.03,cyp-s*.22,s*.06,s*.22);for(let k=0;k<3;k++){const ph=(t*.5+k/3+o.ph)%1;ctx.fillStyle=`rgba(225,230,240,${(1-ph)*.5})`;ctx.beginPath();ctx.arc(cxp+Math.sin(ph*4+o.ph)*s*.06,cyp-s*.25-ph*s*.6,s*(.05+ph*.09),0,6.283);ctx.fill()}
    const [hx,hy2]=q(-sd*.95,0,-.2);ctx.fillStyle='#1d3f63';ctx.beginPath();ctx.ellipse(hx,hy2,s*.16,s*.05,0,0,6.283);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=Math.max(.8,s*.015);ctx.stroke();ctx.strokeStyle='#6a4428';ctx.lineWidth=Math.max(1,s*.02);ctx.beginPath();ctx.moveTo(hx,hy2);ctx.lineTo(hx+sd*s*.25,hy2-s*.5);ctx.stroke();ctx.strokeStyle='rgba(240,240,240,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+sd*s*.25,hy2-s*.5);ctx.lineTo(hx+sd*s*.02,hy2-s*.02);ctx.stroke()}
  function drift(X,Y,s,r){const rx=(.5+r()*.7)*s,ry=(.16+r()*.12)*s;ctx.fillStyle='rgba(40,80,130,.18)';ctx.beginPath();ctx.ellipse(X+rx*.15,Y+ry*.15,rx*1.05,ry*.45,0,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(X-rx,Y);ctx.bezierCurveTo(X-rx*.6,Y-ry*1.2,X+rx*.2,Y-ry*1.5,X+rx,Y);ctx.closePath();const g=ctx.createLinearGradient(0,Y-ry*1.4,0,Y);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c7dbf0');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(120,160,200,.5)';ctx.lineWidth=Math.max(.6,s*.01);ctx.stroke()}
  function ridge(X,Y,s,r){const n=4+((r()*3)|0);for(let i=0;i<n;i++){const bx=X+(r()-.5)*s*1.2,hh=(.18+r()*.45)*s,bw=(.12+r()*.14)*s,lean=(r()-.5)*bw;ctx.beginPath();ctx.moveTo(bx-bw,Y+(r()-.5)*s*.05);ctx.lineTo(bx+lean,Y-hh);ctx.lineTo(bx+bw,Y);ctx.closePath();const g=ctx.createLinearGradient(bx-bw,Y-hh,bx+bw,Y);g.addColorStop(0,'rgba(235,248,255,.97)');g.addColorStop(1,'rgba(120,175,225,.95)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(60,110,165,.7)';ctx.lineWidth=Math.max(.6,s*.01);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.moveTo(bx-bw*.5,Y-hh*.4);ctx.lineTo(bx+lean*.8,Y-hh*.92);ctx.stroke()}}
  function rock(X,Y,s,r){const rw=(.3+r()*.3)*s,rh=(.2+r()*.2)*s;ctx.fillStyle='rgba(20,40,70,.22)';ctx.beginPath();ctx.ellipse(X+rw*.2,Y,rw*1.1,rh*.25,0,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(X-rw,Y);ctx.quadraticCurveTo(X-rw*1.05,Y-rh*.9,X-rw*.2,Y-rh);ctx.quadraticCurveTo(X+rw*.7,Y-rh*1.1,X+rw,Y);ctx.closePath();const g=ctx.createLinearGradient(X-rw,0,X+rw,0);g.addColorStop(0,'#7c8796');g.addColorStop(1,'#475162');ctx.fillStyle=g;ctx.fill();ctx.beginPath();ctx.moveTo(X-rw*.85,Y-rh*.55);ctx.quadraticCurveTo(X-rw*.6,Y-rh*1.05,X-rw*.1,Y-rh*1.02);ctx.quadraticCurveTo(X+rw*.6,Y-rh*1.12,X+rw*.75,Y-rh*.55);ctx.quadraticCurveTo(X,Y-rh*.75,X-rw*.85,Y-rh*.55);ctx.fillStyle='#f6faff';ctx.fill()}
  function flag(X,Y,s,t,sd){const H=1.1*s;ctx.strokeStyle='#3a2a20';ctx.lineWidth=Math.max(1,s*.03);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X,Y-H);ctx.stroke();ctx.fillStyle='#ffd84a';ctx.beginPath();ctx.arc(X,Y-H,Math.max(1.2,s*.035),0,6.283);ctx.fill();const fw=s*.42,wv=Math.sin(t*5)*s*.04;ctx.beginPath();ctx.moveTo(X,Y-H*.97);ctx.quadraticCurveTo(X-sd*fw*.5,Y-H*.9+wv,X-sd*fw,Y-H*.84+wv*1.5);ctx.quadraticCurveTo(X-sd*fw*.5,Y-H*.78-wv,X,Y-H*.7);ctx.closePath();ctx.fillStyle='#d8312f';ctx.fill();ctx.strokeStyle='rgba(60,10,10,.6)';ctx.lineWidth=Math.max(.6,s*.01);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(X,Y,s*.12,s*.035,0,0,6.283);ctx.fill()}
  function lamp(X,Y,s,t){const H=1.15*s;ctx.fillStyle='rgba(20,40,70,.22)';ctx.beginPath();ctx.ellipse(X+s*.1,Y,s*.18,s*.04,0,0,6.283);ctx.fill();ctx.strokeStyle='#2a2a30';ctx.lineWidth=Math.max(1.2,s*.04);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X,Y-H);ctx.stroke();const ly=Y-H-s*.1,fl=1+Math.sin(t*9)*.05;ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(X,ly,0,X,ly,s*.8*fl);g.addColorStop(0,'rgba(255,205,110,.55)');g.addColorStop(1,'rgba(255,205,110,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,ly,s*.8*fl,0,6.283);ctx.fill();const g2=ctx.createRadialGradient(X,Y,0,X,Y,s*.7);g2.addColorStop(0,'rgba(255,200,120,.25)');g2.addColorStop(1,'rgba(255,200,120,0)');ctx.fillStyle=g2;ctx.beginPath();ctx.ellipse(X,Y,s*.7,s*.2,0,0,6.283);ctx.fill();ctx.restore();
    ctx.fillStyle='#ffd56a';ctx.fillRect(X-s*.07,ly-s*.1,s*.14,s*.18);ctx.strokeStyle='#2a2a30';ctx.lineWidth=Math.max(.8,s*.02);ctx.strokeRect(X-s*.07,ly-s*.1,s*.14,s*.18);ctx.fillStyle='#2a2a30';ctx.beginPath();ctx.moveTo(X-s*.1,ly-s*.1);ctx.lineTo(X+s*.1,ly-s*.1);ctx.lineTo(X,ly-s*.2);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(X,ly-s*.17,s*.07,s*.03,0,0,6.283);ctx.fill()}
  function prop(o,t){if(o.z>wz-.5||o.z<.9)return;const s=K/o.z,[X,Y]=P(o.x,o.z);if(X<-s*3||X>w+s*3)return;ctx.globalAlpha=clamp((SPAWN+2-o.z)/3,0,1);const r=seeded(1+(o.seed|0));
    if(o.t==='shore'||o.t==='pines'){const n=o.t==='shore'?3+((r()*3)|0):2+((r()*2)|0),L=[];for(let i=0;i<n;i++)L.push([r()*1.8-.9,r()*.7,(.95+r()*1.3)*o.h]);L.sort((a,b)=>b[1]-a[1]);for(const [dx,dz,hh] of L){const [x2,y2]=P(o.x+dx,o.z+dz);pine(x2,y2,K/(o.z+dz),hh*(o.t==='shore'?1.5:1.1))}}
    else if(o.t==='pine')pine(X,Y,s,1.7*o.h);else if(o.t==='hut')hut(o,t);else if(o.t==='drift')drift(X,Y,s,r);else if(o.t==='ridge')ridge(X,Y,s,r);else if(o.t==='rock')rock(X,Y,s,r);else if(o.t==='flag')flag(X,Y,s,t+o.ph,o.sd);else if(o.t==='lamp')lamp(X,Y,s,t+o.ph);
    ctx.globalAlpha=1}
  function shore(){const zf=Math.min(wz-.2,SPAWN+6);for(const sd of [-1,1]){const edge=z=>sd*(8.8+Math.sin((z+dist)*.55)*.7+Math.sin((z+dist)*1.7)*.25);ctx.beginPath();let first=true;for(let z=1;z<=zf;z+=.4){const [X,Y]=P(edge(z),z);first?ctx.moveTo(X,Y):ctx.lineTo(X,Y);first=false}const [fx2,fy2]=P(sd*80,zf),[nx,ny]=P(sd*80,1);ctx.lineTo(fx2,fy2);ctx.lineTo(nx,ny);ctx.closePath();const g=ctx.createLinearGradient(0,hy,0,h);g.addColorStop(0,'#dfe9f6');g.addColorStop(1,'#f7fbff');ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='rgba(90,130,180,.55)';ctx.lineWidth=Math.max(1,u*.35);ctx.beginPath();first=true;for(let z=1;z<=zf;z+=.4){const [X,Y]=P(edge(z),z);first?ctx.moveTo(X,Y):ctx.lineTo(X,Y);first=false}ctx.stroke()}}
  /* ---- scenery painters ---- */
  function sky(t){const g=ctx.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#0b1434');g.addColorStop(.6,'#24305e');g.addColorStop(1,'#5a5f8e');ctx.fillStyle=g;ctx.fillRect(0,0,w,hy+2);
    const r=seeded(42);for(let i=0;i<90;i++){const x=r()*w,y=r()*hy*.85,tw=.5+.5*Math.sin(t*2+i);ctx.fillStyle=`rgba(255,250,230,${.25+tw*.5*r()})`;ctx.fillRect(x,y,r()<.15?2:1.2,r()<.15?2:1.2)}
    const mx=w*.82,my=hy*.3,mr=Math.min(w,h)*.045;const mg=ctx.createRadialGradient(mx,my,0,mx,my,mr*4);mg.addColorStop(0,'rgba(255,248,220,.35)');mg.addColorStop(1,'rgba(255,248,220,0)');ctx.fillStyle=mg;ctx.fillRect(mx-mr*4,my-mr*4,mr*8,mr*8);
    ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(mx,my,mr,0,6.283);ctx.fill()}
  function ice(t){const g=ctx.createLinearGradient(0,hy,0,h);g.addColorStop(0,'#b9d4ee');g.addColorStop(.25,'#8fb6dc');g.addColorStop(1,'#3f6f9e');ctx.fillStyle=g;ctx.fillRect(0,hy,w,h-hy);
    const rg=ctx.createRadialGradient(w*.82,hy+(h-hy)*.12,0,w*.82,hy+(h-hy)*.12,(h-hy)*.9);rg.addColorStop(0,'rgba(255,250,230,.22)');rg.addColorStop(1,'rgba(255,250,230,0)');ctx.fillStyle=rg;ctx.fillRect(0,hy,w,h-hy);
    for(let l=0;l<=N;l++){const x=l-3;const [x1,y1]=P(x,ZT-1),[x2,y2]=P(x,Math.min(wz,SPAWN+4));const lg=ctx.createLinearGradient(0,y1,0,y2);lg.addColorStop(0,'rgba(255,255,255,.16)');lg.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=lg;ctx.lineWidth=Math.max(1,u*.25);ctx.setLineDash([u*3,u*3]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}ctx.setLineDash([]);
    for(const o of side){if(o.z>wz-.5||o.z<3)continue;const a=clamp(1-o.z/SPAWN,0,1);ctx.strokeStyle=`rgba(30,60,100,${.28*a})`;ctx.lineWidth=Math.max(.7,K/o.z*.01);
      for(const seg of o.L){ctx.beginPath();seg.forEach(([dx,dz],i)=>{const [X,Y]=P(o.x+dx,o.z+dz*.8);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.stroke()}}}
  /* the mountains: two huge masses either side of a pass, with the tracks running through the middle */
  const MT=(()=>{const mk=(sd,seed)=>{const r=seeded(seed),pts=[[sd*.95,0],[sd*1.1,1.0],[sd*1.35,2.2],[sd*1.8,3.5]];let x=1.8,y=3.5;while(x<60){x+=.6+r()*1.6;y=clamp(y+(r()-.5)*2.6,2.6,x<6?4.3:5.5+r()*1.5);pts.push([sd*x,y])}pts.push([sd*62,0]);return pts};return{L:mk(-1,11),R:mk(1,23)}})();
  function track(zNear,zFar){const step=.5;for(let z=Math.max(zNear,.6);z<zFar;z+=step){const [a1,b1]=P(-.36,z),[a2]=P(.36,z),[a3,b3]=P(-.36,z+step*.35),[a4]=P(.36,z+step*.35);ctx.fillStyle='#5a3b22';ctx.beginPath();ctx.moveTo(a1,b1);ctx.lineTo(a2,b1);ctx.lineTo(a4,b3);ctx.lineTo(a3,b3);ctx.closePath();ctx.fill()}
    [-.27,.27].forEach(x=>{const [x1,y1]=P(x,Math.max(zNear,.6)),[x2,y2]=P(x,zFar);ctx.strokeStyle='#c8d4e2';ctx.lineWidth=Math.max(1,K/Math.max(zNear,.6)*.03);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()})}
  function mountains(t){const s=K/wz,[,yb]=P(0,wz),pr=clamp(dist/D,0,1);
    const [gx]=P(0,wz),gw=Math.max(4,K/wz*1.0);const vg=ctx.createRadialGradient(gx,hy,0,gx,hy,gw*3);vg.addColorStop(0,'rgba(255,214,140,.55)');vg.addColorStop(1,'rgba(255,214,140,0)');ctx.fillStyle=vg;ctx.fillRect(gx-gw*3,hy-gw*3,gw*6,gw*6);
    ctx.fillStyle='#dfe9f5';ctx.beginPath();const [l1]=P(-.95,wz),[r1]=P(.95,wz),[vx]=P(0,400);ctx.moveTo(l1,yb);ctx.lineTo(r1,yb);ctx.lineTo(vx,hy);ctx.closePath();ctx.fill();
    track(wz,400);
    if(pr>.82||state!=='go')track(Math.max(trainZ-1,wz-30*(state==='go'?(pr-.82)/.18:1)),wz);
    [MT.L,MT.R].forEach((pts,mi)=>{const top=Math.min(...pts.map(([x,y])=>P3(x,y,wz)[1]));const g=ctx.createLinearGradient(0,top,0,yb);g.addColorStop(0,'#5d6f96');g.addColorStop(.6,'#3a4a73');g.addColorStop(1,'#26345a');ctx.fillStyle=g;
      ctx.beginPath();pts.forEach(([x,y],i)=>{const [X,Y]=P3(x,y,wz);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fill();
      // snow caps on each peak
      ctx.fillStyle='rgba(240,247,255,.94)';for(let i=1;i<pts.length-2;i++){const [x,y]=pts[i],[ax,ay]=pts[i-1],[bx,by]=pts[i+1];if(y<ay||y<by||y<2)continue;
        const fa=Math.min(.45,.9/Math.max(.5,y-ay)),fb=Math.min(.45,.9/Math.max(.5,y-by));const A=P3(x,y,wz),B=P3(lerp(x,ax,fa),lerp(y,ay,fa),wz),Cc=P3(lerp(x,bx,fb),lerp(y,by,fb),wz);
        ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);for(let j=1;j<4;j++){const q=j/4,X=lerp(B[0],Cc[0],q),Y=lerp(B[1],Cc[1],q)+(j%2?-1:1)*s*.12;ctx.lineTo(X,Y)}ctx.lineTo(Cc[0],Cc[1]);ctx.closePath();ctx.fill()}
      ctx.strokeStyle='rgba(200,215,245,.3)';ctx.lineWidth=Math.max(1,s*.03);const r=seeded(mi?7:3);for(let i=2;i<pts.length-1;i+=2){const [x,y]=pts[i];const A=P3(x,y*.8,wz),B=P3(x+(r()-.5)*.8,y*.45,wz);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke()}
      const r2=seeded(mi?91:57);for(let i=0;i<34;i++){const sd=mi?1:-1,x=sd*(1.05+i*.55+r2()*.4),ht=.35+r2()*.4;const [X,Y]=P3(x,0,wz),hh=ht*s,ww=hh*.42;if(X<-ww||X>w+ww)continue;
        ctx.fillStyle='#1a2c33';ctx.beginPath();ctx.moveTo(X,Y-hh);ctx.lineTo(X+ww,Y);ctx.lineTo(X-ww,Y);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(240,247,255,.8)';ctx.beginPath();ctx.moveTo(X,Y-hh);ctx.lineTo(X+ww*.35,Y-hh*.6);ctx.lineTo(X-ww*.35,Y-hh*.6);ctx.closePath();ctx.fill()}});
    [-1,1].forEach(sd=>{const [X,Y]=P(sd*.9,wz);const ly=Y-s*.75;const fl=.85+.15*Math.sin(t*9+sd);const lg=ctx.createRadialGradient(X,ly,0,X,ly,s*.7);lg.addColorStop(0,`rgba(255,200,110,${.7*fl})`);lg.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=lg;ctx.fillRect(X-s*.7,ly-s*.7,s*1.4,s*1.4);ctx.fillStyle='#ffe2a0';ctx.fillRect(X-s*.035,ly-s*.05,s*.07,s*.1);ctx.fillStyle='#3b2414';ctx.fillRect(X-s*.012,ly+s*.05,s*.024,s*.7)});
    return yb}
  function crack(c,t){if(c.z>wz-.4||c.z<1.5)return;const x0=LX(c.l);const open=clamp(.6+(SPAWN-c.z)/12,.6,1),near=clamp((SPAWN-c.z)/3,0,1);ctx.globalAlpha=near;
    const pr=(dx,dz)=>P(x0+dx,c.z+dz);
    ctx.strokeStyle='rgba(20,45,80,.8)';ctx.lineWidth=Math.max(.8,K/c.z*.014);ctx.lineCap='round';ctx.lineJoin='round';
    for(const L of c.lines){ctx.beginPath();L.forEach(([dx,dz],i)=>{const [X,Y]=pr(dx*(.6+open*.4),dz);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.stroke()}
    const k=open;ctx.beginPath();c.pts.forEach(([dx,dz],i)=>{const [X,Y]=pr(dx*k,dz*k);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();
    const [,yA]=pr(0,-.7),[,yB]=pr(0,.7);const wg=ctx.createLinearGradient(0,yB,0,yA);wg.addColorStop(0,'#0c2a45');wg.addColorStop(1,'#163f63');ctx.fillStyle=wg;ctx.fill();
    ctx.strokeStyle='rgba(235,248,255,.95)';ctx.lineWidth=Math.max(1.2,K/c.z*.03);ctx.stroke();
    ctx.save();ctx.clip();const sw=K/c.z;ctx.strokeStyle='rgba(140,200,240,.35)';ctx.lineWidth=Math.max(.8,sw*.012);for(let i=0;i<3;i++){const [X,Y]=pr(Math.sin(t*1.5+c.ph+i)*.1,(i-1)*.2*k);ctx.beginPath();ctx.ellipse(X,Y,sw*.18*k,sw*.03*k,0,0,6.283);ctx.stroke()}
    ctx.fillStyle='rgba(230,245,255,.9)';for(const [bx,bz,bs,ph] of c.bits){const [X,Y]=pr(bx*k+Math.sin(t+ph)*.02,bz*k);ctx.beginPath();ctx.ellipse(X,Y,sw*bs*k,sw*bs*.45*k,ph,0,6.283);ctx.fill()}
    if(c.hit){const q=((t*1.2+c.ph)%1);ctx.strokeStyle=`rgba(255,255,255,${.5*(1-q)})`;ctx.lineWidth=2;const [X,Y]=pr(0,0);ctx.beginPath();ctx.ellipse(X,Y,sw*.35*q,sw*.12*q,0,0,6.283);ctx.stroke()}
    ctx.restore();ctx.globalAlpha=1}
  function heartPath(x,y,s){ctx.beginPath();ctx.moveTo(x,y+s*.35);ctx.bezierCurveTo(x-s*.9,y-s*.2,x-s*.45,y-s*.85,x,y-s*.4);ctx.bezierCurveTo(x+s*.45,y-s*.85,x+s*.9,y-s*.2,x,y+s*.35);ctx.closePath()}
  function pickup(o,t){if(o.got||o.z>wz-.4||o.z<.5)return;const s=K/o.z,[X,Y]=P(LX(o.l),o.z);const y=Y-s*(.38+.05*Math.sin(t*3+o.b));const col=o.kind==='heart'?'255,120,140':'255,225,120';
    const gl=ctx.createRadialGradient(X,y,0,X,y,s*.32);gl.addColorStop(0,`rgba(${col},.75)`);gl.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=gl;ctx.fillRect(X-s*.32,y-s*.32,s*.64,s*.64);
    ctx.fillStyle='rgba(20,50,90,.25)';ctx.beginPath();ctx.ellipse(X,Y,s*.12,s*.03,0,0,6.283);ctx.fill();
    if(o.kind==='heart'){ctx.fillStyle='#e8344e';heartPath(X,y,s*.2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,s*.02);ctx.stroke()}else img(ctx,'bell',X,y,s*.3,Math.sin(t*5+o.b)*.25)}
  /* caribou in profile; f = facing (1 right, -1 left) */
  function caribou(X,Y,s,f,ph,run,graze){ctx.save();ctx.translate(X,Y);ctx.scale(f*s,s);const g=run?Math.sin(ph):0,g2=run?Math.sin(ph+Math.PI):0;
    ctx.fillStyle='rgba(20,40,70,.25)';ctx.beginPath();ctx.ellipse(0,0,.62,.07,0,0,6.283);ctx.fill();
    const leg=(x,a,c)=>{ctx.strokeStyle=c;ctx.lineWidth=.07;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,-.55);ctx.lineTo(x+Math.sin(a)*.18,-.28);ctx.lineTo(x+Math.sin(a)*.12-.03,-0.02);ctx.stroke()};
    leg(-.36,g2*.6,'#4a3322');leg(.3,g*.6,'#4a3322');
    const bob=run?Math.abs(Math.sin(ph))*.05:0;ctx.translate(0,-bob);
    ctx.fillStyle='#6e4b30';ctx.beginPath();ctx.ellipse(0,-.62,.5,.21,0,0,6.283);ctx.fill();
    ctx.fillStyle='#f1e8d8';ctx.beginPath();ctx.ellipse(-.46,-.62,.08,.13,0,0,6.283);ctx.fill();ctx.fillStyle='#5a3a24';ctx.beginPath();ctx.ellipse(-.5,-.68,.05,.05,0,0,6.283);ctx.fill();
    leg(-.28,g*.6,'#5b3d27');leg(.38,g2*.6,'#5b3d27');
    const hx=graze?.62:.58,hyy=graze?-.18:-1.02;ctx.fillStyle='#efe6d4';ctx.beginPath();ctx.moveTo(.28,-.78);ctx.quadraticCurveTo(.5,-.95,hx-.02,hyy+.05);ctx.lineTo(hx+.06,hyy+.12);ctx.quadraticCurveTo(.5,-.55,.3,-.5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#7a5638';ctx.beginPath();ctx.ellipse(hx+.08,hyy+.04,.14,.07,graze?1.1:.35,0,6.283);ctx.fill();ctx.fillStyle='#2a1a10';ctx.beginPath();ctx.arc(hx+.19,hyy+(graze?.15:.08),.025,0,6.283);ctx.fill();
    ctx.strokeStyle='#e9dcc0';ctx.lineWidth=.04;ctx.beginPath();const ax=hx,ay=hyy-.03;ctx.moveTo(ax,ay);ctx.quadraticCurveTo(ax-.25,ay-.3,ax-.05,ay-.6);ctx.moveTo(ax-.12,ay-.22);ctx.lineTo(ax+.08,ay-.32);ctx.moveTo(ax-.14,ay-.42);ctx.lineTo(ax+.04,ay-.52);ctx.moveTo(ax-.18,ay-.38);ctx.lineTo(ax-.36,ay-.5);
    ctx.moveTo(ax+.03,ay);ctx.quadraticCurveTo(ax-.12,ay-.28,ax+.1,ay-.55);ctx.moveTo(ax+.02,ay-.05);ctx.lineTo(ax+.16,ay-.02);ctx.stroke();
    ctx.restore()}
  function drawHerds(t){for(const hd of herds){for(const c of hd.H){const z=hd.z+c.dz;if(z>wz-.5||z<1.2)continue;const x=hd.x+c.dx;const s=K/z*.75*c.sc,[X,Y]=P(x,z);if(X<-s*2||X>w+s*2)continue;ctx.globalAlpha=clamp((SPAWN+2-z)/3,0,1);caribou(X,Y,s,hd.face,t*9+c.ph,hd.run,c.graze);ctx.globalAlpha=1}}}
  /* ---- the locomotive, built from simple 3D shapes ---- */
  const shade=(c,k)=>`rgb(${c.map(v=>Math.round(clamp(v*k,0,255))).join(',')})`;
  function poly(pts,fill){ctx.beginPath();pts.forEach(([x,y,z],i)=>{const [X,Y]=P3(x,y,z);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  function prism(ox,sec,z0,z1,rgb,cap=true){const n=sec.length;
    for(let i=0;i<n;i++){const [ax,ay]=sec[i],[bx,by]=sec[(i+1)%n];const nx=by-ay,ny=-(bx-ax),xm=ox+(ax+bx)/2,ym=(ay+by)/2;if(nx*(camX-xm)+ny*(camH-TY0-ym)<=0)continue;const L=Math.hypot(nx,ny)||1;
      poly([[ox+ax,ay,z0],[ox+bx,by,z0],[ox+bx,by,z1],[ox+ax,ay,z1]],shade(rgb,.62+.38*(ny/L)+.08*(nx/L)))}
    if(cap)poly(sec.map(([x,y])=>[ox+x,y,z0]),shade(rgb,.92))}
  const boxS=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const oct=(r,yc,xc=0,n=14)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i/n*6.283+Math.PI/n;return[xc+Math.cos(a)*r,yc+Math.sin(a)*r]});
  const line3=(a,b,col,wd)=>{const [X1,Y1]=P3(...a),[X2,Y2]=P3(...b);ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.beginPath();ctx.moveTo(X1,Y1);ctx.lineTo(X2,Y2);ctx.stroke()};
  function wheel(x,zc,r,t,big){const pts=[];for(let i=0;i<18;i++){const a=i/18*6.283;pts.push([x,r+Math.sin(a)*r,zc+Math.cos(a)*r])}poly(pts,'#1d1d22');
    poly(pts.map(([x,y,z])=>[x,r+(y-r)*.84,zc+(z-zc)*.84]),'#a8202a');poly(pts.map(([x,y,z])=>[x,r+(y-r)*.25,zc+(z-zc)*.25]),'#e0b456');
    const lw=Math.max(.7,K/zc*.008);for(let i=0;i<(big?8:5);i++){const a=t*14+i/(big?8:5)*6.283;line3([x,r,zc],[x,r+Math.sin(a)*r*.8,zc+Math.cos(a)*r*.8],'#5a1015',lw)}}
  function train(z,t){const o=px;const c=crashT,hop=c<.16?-c/.16*.14:c<.75?Math.sin((c-.16)/.59*Math.PI)*.32-(1-(c-.16)/.59)*.14:c<1.4?Math.abs(Math.sin((c-.75)*9))*.07*(1-(c-.75)/.65):0;TY0=-dip*.04+hop+Math.sin(t*22)*.004-sink;const vis=camX-o;
    poly([[o-.4,0,z-.05],[o+.4,0,z-.05],[o+.4,0,z+2.5],[o-.4,0,z+2.5]],'rgba(10,30,60,.32)');
    const sds=[];if(vis<-.05)sds.push(-1);if(vis>.05)sds.push(1);if(!sds.length)sds.push(-1,1);
    sds.forEach(sd=>{const sx=sd*.29;[1.32,1.72,2.12].forEach(zz=>wheel(o+sx,z+zz,.14,t,1));[.17,.52].forEach(zz=>wheel(o+sx*.97,z+zz,.085,t));
      const a=t*14,rx=o+sx*1.04;line3([rx,.14+Math.sin(a)*.08,z+1.32+Math.cos(a)*.08],[rx,.14+Math.sin(a)*.08,z+2.12+Math.cos(a)*.08],'#d8dde6',Math.max(1,K/(z+1.7)*.025));
      prism(o+sd*.3,boxS(-.05,.05,.12,.26),z+2.25,z+2.5,[60,60,70]);});
    prism(o,boxS(-.31,.31,.15,.23),z+1.08,z+2.46,[160,36,44]);
    prism(o,oct(.22,.44),z+1.12,z+2.4,[38,40,50]);
    [1.32,1.62,1.92,2.22].forEach(zz=>prism(o,oct(.226,.44),z+zz,z+zz+.03,[201,154,62],false));
    sds.forEach(sd=>{line3([o+sd*.235,.32,z+1.12],[o+sd*.235,.32,z+2.38],'#e0b456',Math.max(1,K/(z+1.7)*.012))});
    prism(o,boxS(-.07,.07,.62,.72),z+1.52,z+1.66,[201,154,62]);prism(o,boxS(-.055,.055,.62,.69),z+1.86,z+1.96,[201,154,62]);
    prism(o,boxS(-.05,.05,.66,.76),z+1.74,z+1.8,[230,190,90]);
    prism(o,boxS(-.06,.06,.6,.9),z+2.12,z+2.24,[34,34,40]);prism(o,boxS(-.09,.09,.88,.95),z+2.09,z+2.27,[50,50,58]);
    prism(o,boxS(-.06,.06,.62,.74),z+2.34,z+2.42,[60,60,68]);
    prism(o,boxS(-.3,.3,.48,.88),z+.78,z+1.14,[150,28,36]);
    sds.forEach(sd=>{const x=o+sd*.301;poly([[x,.62,z+.85],[x,.8,z+.85],[x,.8,z+1.06],[x,.62,z+1.06]],'#ffd88a')});
    const wl=.8+.2*Math.sin(t*7);[-1,1].forEach(sd=>{const x0=o+sd*.06,x1=o+sd*.24;poly([[x0,.63,z+.779],[x1,.63,z+.779],[x1,.8,z+.779],[x0,.8,z+.779]],`rgb(255,${205+wl*30},${130+wl*40})`);
      line3([(x0+x1)/2,.63,z+.778],[(x0+x1)/2,.8,z+.778],'#7a1a20',Math.max(1,K/z*.008))});
    prism(o,[[-.36,.88],[.36,.88],[.36,.91],[.2,.97],[0,.99],[-.2,.97],[-.36,.91]],z+.72,z+1.18,[60,22,26]);
    prism(o,boxS(-.32,.32,.08,.52),z,z+.74,[168,34,44]);
    prism(o,boxS(-.335,.335,.5,.54),z-.01,z+.75,[201,154,62]);
    prism(o,[[-.28,.54],[.28,.54],[.22,.62],[.05,.68],[-.12,.66],[-.24,.61]],z+.06,z+.68,[28,28,34]);
    [[-.12,.64,.3],[.1,.65,.45],[.0,.67,.2],[.18,.6,.6]].forEach(([x,y,zz])=>{const [X,Y]=P3(o+x,y,z+zz);ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.ellipse(X,Y,K/(z+zz)*.07,K/(z+zz)*.022,0,0,6.283);ctx.fill()});
    const [X0,Yt]=P3(o-.32,.5,z),[X1,Yb]=P3(o+.32,.08,z);const W=X1-X0,H=Yb-Yt,mx=(X0+X1)/2;
    ctx.strokeStyle='#e0b456';ctx.lineWidth=Math.max(1.2,W*.016);rr(X0+W*.07,Yt+H*.1,W*.86,H*.62,W*.03);ctx.stroke();
    ctx.fillStyle='rgba(255,230,170,.7)';for(let i=0;i<9;i++){ctx.beginPath();ctx.arc(X0+W*(.1+i*.1),Yt+H*.05,Math.max(.8,W*.008),0,6.283);ctx.fill()}
    ctx.strokeStyle='#d8c08a';ctx.lineWidth=Math.max(1,W*.012);[-1,1].forEach(sd=>{const lx=mx+sd*W*.45;ctx.beginPath();ctx.moveTo(lx,Yt+H*.08);ctx.lineTo(lx,Yb-H*.2);ctx.stroke()});
    ctx.beginPath();for(let i=0;i<4;i++){const ly=Yt+H*(.78+i*.06);ctx.moveTo(mx+W*.2,ly);ctx.lineTo(mx+W*.3,ly)}ctx.moveTo(mx+W*.2,Yt+H*.74);ctx.lineTo(mx+W*.2,Yb);ctx.moveTo(mx+W*.3,Yt+H*.74);ctx.lineTo(mx+W*.3,Yb);ctx.stroke();
    ctx.fillStyle='#1d3d2a';rr(mx-W*.12,Yt+H*.64,W*.24,H*.12,W*.015);ctx.fill();ctx.fillStyle='#f5d98a';ctx.font=`600 ${Math.max(6,H*.09)}px Fredoka, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('No. 24',mx,Yt+H*.705);
    const wr=W*.1,wy=Yt+H*.37;ctx.lineWidth=Math.max(3,W*.05);ctx.strokeStyle='#1f5a34';ctx.beginPath();ctx.arc(mx,wy,wr,0,6.283);ctx.stroke();ctx.strokeStyle='#2f7a48';ctx.lineWidth*=.45;ctx.beginPath();ctx.arc(mx,wy,wr,0,6.283);ctx.stroke();
    ctx.fillStyle='#d42a36';for(let i=0;i<6;i++){const a=i*1.05+.3;ctx.beginPath();ctx.arc(mx+Math.cos(a)*wr,wy+Math.sin(a)*wr,Math.max(1.5,W*.016),0,6.283);ctx.fill()}
    ctx.beginPath();ctx.moveTo(mx,wy+wr);ctx.lineTo(mx-W*.05,wy+wr+W*.06);ctx.lineTo(mx-W*.015,wy+wr+W*.06);ctx.lineTo(mx,wy+wr+W*.02);ctx.lineTo(mx+W*.015,wy+wr+W*.06);ctx.lineTo(mx+W*.05,wy+wr+W*.06);ctx.closePath();ctx.fill();
    [-1,1].forEach(sd=>{const lx=mx+sd*W*.36,ly=Yt+H*.2;const g=ctx.createRadialGradient(lx,ly,0,lx,ly,W*.14);g.addColorStop(0,'rgba(255,90,70,.85)');g.addColorStop(1,'rgba(255,90,70,0)');ctx.fillStyle=g;ctx.fillRect(lx-W*.14,ly-W*.14,W*.28,W*.28);ctx.fillStyle='#ffd0c0';ctx.beginPath();ctx.arc(lx,ly,Math.max(1.5,W*.026),0,6.283);ctx.fill()});
    ctx.fillStyle='#141418';ctx.fillRect(X0-W*.03,Yb-H*.2,W*1.06,H*.17);ctx.fillStyle='#b8282f';ctx.fillRect(X0-W*.01,Yb-H*.18,W*1.02,H*.05);
    [-1,1].forEach(sd=>{ctx.fillStyle='#3a3a44';ctx.beginPath();ctx.arc(mx+sd*W*.3,Yb-H*.1,W*.05,0,6.283);ctx.fill();ctx.fillStyle='#55555f';ctx.beginPath();ctx.arc(mx+sd*W*.3,Yb-H*.1,W*.03,0,6.283);ctx.fill()});
    ctx.fillStyle='#2a2a30';ctx.fillRect(mx-W*.04,Yb-H*.16,W*.08,H*.1);
    const out={gpos:P3(o+.1,.66,z+.32),gs:K/(z+.32)};TY0=0;return out}
  /* the roof rider: a scruffy, see-through drifter who lives on top of the train. Original design. */
  function drawGhost(X,Y,s,t){ctx.save();ctx.translate(X,Y-s*.01*Math.sin(t*1.6));const S=s*.34;const fl=.78+.1*Math.sin(t*2.3)+.04*Math.sin(t*13);
    const glow=ctx.createRadialGradient(0,-S*.7,0,0,-S*.7,S*1.5);glow.addColorStop(0,'rgba(170,225,255,.38)');glow.addColorStop(1,'rgba(170,225,255,0)');ctx.fillStyle=glow;ctx.fillRect(-S*1.6,-S*2.3,S*3.2,S*3.2);
    ctx.globalAlpha=fl;ctx.lineJoin='round';ctx.lineCap='round';const ink='rgba(40,60,90,.55)';
    const P=(f,col,lw)=>{ctx.fillStyle=col;ctx.beginPath();f();ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=lw||S*.025;ctx.stroke()};
    /* dangling legs, one swinging, with worn boots */
    const sw=Math.sin(t*1.8)*.18;[[-.16,0],[.14,sw]].forEach(([lx,a])=>{ctx.save();ctx.translate(S*lx,-S*.05);ctx.rotate(a);P(()=>ctx.roundRect(-S*.08,0,S*.16,S*.42,S*.05),'rgba(120,128,150,.9)');P(()=>ctx.ellipse(S*.04,S*.45,S*.13,S*.07,0,0,6.283),'rgba(70,62,64,.95)');ctx.restore()});
    /* long patched coat, sitting hunched */
    P(()=>{ctx.moveTo(-S*.42,0);ctx.quadraticCurveTo(-S*.5,-S*.55,-S*.28,-S*.95);ctx.lineTo(S*.28,-S*.95);ctx.quadraticCurveTo(S*.5,-S*.55,S*.44,0);for(let i=0;i<5;i++){const xx=S*.44-i*S*.172;ctx.lineTo(xx-S*.06,S*(.06+.05*((i*7)%3)));ctx.lineTo(xx-S*.172,0)}ctx.closePath()},'rgba(118,104,98,.92)');
    P(()=>ctx.rect(-S*.32,-S*.42,S*.16,S*.14),'rgba(150,120,90,.95)');P(()=>ctx.rect(S*.14,-S*.2,S*.14,S*.12),'rgba(96,110,120,.95)');
    ctx.strokeStyle='rgba(230,215,190,.8)';ctx.lineWidth=S*.012;ctx.setLineDash([S*.025,S*.025]);ctx.strokeRect(-S*.32,-S*.42,S*.16,S*.14);ctx.strokeRect(S*.14,-S*.2,S*.14,S*.12);ctx.setLineDash([]);
    /* ragged scarf */
    P(()=>{ctx.moveTo(-S*.26,-S*.98);ctx.quadraticCurveTo(0,-S*.86,S*.26,-S*.98);ctx.lineTo(S*.24,-S*.86);ctx.quadraticCurveTo(0,-S*.76,-S*.24,-S*.86);ctx.closePath()},'rgba(150,70,64,.95)');
    const sf=Math.sin(t*4)*S*.06;P(()=>{ctx.moveTo(-S*.2,-S*.9);ctx.quadraticCurveTo(-S*.55,-S*.82+sf,-S*.85,-S*.95+sf*1.5);ctx.lineTo(-S*.8,-S*.85+sf*1.5);ctx.lineTo(-S*.88,-S*.82+sf*1.6);ctx.quadraticCurveTo(-S*.5,-S*.7+sf,-S*.18,-S*.8);ctx.closePath()},'rgba(150,70,64,.9)');
    /* arm holding a steaming tin cup */
    P(()=>{ctx.moveTo(S*.22,-S*.85);ctx.quadraticCurveTo(S*.5,-S*.6,S*.36,-S*.45);ctx.lineTo(S*.24,-S*.5);ctx.quadraticCurveTo(S*.32,-S*.62,S*.12,-S*.78);ctx.closePath()},'rgba(110,98,94,.95)');
    P(()=>ctx.roundRect(S*.3,-S*.62,S*.15,S*.15,S*.02),'rgba(170,178,190,.95)');ctx.strokeStyle='rgba(170,178,190,.95)';ctx.lineWidth=S*.03;ctx.beginPath();ctx.arc(S*.47,-S*.55,S*.04,-1.5,1.5);ctx.stroke();
    for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;ctx.strokeStyle=`rgba(240,248,255,${.6*(1-p)})`;ctx.lineWidth=S*.025;ctx.beginPath();ctx.moveTo(S*.37+i*S*.03,-S*.64-p*S*.4);ctx.quadraticCurveTo(S*.43+Math.sin(t*3+i)*S*.05,-S*.7-p*S*.4,S*.38,-S*.78-p*S*.4);ctx.stroke()}
    /* gaunt head: long face, stubbly jaw, scraggly beard */
    P(()=>ctx.ellipse(0,-S*1.2,S*.2,S*.25,0,0,6.283),'rgba(222,232,240,.97)');
    P(()=>{ctx.moveTo(-S*.19,-S*1.15);ctx.quadraticCurveTo(-S*.2,-S*.92,-S*.06,-S*.86);for(let i=0;i<5;i++)ctx.lineTo(-S*.06+i*S*.03+S*.015,-S*(.8+.04*(i%2)));ctx.lineTo(S*.08,-S*.86);ctx.quadraticCurveTo(S*.2,-S*.92,S*.19,-S*1.15);ctx.quadraticCurveTo(0,-S*1.06,-S*.19,-S*1.15);ctx.closePath()},'rgba(150,158,170,.95)');
    ctx.fillStyle='rgba(90,98,112,.6)';for(let i=0;i<14;i++){const a=i/14*Math.PI,r=S*.17;ctx.fillRect(Math.cos(a+Math.PI)*r*-1-S*.005,-S*1.1+Math.sin(a)*S*.12,S*.012,S*.012)}
    P(()=>ctx.ellipse(S*.01,-S*1.17,S*.04,S*.05,.2,0,6.283),'rgba(225,190,195,.95)',S*.015);
    ctx.fillStyle='#22324e';ctx.beginPath();ctx.ellipse(-S*.08,-S*1.25,S*.025,S*.02,0,0,6.283);ctx.ellipse(S*.08,-S*1.25,S*.025,S*.02,0,0,6.283);ctx.fill();
    ctx.strokeStyle='#22324e';ctx.lineWidth=S*.022;ctx.beginPath();ctx.moveTo(-S*.13,-S*1.31);ctx.lineTo(-S*.03,-S*1.29);ctx.moveTo(S*.13,-S*1.31);ctx.lineTo(S*.03,-S*1.28);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-S*.07,-S*1.06);ctx.quadraticCurveTo(S*.0,-S*1.02,S*.08,-S*1.08);ctx.stroke();
    /* battered, dented hat with a stitched hole */
    P(()=>ctx.ellipse(0,-S*1.38,S*.3,S*.06,-.12,0,6.283),'rgba(70,66,74,.97)');
    P(()=>{ctx.moveTo(-S*.18,-S*1.38);ctx.lineTo(-S*.16,-S*1.62);ctx.quadraticCurveTo(-S*.04,-S*1.56,S*.02,-S*1.66);ctx.quadraticCurveTo(S*.1,-S*1.6,S*.17,-S*1.64);ctx.lineTo(S*.19,-S*1.4);ctx.closePath()},'rgba(78,74,84,.97)');
    ctx.fillStyle='rgba(150,120,90,.9)';ctx.fillRect(-S*.17,-S*1.45,S*.36,S*.04);ctx.strokeStyle='rgba(230,215,190,.8)';ctx.lineWidth=S*.012;ctx.beginPath();ctx.moveTo(S*.06,-S*1.58);ctx.lineTo(S*.12,-S*1.52);ctx.moveTo(S*.12,-S*1.58);ctx.lineTo(S*.06,-S*1.52);ctx.stroke();
    ctx.restore();
    if(ghost.sayT>0){const a=clamp(ghost.sayT*3,0,1),fs=Math.max(12,Math.min(24,u*2.6));ctx.save();ctx.globalAlpha=a;ctx.font=`600 ${fs}px Fredoka, sans-serif`;const tw=ctx.measureText(ghost.say).width,bw=tw+fs*1.2,bx=clamp(X-bw*.3,8,w-bw-8),by=Y-S*1.75;
      ctx.fillStyle='#fffaf0';rr(bx,by-fs*1.6,bw,fs*1.6,fs*.5);ctx.fill();const tx=clamp(X,bx+fs,bx+bw-fs);ctx.beginPath();ctx.moveTo(tx-fs*.3,by-1);ctx.lineTo(tx+fs*.3,by-1);ctx.lineTo(X,by+fs*.6);ctx.closePath();ctx.fill();
      ctx.fillStyle='#3b2414';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(ghost.say,bx+fs*.6,by-fs*.8);ctx.restore()}}
  /* ---- main loop ---- */
  say('Hold on tight, everyone!',true);
  api.loop((dt,now)=>{w=C.w;h=C.h;cx=w/2;const port=w<h;hy=h*(port?.27:.2);u=Math.min(w,h)/100;
   K=(port?.27:Math.min(.158,(h*.93-hy)/2.6/w))*w*ZT;camH=(h*(port?.9:.93)-hy)*ZT/K;T+=dt;
   const pr=clamp(dist/D,0,1);
   if(state==='go'){const base=T<1.8?0:(5.5+10*Math.pow(pr,1.1))*Math.min(1,(T-1.8)/1.2);slow=Math.min(1,slow+dt*.6);spd=base*slow}
   else if(state==='arrive')spd=Math.max(4,spd*(1-dt*.5));else if(state==='sunk')spd=Math.max(0,spd-dt*8);else spd=0;
   const dz=spd*dt;dist+=dz;if(state==='go'&&T>1.8){score+=dz*2;clean+=dt}
   if(state==='go'&&T>1.8&&!snd.started){snd.started=1;snd.whistle(1.1)}
   for(const o of side){o.z-=dz;if(o.z<.5){o.z+=SPAWN;o.x=(R()<.5?-1:1)*rnd(3.4,8);o.seed=R()*1e4;o.big=R()<.3+pr*.4;o.L=sideLines(o)}}
   for(const o of props){o.z-=dz;if(o.z<.8)setProp(o,o.z+SPAWN+1.5)}
   for(const f of snow){f.z-=dz;f.y-=dt*.55;f.x+=Math.sin(now*.7+f.s*5)*dt*.2;if(f.z<.4||f.y<0){f.z=rnd(8,26);f.y=rnd(1.5,4.5);f.x=camX+rnd(-9,9)}}
   for(const hd of herds){hd.z-=dz;if(hd.run)hd.z+=dt*3.2;}
   for(let i=herds.length-1;i>=0;i--)if(herds[i].z<-1)herds.splice(i,1);
   if(herds.length<4&&wz>SPAWN&&R()<dt*.4){const z=SPAWN+rnd(0,3);if(!herds.some(o=>Math.abs(o.z-z)<5))addHerd(z)}
   for(const c of cracks)c.z-=dz;for(const o of items)o.z-=dz;
   if(state==='go')wz=wallZ();
   if(state==='go'&&T>1.8){nextRow-=dt;if(nextRow<=0&&wz>13){addRow(pr);nextRow=lerp(1.75,.72,Math.pow(pr,.9))}
    crackClock-=dt;if(crackClock<=0){crackClock=rnd(.8,2.4)*(1-pr*.5);snd.crack(.05+pr*.05)}}
   const tgt=state==='go'?LX(lane):state==='sunk'?px:0;const ov=px;px+=(tgt-px)*Math.min(1,dt*(state==='go'?11:2.5));pvx=(px-ov)/Math.max(dt,1e-3);
   camX+=(px*(port?.85:.12)-camX)*Math.min(1,dt*4);
   if(state==='go')for(const c of cracks)if(!c.hit&&c.z<=ZT+2.2&&c.z>ZT+1.0&&Math.abs(px-LX(c.l))<.6){c.hit=true;hits++;lives--;clean=0;slow=.6;shake=.7;flash=.35;dip=1;crashT=0;if(!snd.splash3()){snd.splash();sfx.bad();T2(140,0,.25,.07,'sawtooth');setTimeout(()=>noise(.35,.12,'highpass',3000),120)}
     const [X,Y]=P(px,ZT+1.6),sc=K/ZT;for(let i=0;i<60;i++)drops.push({x:X+rnd(-1,1)*sc*.35,y:Y-rnd(0,sc*.15),vx:rnd(-1,1)*u*38,vy:-rnd(40,95)*u,t:0,r:rnd(.5,1.4)*u});
     for(let i=0;i<16;i++)shards.push({x:X+rnd(-1,1)*sc*.3,y:Y-rnd(0,sc*.1),vx:rnd(-1,1)*u*34,vy:-rnd(35,80)*u,rot:R()*6,vr:rnd(-12,12),sz:rnd(.8,2.2)*u,t:0,pts:[0,1,2,3,4].map(k=>[Math.cos(k*1.26+R()*.5)*rnd(.6,1.1),Math.sin(k*1.26+R()*.5)*rnd(.6,1.1)])});
     for(let i=0;i<8;i++)puffs.push({x:px+rnd(-.3,.3),y:rnd(.3,.9),z:trainZ+rnd(1.6,2.4),r:rnd(.12,.22),t:0,vx:rnd(-.4,.4)});splashTxt={x:X,y:Y-sc*1.05,t:0};
     if(lives<=0){state='sunk';endT=0;say('Oh no! The ice gave way!',true);snd.boo()}else say(lives===1?'Careful! One more splash and we sink!':pick(['Whoa! That was cold!','Brrr! Watch the cracks!','Splash! Steer, steer!']),true);break}
   if(state==='go')for(const o of items)if(!o.got&&o.z<=ZT+2.2&&o.z>ZT+1.0&&Math.abs(px-LX(o.l))<.6){o.got=true;const [X,Y]=P(LX(o.l),o.z);
     if(o.kind==='heart'){lives=Math.min(3,lives+1);snd.heart();fx.add(X,Y-K/o.z*.5,'+1 life','#ff9fb0');say('A spare life!',true)}else{bells++;score+=50;fx.add(X,Y-K/o.z*.5,'+50','#ffe27a');if(!(window.SFXB&&SFXB.play('3D')))sfx.good()}}
   for(let i=cracks.length-1;i>=0;i--)if(cracks[i].z<.3)cracks.splice(i,1);for(let i=items.length-1;i>=0;i--)if(items[i].z<.3)items.splice(i,1);
   if(state==='go'){if(clean>12){clean=0;score+=100;fx.add(w/2,h*.3,'Smooth driving! +100','#bfe8ff');say(pick(['Nice steering!','You’re a natural!','Full steam ahead!']))}
     if(pr>.5&&pr-dz/D<=.5)say('Halfway there! It’s getting faster!',true);if(pr>.85&&pr-dz/D<=.85)say('I see the tracks! Almost there!',true)}
   if(state==='go'&&dist>=D){state='arrive';endT=0;snd.whistle(1.4);say('We made it! Back on the tracks!',true);score+=lives*250}
   if(state==='arrive'){endT+=dt;if(endT>.5)trainZ+=dt*(2.2+endT*1.6);if(R()<dt*6)snd.crack(.09);if(trainZ>wz+7){state='done';endT=0}}
   if(state==='sunk'){endT+=dt;sink=endT<.35?endT*.25:Math.min(1.7,.09+Math.pow(endT-.35,1.6)*.45);if(R()<dt*14)bubbles.push({x:px+rnd(-.5,.5),z:trainZ+rnd(.4,2),y:0,t:0,r:rnd(.03,.08)});if(endT>.5&&endT-dt<=.5)say('Glub glub! Abandon train!',true);if(endT>3.4&&endT-dt<=3.4)api.end({stars:0,title:'The ice gave way!',text:`Your train made it <b>${Math.round(pr*100)}%</b> of the way across the lake. Score: <b>${Math.round(score)}</b>. Have another go and see if you can reach the mountain pass!`})}
   if(state==='done'){endT+=dt;if(endT>2.2&&endT-dt<=2.2)api.end({stars:lives,title:lives===3?'Not a single splash!':'Safe in the mountains!',text:`You reached the mountain pass with a score of <b>${Math.round(score)}</b> and rang <b>${bells}</b> golden bell${bells===1?'':'s'}. Can you beat it?`})}
   crashT+=dt;ghost.sayT=Math.max(0,ghost.sayT-dt);ghost.cool=Math.max(0,ghost.cool-dt);shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);dip=Math.max(0,dip-dt*2.5);
   // ---- draw ----
   ctx.save();if(shake>0)ctx.translate(rnd(-1,1)*shake*u*2,rnd(-1,1)*shake*u*2);
   sky(now);ice(now);
   const beyond=trainZ>wz-.3;let tinfo=null;
   const drawTrain=()=>{const [bx0,by0]=P3(px,0,trainZ);ctx.save();const rot=clamp(-pvx*.04,-.1,.1)+(shake>0?Math.sin(T*40)*shake*.05:0)+(crashT<1.3?Math.sin(crashT*16)*.16*(1-crashT/1.3):0)+(state==='sunk'?Math.min(.38,endT*.16):0);ctx.translate(bx0,by0);ctx.rotate(rot);ctx.translate(-bx0,-by0);
     if(state==='sunk'){const [,wy]=P(px,trainZ);ctx.beginPath();ctx.rect(-w,-h,w*3,h+wy+K/trainZ*.02);ctx.clip()}tinfo=train(trainZ,now);ctx.restore()};
   if(beyond)drawTrain();
   mountains(now);
   shore();
   props.slice().sort((a,b)=>b.z-a.z).forEach(o=>prop(o,now));
   drawHerds(now);
   cracks.slice().sort((a,b)=>b.z-a.z).forEach(c=>crack(c,now));
   items.filter(o=>o.z>trainZ+1.2).sort((a,b)=>b.z-a.z).forEach(o=>pickup(o,now));
   if(state==='sunk'){const k=clamp(endT/.6,0,1),R0=.2+k*.95,zc=trainZ+1.1,r3=seeded(9);ctx.beginPath();for(let i=0;i<=20;i++){const a=i/20*6.283,j=.82+r3()*.3,[X,Y]=P(px+Math.cos(a)*R0*j*.75,zc+Math.sin(a)*R0*j*1.2);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.closePath();const g=ctx.createLinearGradient(0,P(0,zc+R0)[1],0,P(0,zc-R0)[1]);g.addColorStop(0,'#0b2742');g.addColorStop(1,'#1d4f7a');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(240,250,255,.95)';ctx.lineWidth=Math.max(2,u*.6);ctx.stroke();
     for(let i=0;i<9;i++){const a=i/9*6.283+.4,bx=px+Math.cos(a)*R0*.62,bz=zc+Math.sin(a)*R0*.95,rad=.16+r3()*.14,bob=Math.sin(now*3+i)*.02;const pts=[];for(let k=0;k<5;k++){const aa=k/5*6.283+r3()*.8;pts.push(W3(bx+Math.cos(aa)*rad,bob,bz+Math.sin(aa)*rad*1.3))}const th=Math.max(2,K/bz*.04);ctx.beginPath();pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]+th):ctx.moveTo(q[0],q[1]+th));ctx.closePath();ctx.fillStyle='#7fa9cf';ctx.fill();ctx.beginPath();pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle='#eaf5fd';ctx.fill();ctx.strokeStyle='rgba(60,105,150,.8)';ctx.lineWidth=1.2;ctx.stroke()}}
   if(!beyond)drawTrain();
   if(tinfo&&!beyond){const up=state==='sunk'?Math.max(0,endT-.3)*K/trainZ*.32:0;if(state==='sunk')ctx.globalAlpha=clamp(1.3-endT*.3,0,1);drawGhost(tinfo.gpos[0],tinfo.gpos[1]-up,tinfo.gs,now);ctx.globalAlpha=1}
   for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.t+=dt;b.y+=dt*.5;if(b.t>1.2){bubbles.splice(i,1);continue}const [X,Y]=W3(b.x,b.y,b.z),rr2=K/b.z*b.r*(1+b.t);ctx.strokeStyle=`rgba(230,245,255,${1-b.t/1.2})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(X,Y,rr2,0,6.283);ctx.stroke()}
   if(crashT<.7){const [X,Y]=P(px,ZT+1.6),sc=K/ZT,k=crashT/.7;ctx.lineCap='round';for(let j=0;j<11;j++){const a=-Math.PI/2+(j-5)*.24,L=sc*(.55+.35*Math.sin(j*2.1))*Math.sin(k*Math.PI);const ex=X+Math.cos(a)*L*.9,ey=Y+Math.sin(a)*L;ctx.strokeStyle=`rgba(200,232,255,${.85*(1-k)})`;ctx.lineWidth=u*(1.6-k);ctx.beginPath();ctx.moveTo(X+(j-5)*sc*.03,Y);ctx.quadraticCurveTo(X+Math.cos(a)*L*.4,Y+Math.sin(a)*L*1.05,ex,ey);ctx.stroke();ctx.fillStyle=`rgba(235,248,255,${1-k})`;ctx.beginPath();ctx.arc(ex,ey,u*.9,0,6.283);ctx.fill()}}
   items.filter(o=>o.z<=trainZ+1.2).forEach(o=>pickup(o,now));
   if(state==='sunk'){const [X,Y]=P(px,trainZ+1);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;for(let i=0;i<3;i++){const q=(endT*.8+i/3)%1;ctx.beginPath();ctx.ellipse(X,Y,K/trainZ*(.4+q*.8),K/trainZ*(.1+q*.2),0,0,6.283);ctx.stroke()}}
   if(state!=='done'&&R()<dt*16)puffs.push({x:px+rnd(-.02,.02),y:.95,z:trainZ+2.18,r:.05,t:0,vx:rnd(-.08,.08)});
   for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;p.x+=p.vx*dt;p.y+=dt*.45;p.z-=spd*dt*.22;p.r+=dt*.17;const a=Math.max(0,.45-p.t*.3);if(a<=0||p.z<trainZ+.3){puffs.splice(i,1);continue}const [X,Y]=P3(p.x,p.y,p.z),rp=K/p.z*p.r;ctx.fillStyle=`rgba(205,212,228,${a})`;ctx.beginPath();ctx.arc(X,Y,rp,0,6.283);ctx.fill()}
   if(Math.abs(pvx)>.5&&state==='go'){const [X,Y]=P(px,trainZ+.3);for(let i=0;i<2;i++)chips.push({x:X-Math.sign(pvx)*K/trainZ*.3,y:Y,vx:-Math.sign(pvx)*rnd(10,30)*u,vy:-rnd(5,18)*u,t:0})}
   for(let i=chips.length-1;i>=0;i--){const p=chips[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*u*dt;if(p.t>.5){chips.splice(i,1);continue}ctx.fillStyle=`rgba(255,255,255,${.9-p.t*1.8})`;ctx.fillRect(p.x,p.y,u*.6,u*.6)}
   for(let i=shards.length-1;i>=0;i--){const p=shards[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*u*dt;p.rot+=p.vr*dt;if(p.t>1.3){shards.splice(i,1);continue}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=clamp(1.3-p.t,0,1);ctx.beginPath();p.pts.forEach(([a,b],k)=>k?ctx.lineTo(a*p.sz,b*p.sz):ctx.moveTo(a*p.sz,b*p.sz));ctx.closePath();ctx.fillStyle='#e9f6ff';ctx.fill();ctx.strokeStyle='#6a9ccc';ctx.lineWidth=1;ctx.stroke();ctx.restore();ctx.globalAlpha=1}
   for(let i=drops.length-1;i>=0;i--){const p=drops[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*u*dt;if(p.t>.9){drops.splice(i,1);continue}ctx.fillStyle=`rgba(190,225,250,${1-p.t})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
   if(state==='arrive'||state==='done'){const k=clamp(state==='done'?1:endT/2.2,0,1);const r2=seeded(77);ctx.lineCap='round';ctx.lineJoin='round';
     for(let i=0;i<9;i++){const sx0=w*(i/8);let x=sx0,y=h;const pts=[[x,y]];const ang=-Math.PI/2+(sx0/w-.5)*-1.2;for(let j=0;j<7;j++){const L=(h-hy)*.11*(1-j*.08);x+=Math.cos(ang+(r2()-.5)*1.3)*L;y+=Math.sin(ang+(r2()-.5)*.5)*L;pts.push([x,y])}
       const seg=pts.slice(0,Math.min(pts.length,Math.max(1,Math.floor(k*pts.length*1.1))));ctx.strokeStyle='#0c2a45';ctx.lineWidth=u*(2.4-i%3*.5);ctx.beginPath();seg.forEach(([X,Y],j)=>j?ctx.lineTo(X,Y):ctx.moveTo(X,Y));ctx.stroke();
       ctx.strokeStyle='rgba(240,250,255,.95)';ctx.lineWidth=u*.45;ctx.beginPath();seg.forEach(([X,Y],j)=>j?ctx.lineTo(X+u*.9,Y):ctx.moveTo(X+u*.9,Y));ctx.stroke()}}
   if(splashTxt){splashTxt.t+=dt;const st=splashTxt.t;if(st>1)splashTxt=null;else{const sc=Math.min(1,st*6)*(1+Math.max(0,.2-st))*u;ctx.save();ctx.translate(splashTxt.x,splashTxt.y-st*u*4);ctx.rotate(-.08);ctx.globalAlpha=clamp((1-st)*2.5,0,1);ctx.beginPath();for(let k=0;k<20;k++){const a=k/20*6.283,rad=(k%2?7:10.5)*sc*1.3;ctx.lineTo(Math.cos(a)*rad*1.6,Math.sin(a)*rad)}ctx.closePath();ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='#1f5f9f';ctx.lineWidth=3;ctx.stroke();ctx.font=`900 ${sc*5.2}px Fredoka, system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=sc*.9;ctx.strokeStyle='#0f3a66';ctx.strokeText('SPLASH!',0,sc*.3);ctx.fillStyle='#4fb0ff';ctx.fillText('SPLASH!',0,sc*.3);ctx.restore();ctx.globalAlpha=1}}
   ctx.fillStyle='rgba(255,255,255,.85)';for(const f of snow){if(f.z<.5)continue;const [X,Y]=P3(f.x,f.y,f.z);if(X<0||X>w||Y<0||Y>h)continue;const r=Math.max(.6,K/f.z*.012*f.s);ctx.globalAlpha=clamp(f.z/3,0,1)*clamp((26-f.z)/4,0,1);ctx.beginPath();ctx.arc(X,Y,r,0,6.283);ctx.fill()}ctx.globalAlpha=1;
   if(flash>0){ctx.fillStyle=`rgba(200,235,255,${flash*.8})`;ctx.fillRect(-20,-20,w+40,h+40)}
   ctx.restore();
   for(let i=0;i<3;i++){ctx.fillStyle=i<lives?'#e8344e':'rgba(255,255,255,.25)';heartPath(u*4+i*u*5,u*4.2,u*2.4);ctx.fill();if(i<lives){ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}}
   if(state==='go'||state==='arrive'){const bw=Math.min(w*.5,460),bx=(w-bw)/2,by=u*4;ctx.fillStyle='rgba(10,20,45,.55)';rr(bx-u*1.5,by-u*1.6,bw+u*3,u*3.2,u*1.6);ctx.fill();ctx.fillStyle='#9fd0f5';rr(bx,by-u*.5,Math.max(u,bw*pr),u,u*.5);ctx.fill();
     img(ctx,'bell',bx+bw*pr,by,u*4);if(w>520)text(ctx,'Mountains',bx+bw+u*1.2,by,u*2.3,'#fff3c4','#3b2414','left')}
   fx.draw(ctx,dt,u);
   if(T<1.8)title(ctx,T<1.1?'Ready…':'Go!',w,h*.55,T<1.1?1:1-(T-1.1)/.7);
   if(T>1.8&&T<6&&state==='go'){ctx.globalAlpha=clamp(6-T,0,1);text(ctx,w<700?'Tap left or right to steer':'Tap a side, swipe, or use ← → to steer',w/2,h*.14,u*3.2);ctx.globalAlpha=1}
   if(state==='done')title(ctx,'Phew! Safe!',w,h*.7,Math.min(1,endT*2));
   api.score(`Score ${Math.round(score)}`)});
 }};

/* ===== Door 6: Finish the Carol ===== */
GAMES[6]={title:'Finish the Carol',type:'Party',icon:'bell',how:'A line from a Christmas carol is missing its last word. Sing the line together and pick the word that finishes it. Extra points for singing loudly (we can’t check, but still).',
 start(api){const Q=[
  {q:'Jingle bells, jingle bells, jingle all the ___',a:['way','day','sleigh']},
  {q:'Dashing through the snow, in a one-horse open ___',a:['sleigh','sled','car']},
  {q:'Deck the halls with boughs of ___',a:['holly','tinsel','berries']},
  {q:'We wish you a merry Christmas and a happy ___',a:['New Year','birthday','holiday']},
  {q:'Silent night, holy night, all is calm, all is ___',a:['bright','white','night']},
  {q:'O Christmas tree, O Christmas tree, how lovely are thy ___',a:['branches','candles','presents']},
  {q:'Joy to the world, the Lord is ___',a:['come','here','home']},
  {q:'Up on the housetop reindeer pause, out jumps good old Santa ___',a:['Claus','Paws','Cause']},
  {q:'Here we come a-wassailing among the leaves so ___',a:['green','brown','bright']},
  {q:'God rest ye merry, gentlemen, let nothing you ___',a:['dismay','delay','display']}].map(x=>({...x,n:'Now sing the whole line!'}));
  quiz(api,Q,{lyric:true,label:'Carol',done:r=>api.end({stars:qstars(r,10),title:'What a choir!',text:`You finished <b>${r} out of 10</b> carols correctly.`})})}};

/* ===== Door 15: True or False ===== */
GAMES[15]={title:'True or False?',type:'Party',icon:'snowflake',how:'Ten surprising statements about Christmas and winter. Some are true, some are fibs. Vote with a show of hands, then tap your answer!',
 start(api){const Q=[
  {q:'In North America, reindeer are also called caribou.',t:true,n:'Same animal, two names.'},
  {q:'Penguins live at the North Pole.',t:false,n:'Penguins live in the south, so Santa never sees one.'},
  {q:'Almost every snowflake has six sides.',t:true,n:'It’s because of the way water freezes.'},
  {q:'In Australia, Christmas happens in summer.',t:true,n:'Lots of Australians have a Christmas barbecue at the beach!'},
  {q:'“Jingle Bells” was first written for Thanksgiving.',t:true,n:'It only became a Christmas song later.'},
  {q:'Mistletoe is a type of fish.',t:false,n:'It’s a plant that grows on trees.'},
  {q:'Some of the first fake Christmas trees were made of goose feathers dyed green.',t:true,n:'That was in Germany, more than 100 years ago.'},
  {q:'Reindeer can’t swim.',t:false,n:'They are great swimmers and can cross big rivers.'},
  {q:'The song “The Twelve Days of Christmas” starts with a partridge in a pear tree.',t:true,n:'And ends with twelve drummers drumming.'},
  {q:'Candy canes were invented in the year 2000.',t:false,n:'They’re more than 300 years old.'}];
  quiz(api,Q,{tf:true,label:'Statement',done:r=>api.end({stars:qstars(r,10),title:r>=8?'Fib finders!':'Well played!',text:`You spotted <b>${r} out of 10</b> correctly.`})})}};

/* ---- shared secret word game (charades and drawing) ---- */
function secretRounds(api,words,{verb,draw}){let k=0,got=0;const order=shuffle(words);const wrap=el('div','qz');api.stage.append(wrap);
  function ready(){wrap.innerHTML='';api.score(`Guessed ${got} · Round ${k+1}`);
   wrap.append(el('div','qn',`Round ${k+1}`),el('div','q',`Pick someone to ${verb}. Everyone else, look away!`));
   const b=api.btn('Show me the word','',()=>reveal());const f=api.btn('Finish game','ghost small',()=>api.end({stars:got>=6?3:got>=3?2:got>0?1:0,title:'What a performance!',text:`Your family guessed <b>${got}</b> ${got===1?'word':'words'}.`}));
   const row=el('div','grow');row.append(b,f);wrap.append(row);setTimeout(()=>b.focus({preventScroll:true}),50)}
  function reveal(){wrap.innerHTML='';const w=order[k%order.length];wrap.append(el('div','qn','Your word is'),el('div','bigword',w),el('div','note','Remember it, then press Start. The word will hide.'));
   const b=api.btn('Start the timer','green',()=>go(w));wrap.append(b);setTimeout(()=>b.focus({preventScroll:true}),50)}
  function go(w){wrap.innerHTML='';let t=60;let stop;const tm=el('div','timer','60');
   const finish=(ok)=>{stop&&stop();if(ok){got++;sfx.good()}wrap.innerHTML='';wrap.append(el('div','qn',ok?'Got it!':'Time’s up!'),el('div','note','The word was'),el('div','bigword',w));k++;const n=api.btn('Next round','green',ready);wrap.append(n);setTimeout(()=>n.focus({preventScroll:true}),50);api.score(`Guessed ${got} · Round ${k+1}`)};
   const row=el('div','grow');row.append(api.btn('We got it!','green',()=>finish(true)),api.btn('Skip','ghost',()=>finish(false)));
   if(draw){const dw=el('div','drawwrap');const hold=el('div','hold');const cv=el('canvas');hold.append(cv);const bar=el('div','drawbar');dw.append(hold,bar);wrap.replaceWith(dw);api.stage.append(wrap);wrap.style.display='none';
    const ctx=cv.getContext('2d');let col='#3b2414',down=false,lx=0,ly=0;const fitc=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);const old=cv.width?ctx.getImageData(0,0,cv.width,cv.height):null;cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineCap='round';ctx.lineJoin='round';old&&ctx.putImageData(old,0,0)};requestAnimationFrame(fitc);
    const P=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    api.on(cv,'pointerdown',e=>{down=true;cv.setPointerCapture(e.pointerId);[lx,ly]=P(e);ctx.fillStyle=col;ctx.beginPath();ctx.arc(lx,ly,3,0,6.283);ctx.fill()});
    api.on(cv,'pointermove',e=>{if(!down)return;const [x,y]=P(e);ctx.strokeStyle=col;ctx.lineWidth=col==='#fffdf6'?28:6;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke();lx=x;ly=y});
    api.on(cv,'pointerup',()=>down=false);
    ['#3b2414','#c62f3a','#2f8a4f','#3e7fd0','#e8a21a','#fffdf6'].forEach((c,i)=>{const s=el('button','sw'+(i?'':' on'));s.type='button';s.style.background=c;s.setAttribute('aria-label',i===5?'Eraser':'Colour');s.onclick=()=>{col=c;bar.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===s))};bar.append(s)});
    bar.append(api.btn('Clear','ghost small',()=>ctx.clearRect(0,0,cv.width,cv.height)));bar.append(tm);tm.style.fontSize='clamp(24px,5vmin,44px)';bar.append(...row.children);
    const fin=finish;const finish2=ok=>{dw.remove();wrap.style.display='';fin(ok)};bar.querySelectorAll('.gbtn.green,.gbtn.ghost:not(.small)').forEach(b=>{const lbl=b.textContent;b.onclick=()=>finish2(lbl.startsWith('We'))});
    stop=api.loop(dt=>{t-=dt;tm.textContent=Math.ceil(Math.max(0,t));tm.classList.toggle('low',t<10);if(t<=0){finish2(false);return false}});return}
   wrap.append(el('div','qn',verb==='act'?'Act it out! No talking!':''),tm,row);setTimeout(()=>row.firstChild.focus({preventScroll:true}),50);
   stop=api.loop(dt=>{const before=Math.ceil(t);t-=dt;tm.textContent=Math.ceil(Math.max(0,t));tm.classList.toggle('low',t<10);if(t<10&&Math.ceil(t)!==before)sfx.tick();if(t<=0){finish(false);return false}})}
  ready()}

/* ===== Door 9: Christmas Charades ===== */
GAMES[9]={title:'Christmas Charades',type:'Party',icon:'gingerbread',how:'One person secretly looks at a word, then acts it out with no talking while everyone else guesses. You have 60 seconds per word. Take turns!',
 start(api){secretRounds(api,['Building a snowman','Santa stuck in a chimney','Reindeer flying','Wrapping a present','Ice skating','Eating too many cookies','Decorating the tree','A snowball fight','An elf making toys','Opening presents','Sledding down a hill','Singing carols','A penguin waddling','Hanging a stocking','Making a snow angel','A grumpy snowman melting','Hot chocolate that is too hot','Untangling the Christmas lights'],{verb:'act'})}};

/* ===== Door 20: Draw and Guess ===== */
GAMES[20]={title:'Draw It!',type:'Party',icon:'candle',how:'One person peeks at a secret word, then draws it on the screen while everyone else guesses. No letters or numbers allowed! 60 seconds each.',
 start(api){secretRounds(api,['Snowman','Candy cane','Star','Present','Reindeer','Christmas tree','Stocking','Bell','Elf hat','Igloo','Penguin','Gingerbread man','Sleigh','Mittens','Cookie','Snowflake','Polar bear','Fireplace'],{verb:'draw',draw:true})}};

/* ===== Door 12: The Elf Says (memory bells) ===== */
GAMES[12]={title:'The Elf Says',type:'Memory',icon:'bell',how:'Watch and listen as the bells ring in a pattern, then tap them back in the same order. Each round adds one more bell. Work together to remember it! (Arrow keys work too.)',
 start(api){const B=[{f:523,h:0,k:'ArrowUp'},{f:659,h:-48,k:'ArrowRight'},{f:784,h:80,k:'ArrowLeft'},{f:1047,h:175,k:'ArrowDown'}];
  const wrap=el('div','qz');const msg=el('div','q','Watch the bells…');msg.style.fontSize='clamp(20px,4vmin,40px)';const grid=el('div','bells');wrap.append(msg,grid);api.stage.append(wrap);
  const AREA={ArrowUp:'u',ArrowRight:'r',ArrowLeft:'l',ArrowDown:'d'};const btns=B.map((b,i)=>{const x=el('button','',`<img alt="" src="${ICON('bell')}" style="filter:hue-rotate(${b.h}deg) saturate(${i?1.4:1})">`);x.type='button';x.style.gridArea=AREA[b.k];x.setAttribute('aria-label','Bell '+(i+1));x.onclick=()=>press(i);grid.append(x);return x});
  const order=[0,1,2,3];
  let seq=[pick(order),pick(order)],pos=0,input=false,lives=1,best=0;
  const ring=(i,dur=420)=>{btns[i].classList.add('lit');sfx.note(B[i].f,.45);api.later(()=>btns[i].classList.remove('lit'),dur)};
  function playSeq(){input=false;msg.textContent='Watch the bells…';api.score(`Round ${seq.length-1} · Best ${best}`);const gapMs=Math.max(380,700-seq.length*25);seq.forEach((b,i)=>api.later(()=>ring(b,gapMs*.7),700+i*gapMs));api.later(()=>{input=true;pos=0;msg.textContent='Your turn!'},700+seq.length*gapMs)}
  function press(i){if(!input)return;ring(i,250);if(i===seq[pos]){pos++;if(pos===seq.length){input=false;best=seq.length;msg.textContent=pick(['Brilliant!','Perfect!','Ho ho ho!','Spot on!']);sfx.good();seq.push(pick(order));api.later(playSeq,900)}}
   else{input=false;sfx.bad();if(lives>0){lives--;msg.textContent='Oops! Watch again, one more try…';api.later(playSeq,1300)}else{msg.textContent='Oh no!';api.later(()=>api.end({stars:best>=8?3:best>=5?2:best>0?1:0,title:best>=8?'Memory masters!':'Good remembering!',text:`Your longest bell pattern was <b>${best}</b> bells long.`}),1100)}}}
  api.key((e,down)=>{const i=B.findIndex(b=>b.k===e.key);if(i<0)return false;if(down)press(i);return true});
  playSeq()}};

/* ===== Door 16: Reindeer Race ===== */
const DEER=[['Biscuit','#c62f3a'],['Twinkle','#3e7fd0'],['Pudding','#e8a21a'],['Sprout','#2f8a4f'],['Maple','#8a4ac9']];
function runner(ctx,x,y,s,t,col,ph,still){const gal=still?0:Math.sin(t*14+ph);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#4a2a12';ctx.lineCap='round';ctx.lineWidth=2.6;
  [[-9,1],[-6,-1],[7,1],[10,-1]].forEach(([lx,d])=>{ctx.beginPath();ctx.moveTo(lx,4);ctx.lineTo(lx+gal*d*6,14);ctx.stroke()});
  ctx.fillStyle='#93613a';ctx.beginPath();ctx.ellipse(0,0,14,7,0,0,6.283);ctx.fill();ctx.fillStyle='#e9dcc6';ctx.beginPath();ctx.ellipse(-13,-2,3,2.4,0,0,6.283);ctx.fill();
  ctx.fillStyle='#93613a';ctx.beginPath();ctx.moveTo(9,-3);ctx.quadraticCurveTo(14,-11,16,-13);ctx.lineTo(20,-10);ctx.quadraticCurveTo(15,-4,12,2);ctx.fill();ctx.beginPath();ctx.ellipse(20,-12,5.5,3.8,.3,0,6.283);ctx.fill();
  ctx.fillStyle='#2a1d14';ctx.beginPath();ctx.arc(20,-13.5,1,0,6.283);ctx.fill();ctx.fillStyle='#3b2414';ctx.beginPath();ctx.arc(25,-10.5,1.6,0,6.283);ctx.fill();
  ctx.strokeStyle='#5b3416';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(18,-15);ctx.lineTo(15,-23);ctx.moveTo(16.4,-19);ctx.lineTo(20,-22);ctx.moveTo(15.6,-21);ctx.lineTo(12,-23);ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(12,-4,4,6,.6,0,6.283);ctx.fill();ctx.fillRect(7,0,3,8);ctx.restore()}
GAMES[16]={title:'Reindeer Race',type:'Party',icon:'reindeer',startLabel:'Pick your reindeer',againLabel:'Race again',
 how:'Five reindeer are racing to the North Pole! Everyone picks a reindeer (say it out loud!), then press Go and cheer. Anything can happen…',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('northpole.jpg');let T=0,state='pick',racers=DEER.map(([n,c],i)=>({n,c,x:0,v:0,wait:0,ph:R()*6,note:''})),winner=null,bubble=null,fin=0;
  const ui=el('div','gcenter');ui.style.justifyContent='flex-end';ui.style.pointerEvents='none';api.stage.append(ui);
  const goBtn=api.btn('Go!','green',()=>{if(state!=='pick')return;state='race';goBtn.remove();sfx.note(784,.3);api.later(()=>sfx.note(1047,.5),300)});goBtn.style.pointerEvents='auto';ui.append(goBtn);setTimeout(()=>goBtn.focus({preventScroll:true}),50);
  const EVENTS=[n=>`${n} stopped for a carrot snack!`,n=>`${n} is showing off!`,n=>`${n} slipped on the ice!`,n=>`${n} got distracted by a snowflake!`,n=>`${n} found a shortcut!`];
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;cover(ctx,bg,w,h,.5,.75,.18);
   const top=h*.2,lane=(h*.74)/DEER.length,startX=Math.max(w*.16,u*22),endX=w*.88;
   ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(0,top-lane*.1,w,lane*DEER.length+lane*.1);
   // finish line
   for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#2a1d14':'#fff';ctx.fillRect(endX,top+i*(lane*DEER.length/14),u*1.6,lane*DEER.length/14)}
   racers.forEach((r,i)=>{const y=top+lane*(i+.62);ctx.strokeStyle='rgba(90,60,30,.25)';ctx.setLineDash([u*2,u*2]);ctx.beginPath();ctx.moveTo(0,top+lane*(i+1));ctx.lineTo(w,top+lane*(i+1));ctx.stroke();ctx.setLineDash([]);
    if(state==='race'){if(r.wait>0){r.wait-=dt}else{r.v+=(rnd(.05,.09)-r.v)*dt*2;if(R()<dt*.25){const e=(R()*EVENTS.length)|0;bubble={i,t:0,s:EVENTS[e](r.n)};if(e===0||e===2||e===3)r.wait=rnd(.6,1.2);else r.v+=.06}}
     if(r.wait<=0)r.x=Math.min(1,r.x+r.v*dt);if(r.x>=1&&!winner){winner=r;state='done';sfx.win()}}
    const px=startX+(endX-startX)*r.x;runner(ctx,px,y,clamp(lane/42,.8,2.6),T,r.c,r.ph,state!=='race'||r.wait>0);
    text(ctx,r.n,u*2,top+lane*(i+.25),clamp(lane*.26,12,26),r.c,'#fff','left')});
   if(bubble){bubble.t+=dt;const y=top+lane*(bubble.i+.15);ctx.globalAlpha=Math.max(0,1-Math.max(0,bubble.t-1.6));text(ctx,bubble.s,w/2,top-lane*.35,clamp(u*3.6,14,30));ctx.globalAlpha=1;if(bubble.t>2.6)bubble=null}
   if(state==='pick')text(ctx,'Everyone pick a reindeer!',w/2,top-lane*.35,clamp(u*4.2,16,36));
   if(state==='done'){fin+=dt;title(ctx,`${winner.n} wins!`,w,h*.9,Math.min(1,fin*2));if(fin>2.2&&fin-dt<=2.2)api.end({stars:3,title:`${winner.n} wins the race!`,text:`Whoever picked ${winner.n}, you’re the champion. Everyone else: there’s always a rematch!`})}});
 }};

/* ===== Door 17: Decorate the Tree ===== */
GAMES[17]={title:'Decorate the Tree',type:'Creative',icon:'tree',startLabel:'Start decorating',
 how:'A bare tree is waiting in the forest. Pick a decoration, then tap the tree to hang it. Take turns adding one each, then switch on the lights!',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('forest.jpg');C.c.style.bottom='auto';
  const bar=el('div','palette');bar.style.cssText+='position:absolute;left:0;right:0;bottom:0;background:linear-gradient(rgba(248,238,212,0),rgba(248,238,212,.95) 30%)';api.stage.append(bar);
  const items=[['ornament',0],['ornament',200],['ornament',100],['bell',0],['star',0],['candy',0],['gingerbread',0],['snowflake',0],['holly',0]];let sel=0,decos=[],lights=false,T=0,topStar=false;
  items.forEach(([n,h],i)=>{const b=el('button',i?'':'on',`<img alt="${n}" src="${ICON(n)}" style="filter:hue-rotate(${h}deg)">`);b.type='button';b.onclick=()=>{sel=i;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};bar.append(b)});
  const ctrl=el('div','grow');ctrl.style.cssText='position:absolute;right:12px;top:10px;flex-direction:column;align-items:flex-end;gap:8px';api.stage.append(ctrl);
  ctrl.append(api.btn('Lights on','green small',e=>{lights=!lights;e.currentTarget.textContent=lights?'Lights off':'Lights on';sfx.good()}),api.btn('Undo','ghost small',()=>decos.pop()),api.btn('Surprise me','ghost small',()=>{for(let i=0;i<6;i++){const g=geo();const t=R(),y=g.top+g.H*(.2+t*.62),hw=g.W*(.08+t*.38);decos.push({x:(g.cx+(R()*2-1)*hw-g.cx)/g.W,y:(y-g.top)/g.H,i:(R()*items.length)|0,r:rnd(-.3,.3)})}sfx.pop()}),api.btn('All done!','small',()=>api.end({stars:3,title:'What a beautiful tree!',text:`You hung <b>${decos.length}</b> decorations. Take a photo of the screen to remember it!`})));
  const geo=()=>{const w=C.w,h=C.h,H=h*.82,W=Math.min(w*.62,H*.8);return{cx:w*.45,top:h*.04,H,W}};
  const inside=(x,y,g)=>{const t=(y-g.top)/g.H;if(t<.08||t>.86)return false;const hw=g.W*(.06+(t-.08)/.78*.46);return Math.abs(x-g.cx)<hw};
  api.on(C.c,'pointerdown',e=>{const [x,y]=C.pos(e),g=geo();if(!inside(x,y,g)){sfx.bad();return}decos.push({x:(x-g.cx)/g.W,y:(y-g.top)/g.H,i:sel,r:rnd(-.25,.25),t:0});sfx.pop()});
  api.key((e,down)=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement===document.body){return false}return false});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100,g=geo();T+=dt;cover(ctx,bg,w,h,.5,.5,lights?.55:.3);GKIT.drawTreeBare(ctx,g.cx,g.top,g.H,g.W);
   if(lights){for(let i=0;i<40;i++){const k=i/40,y=g.top+g.H*(.14+k*.7),hw=g.W*(.05+k*.42),x=g.cx+Math.sin(i*2.4)*hw*.9;const on=.5+.5*Math.sin(T*3+i*1.7);const col=['255,215,106','255,122,122','143,208,255','182,255,154'][i%4];const r=u*.7;const gl=ctx.createRadialGradient(x,y,0,x,y,r*5);gl.addColorStop(0,`rgba(${col},${.6*on})`);gl.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=gl;ctx.fillRect(x-r*5,y-r*5,r*10,r*10);ctx.fillStyle=`rgba(${col},${.5+on*.5})`;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()}
    ctx.fillStyle='#f5c94a';star5(ctx,g.cx,g.top+g.H*.04,g.W*.07);ctx.fill()}
   decos.forEach(d=>{d.t=(d.t||0)+dt;const s=u*8*Math.min(1,d.t*6);const [n,hh]=items[d.i];ctx.save();if(hh)ctx.filter=`hue-rotate(${hh}deg)`;img(ctx,n,g.cx+d.x*g.W,g.top+d.y*g.H,s,d.r+Math.sin(T*2+d.x*9)*.05);ctx.restore()});
   if(!decos.length)text(ctx,'Tap the tree to hang a decoration',g.cx,g.top+g.H+u*3,clamp(u*3.4,14,28))});
 }};

/* ===== Door 19: Build a Silly Snowman ===== */
GAMES[19]={title:'Build a Silly Snowman',type:'Creative',icon:'snowman',startLabel:'Start building',
 how:'Choose a hat, eyes, nose, arms and scarf to build the silliest snowman in the village. Then give him a name! Everyone gets a turn to change one thing.',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('day.jpg');
  const OPT={Hat:['Top hat','Santa hat','Bobble hat','Flowerpot','Crown','Bucket'],Eyes:['Coal','Googly','Sleepy','Sunglasses','Starry'],Nose:['Carrot','Long carrot','Button','Cherry'],Mouth:['Smile','Big grin','Surprised','Whistling'],Arms:['Sticks','Waving','Mittens','Broom'],Scarf:['Red','Green','Blue','Stripy','Bow tie']};
  const keys=Object.keys(OPT);const pickd={};keys.forEach(k=>pickd[k]=0);let T=0,name='',wob=0;
  const panel=el('div','ctrls');panel.style.cssText+='position:absolute;right:clamp(8px,3vw,40px);top:50%;transform:translateY(-50%);background:rgba(255,250,238,.92);padding:14px;border-radius:18px;box-shadow:0 6px 18px rgba(80,40,10,.25)';api.stage.append(panel);
  keys.forEach(k=>{const l=el('button','','‹'),v=el('span'),r=el('button','','›');l.type=r.type='button';l.setAttribute('aria-label','Previous '+k);r.setAttribute('aria-label','Next '+k);const upd=()=>{v.innerHTML=`<small style="display:block;color:#8a6a40;font-size:.75em">${k}</small>${OPT[k][pickd[k]]}`};upd();
   l.onclick=()=>{pickd[k]=(pickd[k]+OPT[k].length-1)%OPT[k].length;upd();wob=1;sfx.pop()};r.onclick=()=>{pickd[k]=(pickd[k]+1)%OPT[k].length;upd();wob=1;sfx.pop()};panel.append(l,v,r);v.upd=upd});
  const row=el('div');row.style.cssText='grid-column:1/-1;margin-top:6px;display:grid;gap:8px';panel.append(row);
  const NA=['Sir','Captain','Little','Big','Professor','Lady','Mister','Auntie'],NB=['Frosty','Flurry','Chilly','Snowball','Icicle','Sleet','Puddles','Blizzard'],NC=['McSnowpants','Von Carrot','the Magnificent','Coldbottom','Sparkles','Shiverton','the Wobbly','Frostington'];
  row.append(api.btn('Surprise me!','ghost small',()=>{keys.forEach(k=>pickd[k]=(R()*OPT[k].length)|0);panel.querySelectorAll('span').forEach(s=>s.upd&&s.upd());wob=1;sfx.good()}),api.btn('Pick a name!','green small',()=>{name=`${pick(NA)} ${pick(NB)} ${pick(NC)}`;sfx.good()}),api.btn('All done!','small',()=>api.end({stars:3,title:name||'What a snowman!',text:name?`Meet <b>${name}</b>, the newest member of the village.`:'He’s the coolest snowman in the village. (Sorry.)'})));
  const lay=()=>{const port=C.h>C.w;panel.style.top=port?'auto':'50%';panel.style.bottom=port?'8px':'auto';panel.style.transform=port?'none':'translateY(-50%)';panel.style.right=port?'50%':'clamp(8px,3vw,40px)';if(port)panel.style.transform='translateX(50%) scale(.9)';panel.style.transformOrigin='bottom center'};lay();api.on(window,'resize',lay);
  api.loop(dt=>{const w=C.w,h=C.h,port=h>w;T+=dt;wob=Math.max(0,wob-dt*2);cover(ctx,bg,w,h,.3,.8,.05);
   const cx=port?w/2:w*.33,base=port?h*.55:h*.92,S=port?Math.min(w*.5,h*.3):Math.min(h*.62,w*.42);const sq=1+Math.sin(T*10)*.04*wob;
   const r1=S*.26,r2=S*.19,r3=S*.14;const y1=base-r1,y2=y1-r1-r2*.75,y3=y2-r2-r3*.7;
   const ball=(x,y,r)=>{const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c3d3e8');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,r*sq,r/sq,0,0,6.283);ctx.fill()};
   ctx.fillStyle='rgba(60,80,120,.18)';ctx.beginPath();ctx.ellipse(cx,base,r1*1.2,r1*.22,0,0,6.283);ctx.fill();
   const arms=OPT.Arms[pickd.Arms];const wave=arms==='Waving'?Math.sin(T*6)*.4:0;ctx.strokeStyle='#5a3214';ctx.lineWidth=S*.018;ctx.lineCap='round';
   const arm=(sgn,ang)=>{const x0=cx+sgn*r2*.85,y0=y2;const x1=x0+sgn*Math.cos(ang)*S*.3,y1_=y0-Math.sin(ang)*S*.3;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1_);ctx.moveTo(x0+(x1-x0)*.7,y0+(y1_-y0)*.7);ctx.lineTo(x0+(x1-x0)*.7+sgn*S*.05,y0+(y1_-y0)*.7-S*.06);ctx.stroke();
    if(arms==='Mittens')img(ctx,'mitten',x1,y1_,S*.12,sgn>0?.4:-.4);if(arms==='Broom'&&sgn>0){ctx.save();ctx.translate(x1,y1_);ctx.rotate(-.3);ctx.fillStyle='#d9a54a';ctx.beginPath();ctx.moveTo(-S*.03,-S*.02);ctx.lineTo(S*.03,-S*.02);ctx.lineTo(S*.07,-S*.16);ctx.lineTo(-S*.07,-S*.16);ctx.fill();ctx.restore()}};
   arm(-1,.35);arm(1,arms==='Waving'?.9+wave:.35);
   ball(cx,y1,r1);ball(cx,y2,r2);ball(cx,y3,r3);
   ctx.fillStyle='#2b2420';[0,1,2].forEach(i=>{ctx.beginPath();ctx.arc(cx,y2-r2*.35+i*r2*.38,S*.013,0,6.283);ctx.fill()});
   // scarf
   const sc=OPT.Scarf[pickd.Scarf];const scol={Red:'#c62f3a',Green:'#2f7a4a',Blue:'#3e7fd0',Stripy:'#c62f3a'}[sc];const ny=y3+r3*.85;
   if(sc==='Bow tie'){ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(cx,ny);ctx.lineTo(cx-S*.07,ny-S*.035);ctx.lineTo(cx-S*.07,ny+S*.035);ctx.closePath();ctx.moveTo(cx,ny);ctx.lineTo(cx+S*.07,ny-S*.035);ctx.lineTo(cx+S*.07,ny+S*.035);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(cx,ny,S*.018,0,6.283);ctx.fill()}
   else{ctx.fillStyle=scol;ctx.beginPath();ctx.ellipse(cx,ny,r3*1.02,S*.03,0,0,6.283);ctx.fill();ctx.save();ctx.translate(cx+r3*.5,ny);ctx.rotate(.15+Math.sin(T*2)*.08);ctx.fillRect(0,0,S*.05,S*.16);if(sc==='Stripy'){ctx.fillStyle='#fff';for(let i=0;i<3;i++)ctx.fillRect(0,S*(.02+i*.05),S*.05,S*.02)}ctx.restore();if(sc==='Stripy'){ctx.fillStyle='#fff';for(let i=-2;i<=2;i++)ctx.fillRect(cx+i*r3*.4-S*.01,ny-S*.03,S*.02,S*.06)}}
   // face
   const ey=y3-r3*.15,ex=r3*.38;const eyes=OPT.Eyes[pickd.Eyes];
   if(eyes==='Coal'){ctx.fillStyle='#2b2420';[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(cx+s*ex,ey,S*.016,0,6.283);ctx.fill()})}
   if(eyes==='Googly'){[-1,1].forEach(s=>{ctx.fillStyle='#fff';ctx.strokeStyle='#2b2420';ctx.lineWidth=S*.006;ctx.beginPath();ctx.arc(cx+s*ex,ey,S*.035,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#2b2420';ctx.beginPath();ctx.arc(cx+s*ex+Math.sin(T*3+s)*S*.015,ey+Math.cos(T*4)*S*.012,S*.016,0,6.283);ctx.fill()})}
   if(eyes==='Sleepy'){ctx.strokeStyle='#2b2420';ctx.lineWidth=S*.01;[-1,1].forEach(s=>{ctx.beginPath();ctx.arc(cx+s*ex,ey,S*.022,.2,Math.PI-.2);ctx.stroke()});if(Math.sin(T)>0)text(ctx,'z',cx+r3*1.1,y3-r3*.9-(T%1)*S*.05,S*.06)}
   if(eyes==='Sunglasses'){ctx.fillStyle='#1a1a22';[-1,1].forEach(s=>{ctx.beginPath();ctx.roundRect(cx+s*ex-S*.045,ey-S*.025,S*.09,S*.05,S*.015);ctx.fill()});ctx.fillRect(cx-ex+S*.04,ey-S*.012,(ex-S*.04)*2,S*.008);ctx.fillStyle='rgba(255,255,255,.5)';[-1,1].forEach(s=>ctx.fillRect(cx+s*ex-S*.03,ey-S*.015,S*.02,S*.008))}
   if(eyes==='Starry'){ctx.fillStyle='#f5c94a';[-1,1].forEach(s=>{star5(ctx,cx+s*ex,ey,S*.03*(1+.15*Math.sin(T*5)));ctx.fill()})}
   const nose=OPT.Nose[pickd.Nose];const nyy=y3+r3*.12;
   if(nose.includes('arrot')){const L=nose==='Long carrot'?S*.28:S*.1;ctx.fillStyle='#ef8a2c';ctx.beginPath();ctx.moveTo(cx,nyy-S*.016);ctx.lineTo(cx+L,nyy+L*.08);ctx.lineTo(cx,nyy+S*.016);ctx.fill()}
   if(nose==='Button'){ctx.fillStyle='#8a4a28';ctx.beginPath();ctx.arc(cx,nyy,S*.02,0,6.283);ctx.fill()}
   if(nose==='Cherry'){ctx.fillStyle='#d01f2a';ctx.beginPath();ctx.arc(cx,nyy,S*.03,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(cx-S*.01,nyy-S*.01,S*.008,0,6.283);ctx.fill()}
   const mouth=OPT.Mouth[pickd.Mouth];const my=y3+r3*.48;ctx.fillStyle='#2b2420';ctx.strokeStyle='#2b2420';ctx.lineWidth=S*.01;
   if(mouth==='Smile')for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(cx+i*r3*.17,my-Math.cos(i*.5)*r3*.08+r3*.06,S*.009,0,6.283);ctx.fill()}
   if(mouth==='Big grin'){ctx.fillStyle='#5a1a1a';ctx.beginPath();ctx.arc(cx,my-r3*.1,r3*.38,.15,Math.PI-.15);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(cx-r3*.25,my-r3*.04,r3*.5,r3*.08)}
   if(mouth==='Surprised'){ctx.beginPath();ctx.ellipse(cx,my,S*.02,S*.03,0,0,6.283);ctx.fill()}
   if(mouth==='Whistling'){ctx.beginPath();ctx.arc(cx+r3*.1,my,S*.014,0,6.283);ctx.fill();const ph=(T*.8)%1;ctx.globalAlpha=1-ph;text(ctx,'♪',cx+r3*.5+ph*S*.12,my-ph*S*.15,S*.07,'#3b2414','#fff');ctx.globalAlpha=1}
   // hat
   const hat=OPT.Hat[pickd.Hat];const hy=y3-r3*.75;
   if(hat==='Top hat'){ctx.fillStyle='#2b2420';ctx.fillRect(cx-r3*.6,hy-r3*1.1,r3*1.2,r3*1.1);ctx.fillRect(cx-r3*.95,hy-r3*.08,r3*1.9,r3*.16);ctx.fillStyle='#c62f3a';ctx.fillRect(cx-r3*.6,hy-r3*.35,r3*1.2,r3*.18)}
   if(hat==='Santa hat'){ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.moveTo(cx-r3*.85,hy);ctx.quadraticCurveTo(cx,hy-r3*1.9,cx+r3*1.3,hy-r3*.6);ctx.lineTo(cx+r3*.85,hy);ctx.fill();ctx.fillStyle='#fbf4e6';ctx.beginPath();ctx.roundRect(cx-r3*.95,hy-r3*.15,r3*1.9,r3*.32,r3*.16);ctx.fill();ctx.beginPath();ctx.arc(cx+r3*1.3,hy-r3*.6,r3*.2,0,6.283);ctx.fill()}
   if(hat==='Bobble hat'){ctx.fillStyle='#3e7fd0';ctx.beginPath();ctx.arc(cx,hy+r3*.05,r3*.82,Math.PI,0);ctx.fill();ctx.fillStyle='#fbf4e6';ctx.fillRect(cx-r3*.86,hy-r3*.05,r3*1.72,r3*.24);ctx.beginPath();ctx.arc(cx,hy-r3*.85,r3*.24,0,6.283);ctx.fill()}
   if(hat==='Flowerpot'){ctx.fillStyle='#c4683a';ctx.beginPath();ctx.moveTo(cx-r3*.75,hy);ctx.lineTo(cx+r3*.75,hy);ctx.lineTo(cx+r3*.55,hy-r3*.9);ctx.lineTo(cx-r3*.55,hy-r3*.9);ctx.fill();ctx.fillStyle='#a8522c';ctx.fillRect(cx-r3*.8,hy-r3*.15,r3*1.6,r3*.2);ctx.strokeStyle='#2f7a4a';ctx.lineWidth=S*.008;ctx.beginPath();ctx.moveTo(cx,hy-r3*.9);ctx.lineTo(cx+Math.sin(T*2)*r3*.1,hy-r3*1.5);ctx.stroke();ctx.fillStyle='#e8509a';ctx.beginPath();ctx.arc(cx+Math.sin(T*2)*r3*.1,hy-r3*1.55,r3*.16,0,6.283);ctx.fill()}
   if(hat==='Crown'){ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.moveTo(cx-r3*.7,hy);ctx.lineTo(cx-r3*.7,hy-r3*.7);ctx.lineTo(cx-r3*.35,hy-r3*.35);ctx.lineTo(cx,hy-r3*.85);ctx.lineTo(cx+r3*.35,hy-r3*.35);ctx.lineTo(cx+r3*.7,hy-r3*.7);ctx.lineTo(cx+r3*.7,hy);ctx.fill();ctx.fillStyle='#c62f3a';ctx.beginPath();ctx.arc(cx,hy-r3*.25,r3*.1,0,6.283);ctx.fill()}
   if(hat==='Bucket'){ctx.fillStyle='#7a8a9a';ctx.beginPath();ctx.moveTo(cx-r3*.65,hy+r3*.05);ctx.lineTo(cx+r3*.75,hy-r3*.05);ctx.lineTo(cx+r3*.6,hy-r3*1);ctx.lineTo(cx-r3*.5,hy-r3*.95);ctx.fill();ctx.strokeStyle='#4a5560';ctx.lineWidth=S*.006;ctx.beginPath();ctx.arc(cx+r3*.05,hy-r3*.5,r3*.8,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
   if(name)text(ctx,name,cx,port?h*.06:h*.08,Math.min(S*.08,40),'#fff3c4')});
 }};

/* ===== Door 23: Pass the Present ===== */
GAMES[23]={title:'Pass the Present',type:'Party',icon:'gift',startLabel:'Let’s play',
 how:'Sit in a circle with something to pass (a cushion, a ball, a real present). Press play and pass it around while the music jingles. When the music stops, whoever is holding it does the silly challenge!',
 start(api){const F=['Do your best reindeer impression.','Sing the first line of Jingle Bells like an opera singer.','Say one thing you love about the person on your left.','Walk like a penguin to the door and back.','Tell everyone your Christmas wish.','Pretend to be a snowman melting in the sun.','Do 5 star jumps while saying “Ho ho ho!”','Make the funniest face you can for 5 seconds.','Talk like an elf until your next turn.','Name 5 things that are red and white.','Describe your favourite Christmas food without saying its name.','Give the person on your right a compliment.','Hum a Christmas song and see who guesses it first.','Strike your best “Christmas card photo” pose.','Act out opening the best present ever.'];
  const order=shuffle(F);let k=0,playing=false;const wrap=el('div','qz');api.stage.append(wrap);
  const N={C:523,D:587,E:659,F:698,G:784,A:880};const tune='E E E - E E E - E G C D E - - - F F F F F E E E E D D E D - G -'.split(' ');// Jingle Bells chorus (public domain)
  function idle(){wrap.innerHTML='';const g=el('img','gift-wobble');g.src=ICON('gift');g.alt='';wrap.append(g,el('div','note','Get your present ready to pass!'));const b=api.btn('Start the music','green',start);const f=api.btn('Finish game','ghost small',()=>api.end({stars:3,title:'What a party!',text:'Everybody played. Merry Christmas!'}));const row=el('div','grow');row.append(b,f);wrap.append(row);setTimeout(()=>b.focus({preventScroll:true}),50)}
  function start(){wrap.innerHTML='';const g=el('img','gift-wobble go');g.src=ICON('gift');g.alt='';wrap.append(g,el('div','q','Pass it on!'));playing=true;let i=0,t=0;const stopAt=rnd(7,17);
   const NOTE=C=>({C:1047}[C]||N[C]);const stopLoop=api.loop(dt=>{t+=dt;if(t>=i*.2){const n=tune[i%tune.length];if(n!=='-'){const f=n==='C'&&tune[i-1]==='G'?1047:N[n];sfx.note(f,.18)}i++}
    if(t>=stopAt){playing=false;g.classList.remove('go');stopped();return false}})}
  function stopped(){wrap.innerHTML='';sfx.bad();wrap.append(el('div','bigword','Stop!'),el('div','note','Whoever is holding the present…'),el('div','forfeit',order[k%order.length]));k++;const b=api.btn('Play the music again','green',start);const f=api.btn('Finish game','ghost small',()=>api.end({stars:3,title:'What a party!',text:`You played ${k} round${k>1?'s':''}. Merry Christmas!`}));const row=el('div','grow');row.append(b,f);wrap.append(row);setTimeout(()=>b.focus({preventScroll:true}),50)}
  idle()}};

/* ===== Door 24: Santa's Big Night (finale) ===== */
GAMES[24]={title:'Santa’s Big Night',type:'Finale',icon:'reindeer',startLabel:'Help Santa!',againLabel:'Fly again',
 how:'It’s Christmas Eve and Santa needs your help! Chimneys light up one at a time across the village. Tap the glowing chimney (or press OK) to drop a present down it. Deliver 12 presents before the sun comes up!',
 start(api){const C=api.canvas(),ctx=C.ctx,bg=api.pic('village.jpg'),fx=Fx();const CH=(typeof CHIMNEYS!=='undefined'?CHIMNEYS:[[.45,.32],[.58,.31],[.8,.25]]);
  let T=0,sx=-.2,got=0,goal=12,glow=null,drops=[],puffs=[],done=false,fin=0,miss=0;const tf=()=>{const im=bg;if(!im.naturalWidth)return null;const s=Math.max(C.w/im.naturalWidth,C.h/im.naturalHeight);return{s,x:(C.w-im.naturalWidth*s)/2,y:(C.h-im.naturalHeight*s)*.35,iw:im.naturalWidth,ih:im.naturalHeight}};
  const toS=(c,t)=>[t.x+c[0]*t.iw*t.s,t.y+c[1]*t.ih*t.s];
  const visible=t=>CH.map((c,i)=>i).filter(i=>{const [x,y]=toS(CH[i],t);return x>C.w*.06&&x<C.w*.94&&y>C.h*.22&&y<C.h*.9});
  const next=()=>{const t=tf();if(!t)return;const v=visible(t).filter(i=>!glow||i!==glow.i);glow={i:pick(v.length?v:[0]),t:0}};
  const deliver=()=>{if(!glow||done||T<1.6)return;const t=tf();const [x,y]=toS(CH[glow.i],t);drops.push({x0:sx*C.w,y0:C.h*.12,x,y,t:0,wrap:pick(GKIT.WRAPS)});glow=null;sfx.tick()};
  api.on(C.c,'pointerdown',e=>{if(!glow)return;const t=tf();const [x,y]=toS(CH[glow.i],t);const [px,py]=C.pos(e);const u=Math.min(C.w,C.h)/100;if(Math.hypot(px-x,py-y)<u*9)deliver();else sfx.bad()});
  api.key((e,down)=>{if(e.key==='Enter'||e.key===' '){if(down)deliver();return true}});
  api.loop(dt=>{const w=C.w,h=C.h,u=Math.min(w,h)/100;T+=dt;const t=tf();
   if(bg.naturalWidth){ctx.drawImage(bg,t.x,t.y,t.iw*t.s,t.ih*t.s);}const night=ctx.createLinearGradient(0,0,0,h);night.addColorStop(0,`rgba(10,18,50,${done?.2:.45})`);night.addColorStop(1,'rgba(10,18,50,.15)');ctx.fillStyle=night;ctx.fillRect(0,0,w,h);
   sx+=dt*.075;if(sx>1.25)sx=-.25;const sy=h*.12+Math.sin(T*1.3)*u*2;
   for(let i=0;i<8;i++){ctx.fillStyle=`rgba(255,236,160,${.55-i*.06})`;star5(ctx,sx*w-u*(6+i*4.5),sy+u*(1+Math.sin(T*8+i)*1.2),u*(1-i*.1));ctx.fill()}
   sleigh(ctx,sx*w,sy,clamp(u*.7,.8,2.6),T,3);
   if(!done&&T>1.6&&!glow&&!drops.length)next();
   if(glow&&t){glow.t+=dt;const [x,y]=toS(CH[glow.i],t);const p=.5+.5*Math.sin(T*6);const g=ctx.createRadialGradient(x,y,0,x,y,u*9);g.addColorStop(0,`rgba(255,220,120,${.55+.3*p})`);g.addColorStop(1,'rgba(255,220,120,0)');ctx.fillStyle=g;ctx.fillRect(x-u*10,y-u*10,u*20,u*20);
    ctx.strokeStyle='#fff3c4';ctx.lineWidth=u*.6;ctx.beginPath();ctx.arc(x,y,u*(5+p*1.5),0,6.283);ctx.stroke();ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.moveTo(x,y-u*7);ctx.lineTo(x-u*2,y-u*10);ctx.lineTo(x+u*2,y-u*10);ctx.fill();
    if(glow.t>4.5){miss++;glow=null}}
   for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt/.9;const k=Math.min(1,d.t);const x=d.x0+(d.x-d.x0)*k,y=d.y0+(d.y-d.y0)*k*k;GKIT.present(ctx,x,y,u*4.5,u*3.6,d.wrap[0],d.wrap[1],k*6);
    if(k>=1){drops.splice(i,1);got++;puffs.push({x:d.x,y:d.y,t:0});fx.add(d.x,d.y-u*3,'+1');sfx.good();if(got>=goal){done=true;sfx.win()}}}
   for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;for(let j=0;j<4;j++){ctx.fillStyle=`rgba(235,240,250,${Math.max(0,.7-p.t)})`;ctx.beginPath();ctx.arc(p.x+Math.sin(j*2)*u*2,p.y-p.t*u*12-j*u*2,u*(2+p.t*3),0,6.283);ctx.fill()}if(p.t>1)puffs.splice(i,1)}
   fx.draw(ctx,dt,u);GKIT.readyGo(ctx,w,h,T);api.score(`Presents ${got} of ${goal}`);
   if(done){fin+=dt;title(ctx,'Merry Christmas!',w,h*.9,Math.min(1,fin));if(fin>2.6&&fin-dt<=2.6)api.end({stars:3,title:'Merry Christmas!',text:'Every house in the village has its presents, thanks to you. Santa says thank you, and so does Hudson. Sweet dreams!'})}});
 }};
})();
