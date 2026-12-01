/* Puzzle games: doors 2, 5, 8, 11, 14, 18, 22. */
(function(){
const {rnd,pick,shuffle,el,sfx}=GKIT;const R=Math.random;
const css=`
.pz{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.6vmin,16px);padding:clamp(8px,2vmin,20px)}
.pz .sub{font-size:clamp(14px,2.2vmin,20px);color:#5a3a1c;text-align:center}
.tilegrid{display:grid;gap:clamp(5px,1.1vmin,10px)}
.mcard{position:relative;border:0;padding:0;background:none;cursor:pointer;perspective:700px;border-radius:12px}
.mcard .in{position:absolute;inset:0;transition:transform .45s;transform-style:preserve-3d}
.mcard.up .in,.mcard.done .in{transform:rotateY(180deg)}
.mcard .f{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center;box-shadow:0 3px 6px rgba(60,30,10,.35)}
.mcard .back{background:radial-gradient(circle at 50% 50%,#c93540 0,#9e1f29 70%);border:3px solid #e8b33a}
.mcard .back::after{content:"";width:46%;aspect-ratio:1;background:url("${ICON('snowflake')}") center/contain no-repeat;opacity:.55}
.mcard .front{background:#fffaf0;border:3px solid #d9b46a;transform:rotateY(180deg)}.mcard .front img{width:78%}
.mcard.done .front{border-color:#2f8a4f;box-shadow:0 0 0 3px rgba(47,138,79,.35),0 3px 6px rgba(60,30,10,.35)}
.slots,.tiles{display:flex;gap:clamp(5px,1vmin,10px);flex-wrap:wrap;justify-content:center}
.slot,.ltile{width:clamp(38px,min(11vmin,10vw),96px);aspect-ratio:1;border-radius:12px;display:grid;place-items:center;font:600 clamp(22px,6.4vmin,56px)/1 var(--ui);border:0;padding:0}
.slot{background:rgba(255,255,255,.55);border:3px dashed #c9a868;color:#3b2414;cursor:pointer}
.slot.full{border-style:solid;background:#fff8e6}
.ltile{background:linear-gradient(#fffaf0,#efd9a8);border:3px solid #c99a3e;box-shadow:0 4px 0 #a5762a;color:#7a1c24;cursor:pointer}
.ltile.used{visibility:hidden}
.ok .slot{border-color:#2f8a4f;background:#e6f6e9}
.sdiff{display:flex;gap:clamp(8px,2vmin,20px);align-items:center;justify-content:center;flex:1;min-height:0;width:100%}
.sdiff svg{max-width:100%;max-height:100%;border-radius:10px;box-shadow:0 0 0 4px #7a5a3a,0 6px 14px rgba(0,0,0,.35);cursor:crosshair;background:#1b2a5a}
.board{position:relative;border-radius:10px;box-shadow:0 0 0 5px #7a5a3a,0 8px 18px rgba(0,0,0,.35);background:#3b2414}
.board .tl{position:absolute;border:0;padding:0;border-radius:6px;cursor:pointer;transition:left .18s,top .18s;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),inset 0 0 0 3px rgba(0,0,0,.25)}
.board .peek{position:absolute;inset:0;border-radius:10px;opacity:0;transition:opacity .3s;pointer-events:none}.board.peeking .peek{opacity:1}
.ws{display:flex;gap:clamp(10px,3vmin,30px);align-items:center;justify-content:center;flex-wrap:wrap}
.ws .grid{display:grid;gap:3px;background:#d9b46a;padding:5px;border-radius:12px}
.ws .grid button{border:0;padding:0;background:#fffaf0;font:600 clamp(15px,3.4vmin,30px)/1 var(--ui);color:#3b2414;border-radius:6px;cursor:pointer}
.ws .grid button.sel{background:#ffe08a;outline:3px solid #c99a3e}
.ws .list{display:grid;grid-template-columns:repeat(2,auto);gap:6px 18px;font:600 clamp(15px,2.6vmin,24px)/1.2 var(--ui)}
.ws .list div{display:flex;align-items:center;gap:8px}.ws .list img{width:1.6em}.ws .list .got{text-decoration:line-through;color:#2f8a4f}
.oddgrid button{border:0;padding:6%;background:#fffaf0;border-radius:14px;box-shadow:0 3px 0 #c9a868;cursor:pointer}.oddgrid img{width:100%;display:block}
.oddgrid button.right{background:#dff3e3;box-shadow:0 0 0 4px #2f8a4f}
.seq{display:flex;gap:clamp(4px,1vmin,10px);flex-wrap:wrap;justify-content:center;max-width:100%}
.seq div{width:clamp(44px,10vmin,96px);aspect-ratio:1;background:#fffaf0;border-radius:12px;box-shadow:0 3px 0 #c9a868;display:grid;place-items:center;font:600 clamp(28px,6vmin,56px)/1 var(--tag);color:#a8232f}
.seq img{width:82%}.seq .q{background:#fff3c4;border:3px dashed #c99a3e}
.opts{display:flex;gap:clamp(10px,2.4vmin,24px);flex-wrap:wrap;justify-content:center}
.opts button{width:clamp(70px,15vmin,140px);aspect-ratio:1;border:0;background:#fffaf0;border-radius:18px;box-shadow:0 5px 0 #c9a868;cursor:pointer;display:grid;place-items:center}.opts img{width:80%}
.opts button.right{background:#dff3e3;box-shadow:0 0 0 4px #2f8a4f}
`;const st=document.createElement('style');st.textContent=css;document.head.append(st);
const sparkleOn=(node)=>{const r=node.getBoundingClientRect();for(let i=0;i<8;i++){const s=el('div');s.style.cssText=`position:fixed;z-index:30;left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;width:14px;height:14px;pointer-events:none;background:url("${ICON('star')}") center/contain no-repeat;transition:transform .7s ease-out,opacity .7s`;document.body.append(s);const a=R()*6.28,d=40+R()*50;requestAnimationFrame(()=>{s.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1.4) rotate(${a}rad)`;s.style.opacity='0'});setTimeout(()=>s.remove(),750)}};
GKIT.sparkleOn=sparkleOn;
/* size a grid of cols x rows to fit the space left in the stage */
function fit(api,node,cols,rows,extraH=0,maxCell=150){const f=()=>{const r=api.stage.getBoundingClientRect();const cell=Math.min(maxCell,(r.width*.94-(cols-1)*8)/cols,(r.height-extraH-(rows-1)*8-24)/rows);node.style.gridTemplateColumns=`repeat(${cols},${cell}px)`;node.style.gridAutoRows=cell+'px'};f();api.on(window,'resize',f)}

/* ===== Door 2: Memory Match ===== */
GAMES[2]={title:'Memory Match',type:'Puzzle',icon:'stocking',
 how:'Flip two cards at a time to find the matching pairs. Take turns choosing! How few flips does your family need to match all 8 pairs?',
 start(api){const names=shuffle(['tree','bell','gift','candy','snowman','mitten','gingerbread','reindeer','cocoa','holly','stocking','ornament']).slice(0,8);const deck=shuffle([...names,...names]);
  const wrap=el('div','pz'),g=el('div','tilegrid');wrap.append(g);api.stage.append(wrap);fit(api,g,4,4,0,140);
  let up=[],moves=0,found=0,lock=false;api.score('Flips 0');
  deck.forEach((n,i)=>{const b=el('button','mcard',`<div class="in"><div class="f back"></div><div class="f front"><img alt="${n}" src="${ICON(n)}"></div></div>`);b.setAttribute('aria-label','Card '+(i+1));b.dataset.n=n;g.append(b);
   b.onclick=()=>{if(lock||b.classList.contains('up')||b.classList.contains('done'))return;b.classList.add('up');sfx.tick();up.push(b);
    if(up.length===2){moves++;api.score('Flips '+moves);const [a,c]=up;if(a.dataset.n===c.dataset.n){found++;up=[];setTimeout(()=>{a.classList.add('done');c.classList.add('done');sfx.good();sparkleOn(a);sparkleOn(c)},350);
      if(found===8)api.later(()=>api.end({stars:moves<=14?3:moves<=20?2:1,title:'All matched!',text:`Your family found all 8 pairs in <b>${moves}</b> flips.`}),1300)}
     else{lock=true;api.later(()=>{a.classList.remove('up');c.classList.remove('up');up=[];lock=false},1000)}}}});
  setTimeout(()=>g.firstChild.focus({preventScroll:true}),100)}};

/* ===== Door 5: Word Scramble ===== */
GAMES[5]={title:'Word Scramble',type:'Puzzle',icon:'candy',
 how:'The letters are all mixed up! Look at the picture and tap the letters in the right order to spell the word. Stuck? Press Hint.',
 start(api){const words=[['TREE','tree'],['STAR','star'],['BELL','bell'],['GIFT','gift'],['HOLLY','holly'],['CANDLE','candle'],['MITTEN','mitten'],['COOKIE','cookie'],['SNOWMAN','snowman'],['STOCKING','stocking'],['REINDEER','reindeer']];
  const list=shuffle(words).slice(0,8).sort((a,b)=>a[0].length-b[0].length);let k=0,solved=0;
  const wrap=el('div','pz');api.stage.append(wrap);
  function round(){wrap.innerHTML='';const [word,icon]=list[k];api.score(`Word ${k+1} of ${list.length}`);
   let letters;do{letters=shuffle(word.split(''))}while(letters.join('')===word);
   const pic=el('img');pic.src=ICON(icon);pic.alt='';pic.style.width='clamp(80px,22vmin,200px)';
   const slots=el('div','slots'),tiles=el('div','tiles');const fill=[];
   word.split('').forEach((_,i)=>{const s=el('button','slot');s.type='button';s.setAttribute('aria-label','Letter '+(i+1));s.onclick=()=>{if(fill[i]){fill[i].t.classList.remove('used');fill[i]=null;s.textContent='';s.classList.remove('full')}};slots.append(s)});
   const tileEls=letters.map((L,j)=>{const t=el('button','ltile',L);t.type='button';t.onclick=()=>place(t,L);tiles.append(t);return t});
   function place(t,L){const i=fill.findIndex((f,ii)=>!f&&ii<word.length);const idx=[...Array(word.length).keys()].find(ii=>!fill[ii]);if(idx==null)return;fill[idx]={t,L};t.classList.add('used');slots.children[idx].textContent=L;slots.children[idx].classList.add('full');sfx.tick();check()}
   function check(){if(fill.filter(Boolean).length<word.length)return;const guess=fill.map(f=>f.L).join('');
    if(guess===word){slots.classList.add('ok');sfx.good();sparkleOn(slots);solved++;api.later(next,1100)}
    else{slots.classList.remove('shake');void slots.offsetWidth;slots.classList.add('shake');sfx.bad();api.later(()=>{fill.forEach((f,i)=>{if(f&&f.L!==word[i]){f.t.classList.remove('used');fill[i]=null;slots.children[i].textContent='';slots.children[i].classList.remove('full')}})},500)}}
   const hint=api.btn('Hint','ghost small',()=>{const i=[...Array(word.length).keys()].find(ii=>!fill[ii]||fill[ii].L!==word[ii]);if(i==null)return;if(fill[i]){fill[i].t.classList.remove('used');fill[i]=null}
     const t=tileEls.find(t=>!t.classList.contains('used')&&t.textContent===word[i]);if(!t)return;fill[i]={t,L:word[i]};t.classList.add('used');slots.children[i].textContent=word[i];slots.children[i].classList.add('full');check()});
   const skip=api.btn('Skip','ghost small',()=>{slots.querySelectorAll('.slot').forEach((s,i)=>s.textContent=word[i]);api.later(next,900)});
   const row=el('div','grow');row.append(hint,skip);wrap.append(pic,slots,tiles,row);setTimeout(()=>tileEls[0].focus({preventScroll:true}),50)}
  function next(){k++;if(k>=list.length)api.end({stars:solved>=7?3:solved>=4?2:1,title:'Super spellers!',text:`You unscrambled <b>${solved}</b> of ${list.length} words.`});else round()}
  round()}};

/* ===== Door 8: Spot the Difference ===== */
function scene(alt){const A=(a,b)=>alt?b:a;return `<svg viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg"><g filter="url(#paint)">
<defs><filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .22 0" result="g2"/><feComposite in="g2" in2="d" operator="in" result="g3"/><feMerge><feMergeNode in="d"/><feMergeNode in="g3"/></feMerge></filter><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14204a"/><stop offset="1" stop-color="#4b5c9c"/></linearGradient><radialGradient id="mo"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
<linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c8d6ea"/></linearGradient><radialGradient id="wl"><stop offset="0" stop-color="#fff4b0"/><stop offset="1" stop-color="#f0a030"/></radialGradient></defs>
<rect width="600" height="420" fill="url(#sk)"/><circle cx="500" cy="70" r="60" fill="url(#mo)"/><circle cx="500" cy="70" r="26" fill="#fffbe6"/>
${[[60,40],[150,90],[240,30],[330,70],[420,30],[560,140],[40,150]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join('')}
<path d="M0 250 Q150 200 300 240 T600 230 V420 H0Z" fill="#dfe8f5"/><path d="M0 300 Q200 270 380 300 T600 290 V420 H0Z" fill="url(#sn)"/>
<g><rect x="78" y="300" width="14" height="22" fill="#6b3f1d"/><path d="M85 180 L130 300 L40 300Z" fill="#2f6b45"/><path d="M85 180 L120 260 L50 260Z" fill="#3f8a55"/><path d="M60 300 Q85 290 110 300" stroke="#fff" stroke-width="6" fill="none"/>${A('<path d="M85 166 l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#f5c94a"/>','')}</g>
<g><rect x="190" y="200" width="200" height="130" fill="#b9845a"/><path d="M190 200 l200 0" stroke="#7a4a28" stroke-width="3"/>
<rect x="320" y="120" width="28" height="60" fill="#8a4a32"/><rect x="316" y="114" width="36" height="10" fill="#fff"/>
${A('<g fill="#e8eef8" opacity=".85"><circle cx="336" cy="96" r="10"/><circle cx="346" cy="76" r="13"/><circle cx="360" cy="52" r="16"/></g>','')}
<path d="M170 205 L290 120 L410 205Z" fill="#fff"/><path d="M180 205 L290 132 L400 205Z" fill="#7a3b2a"/><path d="M170 205 L290 120 L410 205 L400 212 L290 136 L180 212Z" fill="#fff"/>
<rect x="210" y="230" width="44" height="40" rx="3" fill="url(#wl)"/><path d="M232 230 v40 M210 250 h44" stroke="#5a3214" stroke-width="3"/>
<rect x="326" y="230" width="44" height="40" rx="3" fill="${A('url(#wl)','#2a3560')}"/><path d="M348 230 v40 M326 250 h44" stroke="#5a3214" stroke-width="3"/>
<rect x="268" y="250" width="42" height="80" rx="4" fill="${A('#a8232f','#2f6b45')}"/><circle cx="302" cy="292" r="3" fill="#f5c94a"/>
<circle cx="289" cy="272" r="12" fill="none" stroke="#2f7a4a" stroke-width="7"/><circle cx="289" cy="284" r="3" fill="#c62f3a"/>
<path d="M185 330 Q290 318 395 330 L395 336 L185 336Z" fill="#fff"/></g>
<g><circle cx="480" cy="340" r="34" fill="url(#sn)"/><circle cx="480" cy="290" r="24" fill="url(#sn)"/><rect x="464" y="244" width="32" height="24" fill="#2b2420"/><rect x="456" y="266" width="48" height="6" fill="#2b2420"/>
<circle cx="472" cy="286" r="3" fill="#2b2420"/><circle cx="488" cy="286" r="3" fill="#2b2420"/><path d="M480 292 l16 4 -16 3Z" fill="#ef8a2c"/>
<path d="M458 308 Q480 318 502 308 l0 8 Q480 326 458 316Z" fill="${A('#c62f3a','#3e7fd0')}"/><path d="M496 314 l6 22 8-2-6-20" fill="${A('#c62f3a','#3e7fd0')}"/>
<path d="M456 330 L420 300 M504 330 L540 296" stroke="#5a3214" stroke-width="5" stroke-linecap="round"/></g>
<g><rect x="390" y="352" width="40" height="32" fill="#c62f3a"/><rect x="406" y="352" width="8" height="32" fill="#f5c94a"/>${A('','<rect x="434" y="364" width="30" height="22" fill="#2f6b45"/><rect x="446" y="364" width="6" height="22" fill="#fff"/>')}</g>
<g stroke="#8a5a30" stroke-width="5">${[30,70,110,150].map(x=>`<path d="M${x} 330 v50"/>`).join('')}<path d="M20 345 H160 M20 365 H160"/></g>
</g></svg>`}
const DIFFS=[[85,178,26],[345,75,36],[348,250,30],[289,290,30],[480,315,32],[449,375,26]];
GAMES[8]={title:'Spot the Difference',type:'Puzzle',icon:'snowman',
 how:'These two snowy cottages look the same, but there are 6 differences hiding in the picture on the right. Tap them when you spot them!',
 start(api){const wrap=el('div','pz');const box=el('div','sdiff');const portrait=()=>api.stage.clientHeight>api.stage.clientWidth;
  box.innerHTML=scene(false)+scene(true);wrap.append(box);const sub=el('div','sub','Tap a difference on either picture');const row=el('div','grow');wrap.append(sub,row);api.stage.append(wrap);
  const lay=()=>{box.style.flexDirection=portrait()?'column':'row';box.querySelectorAll('svg').forEach(s=>{s.style.width=portrait()?'auto':'calc(50% - 10px)';s.style.height=portrait()?'calc(50% - 10px)':'auto'})};lay();api.on(window,'resize',lay);
  const found=new Set();api.score('Found 0 of 6');const svgs=[...box.querySelectorAll('svg')];
  const mark=(i,cls)=>svgs.forEach(s=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');const [x,y,r]=DIFFS[i];c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('fill','none');c.setAttribute('stroke',cls==='hint'?'#fff3c4':'#ffd34d');c.setAttribute('stroke-width','6');if(cls==='hint'){c.setAttribute('stroke-dasharray','10 8');setTimeout(()=>c.remove(),1600)}s.append(c)});
  const hitAt=(i)=>{if(found.has(i))return;found.add(i);mark(i);sfx.good();api.score(`Found ${found.size} of 6`);if(found.size===6)api.later(()=>api.end({stars:hints===0?3:hints<3?2:1,title:'Eagle eyes!',text:`You found all 6 differences${hints?` with ${hints} hint${hints>1?'s':''}`:' with no hints at all'}.`}),900)};
  let hints=0;
  svgs.forEach(s=>api.on(s,'pointerdown',e=>{const r=s.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*420;const i=DIFFS.findIndex(([dx,dy,dr])=>Math.hypot(x-dx,y-dy)<dr+12);if(i>=0)hitAt(i);else{sfx.bad()}}));
  row.append(api.btn('Hint','ghost small',()=>{const i=DIFFS.findIndex((_,k)=>!found.has(k));if(i>=0){hints++;mark(i,'hint')}}),api.btn('I give up, show me','ghost small',()=>{hints+=3;DIFFS.forEach((_,k)=>hitAt(k))}))}};

/* ===== Door 11: Village Slide Puzzle ===== */
GAMES[11]={title:'Village Slide Puzzle',type:'Puzzle',icon:'tree',
 how:'A picture of the village square has been jumbled into tiles. Slide the tiles into the gap to put it back together. Press Peek to see how it should look.',
 start(api){const N=3;const im=api.pic('day.jpg');const wrap=el('div','pz');const board=el('div','board');const peek=el('div','peek');board.append(peek);wrap.append(board);const row=el('div','grow');wrap.append(row);api.stage.append(wrap);
  let pos=[...Array(N*N).keys()],moves=0,done=false;// pos[cell]=tile, tile N*N-1 is the gap
  const crop={x:.33,y:.24,s:.6};// square crop of the painting (fraction of height)
  let size=300;const tiles=[];
  for(let t=0;t<N*N-1;t++){const b=el('button','tl');b.type='button';b.setAttribute('aria-label','Tile '+(t+1));b.onclick=()=>tap(t);board.append(b);tiles.push(b)}
  function layout(){const r=api.stage.getBoundingClientRect();size=Math.min(r.width*.9,r.height-90,620);board.style.width=board.style.height=size+'px';const iw=im.naturalWidth||2752,ih=im.naturalHeight||1536;const sc=size/(crop.s*ih);const bw=iw*sc,bh=ih*sc,ox=crop.x*iw*sc,oy=crop.y*ih*sc;
   const c=size/N;peek.style.background=`url(${im.src}) -${ox}px -${oy}px/${bw}px ${bh}px`;
   tiles.forEach((b,t)=>{const tx=t%N,ty=(t/N)|0;b.style.width=b.style.height=(c-4)+'px';b.style.background=`url(${im.src}) -${ox+tx*c}px -${oy+ty*c}px/${bw}px ${bh}px`});place()}
  function place(){const c=size/N;pos.forEach((t,cell)=>{if(t===N*N-1)return;const b=tiles[t];b.style.left=(cell%N*c+2)+'px';b.style.top=(((cell/N)|0)*c+2)+'px'})}
  const gap=()=>pos.indexOf(N*N-1);
  function canMove(cell){const g=gap();return Math.abs(cell%N-g%N)+Math.abs(((cell/N)|0)-((g/N)|0))===1}
  function moveCell(cell,silent){const g=gap();[pos[cell],pos[g]]=[pos[g],pos[cell]];if(!silent){moves++;api.score('Moves '+moves);sfx.tick();place();check()}}
  function tap(t){if(done)return;const cell=pos.indexOf(t);if(canMove(cell))moveCell(cell)}
  function check(){if(pos.every((t,i)=>t===i)){done=true;sfx.good();board.classList.add('peeking');api.later(()=>api.end({stars:moves<=40?3:moves<=90?2:1,title:'Picture perfect!',text:`You put the village back together in <b>${moves}</b> moves.`}),1500)}}
  // shuffle with random legal moves, so it is always solvable
  let prev=-1;for(let i=0;i<60;i++){const g=gap();const opts=[g-N,g+N,g%N?g-1:-1,g%N<N-1?g+1:-1].filter(c=>c>=0&&c<N*N&&c!==prev);const c=pick(opts);prev=g;moveCell(c,true)}
  if(pos.every((t,i)=>t===i))moveCell(gap()-1,true);
  api.key((e,down)=>{const d={ArrowLeft:1,ArrowRight:-1,ArrowUp:N,ArrowDown:-N}[e.key];if(d==null)return false;if(!down)return true;const g=gap(),c=g+d;if((d===1&&g%N===N-1)||(d===-1&&g%N===0)||c<0||c>=N*N)return true;if(!done)moveCell(c);return true});
  const pk=api.btn('Peek','ghost small',()=>{board.classList.add('peeking');api.later(()=>{if(!done)board.classList.remove('peeking')},1500)});row.append(pk,el('div','sub','Arrow keys slide tiles too'));
  api.score('Moves 0');if(im.complete)layout();else im.onload=layout;api.on(window,'resize',layout)}};

/* ===== Door 14: Christmas Word Search ===== */
GAMES[14]={title:'Christmas Word Search',type:'Puzzle',icon:'star',
 how:'Eight Christmas words are hiding in the grid, going across or down. Tap the first letter of a word, then its last letter. Find them all!',
 start(api){const N=8;const WORDS=[['SANTA','hat'],['SNOW','snowflake'],['STAR','star'],['GIFT','gift'],['ELF','hat'],['BELL','bell'],['TREE','tree'],['SLED','reindeer']];
  let grid,place;for(let tries=0;tries<200;tries++){grid=Array(N*N).fill('');place={};let ok=true;for(const [w] of WORDS){let done=false;for(let a=0;a<100&&!done;a++){const dir=R()<.5?1:N;const len=w.length;const r=(R()*N)|0,c=(R()*N)|0;if(dir===1&&c+len>N)continue;if(dir===N&&r+len>N)continue;const cells=[...Array(len)].map((_,i)=>r*N+c+i*dir);if(cells.every((p,i)=>!grid[p]||grid[p]===w[i])){cells.forEach((p,i)=>grid[p]=w[i]);place[w]=cells;done=true}}if(!done){ok=false;break}}if(ok)break}
  const AB='ABCDEFGHIJKLMNOPRSTUWY';grid=grid.map(c=>c||AB[(R()*AB.length)|0]);
  const wrap=el('div','pz'),ws=el('div','ws'),g=el('div','grid'),list=el('div','list');ws.append(g,list);wrap.append(ws);api.stage.append(wrap);
  const cols=['#ffd1d1','#d6f0d9','#d4e6ff','#ffeab0','#ead6ff','#ffd9ef','#cfeff0','#ffe0c4'];const found=new Set();let first=null;
  const btns=grid.map((L,i)=>{const b=el('button','',L);b.type='button';b.onclick=()=>pickCell(i);g.append(b);return b});
  const items=WORDS.map(([w,ic])=>{const d=el('div','',`<img alt="" src="${ICON(ic)}"><span>${w}</span>`);list.append(d);return d});
  const lay=()=>{const r=api.stage.getBoundingClientRect();const port=r.height>r.width*1.05;const cell=Math.min(70,port?(r.width*.9)/N:(r.width*.6)/N,(r.height*(port?.62:.9))/N);g.style.gridTemplateColumns=`repeat(${N},${cell}px)`;g.style.gridAutoRows=cell+'px';list.style.gridTemplateColumns=port?'repeat(4,auto)':'repeat(2,auto)'};lay();api.on(window,'resize',lay);
  function pickCell(i){if(first===null){first=i;btns[i].classList.add('sel');sfx.tick();return}
   const a=first,b=i;btns[a].classList.remove('sel');first=null;if(a===b)return;
   const hit=WORDS.findIndex(([w])=>{const c=place[w];return!found.has(w)&&((c[0]===a&&c[c.length-1]===b)||(c[0]===b&&c[c.length-1]===a))});
   if(hit<0){sfx.bad();g.classList.remove('shake');void g.offsetWidth;g.classList.add('shake');return}
   const w=WORDS[hit][0];found.add(w);place[w].forEach(p=>{btns[p].style.background=cols[hit]});items[hit].classList.add('got');sfx.good();sparkleOn(btns[b]);api.score(`Found ${found.size} of 8`);
   if(found.size===8)api.later(()=>api.end({stars:3,title:'Word wizards!',text:'You found every hidden Christmas word.'}),1000)}
  api.score('Found 0 of 8');setTimeout(()=>btns[0].focus({preventScroll:true}),50)}};

/* ===== Door 18: Odd One Out ===== */
GAMES[18]={title:'Odd One Out',type:'Puzzle',icon:'mitten',
 how:'Every picture in the grid is the same, except one! It might be flipped, a different colour, or a little smaller. Spot the odd one out. 8 rounds, getting trickier.',
 start(api){const sizes=[3,3,4,4,4,5,5,5];const asym=['candy','stocking','mitten','hat','cocoa','gingerbread'];const all=['tree','bell','gift','candy','stocking','snowman','mitten','ornament','gingerbread','holly','cocoa','reindeer','hat','cookie'];
  let k=0,miss=0;const wrap=el('div','pz');api.stage.append(wrap);
  function round(){wrap.innerHTML='';const n=sizes[k];api.score(`Round ${k+1} of 8`);const kind=pick(k<2?['hue','flip']:['hue','flip','size']);let icon=kind==='flip'?pick(asym.filter(a=>a!=='gingerbread')):pick(all);
   const odd=(R()*n*n)|0;const g=el('div','tilegrid oddgrid');fit(api,g,n,n,30,120);const hue=Math.max(28,70-k*6);
   for(let i=0;i<n*n;i++){const b=el('button','',`<img alt="" src="${ICON(icon)}">`);b.type='button';b.setAttribute('aria-label','Picture '+(i+1));if(i===odd){const im=b.firstChild;im.style.transform=kind==='flip'?'scaleX(-1)':kind==='size'?`scale(${.84+k*.01})`:'';if(kind==='hue')im.style.filter=`hue-rotate(${hue}deg) saturate(1.2)`}
    b.onclick=()=>{if(i===odd){b.classList.add('right');sfx.good();sparkleOn(b);k++;api.later(()=>k>=8?api.end({stars:miss<=1?3:miss<=4?2:1,title:'Sharp eyes!',text:`You got through all 8 rounds with <b>${miss}</b> wrong guess${miss===1?'':'es'}.`}):round(),700)}else{miss++;sfx.bad();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}};g.append(b)}
   wrap.append(g);setTimeout(()=>g.firstChild.focus({preventScroll:true}),50)}
  round()}};

/* ===== Door 22: What Comes Next? ===== */
GAMES[22]={title:'What Comes Next?',type:'Puzzle',icon:'ornament',
 how:'Look at the pattern of pictures and work out which one comes next. Little ones can do the first few, grown-ups get the tricky ones at the end!',
 start(api){const motifs=['AB','AB','ABC','AAB','ABB','ABC','AABB','ABCB'];const pool=['tree','bell','gift','candy','snowman','mitten','ornament','gingerbread','holly','star','reindeer','cookie'];
  let k=0,miss=0;const wrap=el('div','pz');api.stage.append(wrap);
  function round(){wrap.innerHTML='';api.score(`Pattern ${k+1} of 8`);const m=motifs[k];const letters=[...new Set(m)];const icons=shuffle(pool).slice(0,letters.length+1);const map={};letters.forEach((L,i)=>map[L]=icons[i]);
   const len=m.length*2+Math.min(2,m.length-1);const seq=[...Array(len+1)].map((_,i)=>map[m[i%m.length]]);const answer=seq.pop();
   const row=el('div','seq');seq.forEach(n=>row.append(el('div','',`<img alt="" src="${ICON(n)}">`)));const q=el('div','q','?');row.append(q);
   const choices=shuffle([...new Set([answer,...letters.map(L=>map[L]),icons[letters.length]])]).slice(0,3);if(!choices.includes(answer))choices[0]=answer;
   const opts=el('div','opts');shuffle(choices).forEach(n=>{const b=el('button','',`<img alt="${n}" src="${ICON(n)}">`);b.type='button';b.onclick=()=>{if(n===answer){b.classList.add('right');q.innerHTML=`<img alt="" src="${ICON(n)}">`;q.classList.remove('q');sfx.good();sparkleOn(q);k++;api.later(()=>k>=8?api.end({stars:miss<=1?3:miss<=3?2:1,title:'Pattern pros!',text:`You cracked all 8 patterns with <b>${miss}</b> wrong guess${miss===1?'':'es'}.`}):round(),900)}else{miss++;sfx.bad();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}};opts.append(b)});
   wrap.append(el('div','sub','Which one comes next?'),row,opts);setTimeout(()=>opts.firstChild.focus({preventScroll:true}),50)}
  round()}};
})();
