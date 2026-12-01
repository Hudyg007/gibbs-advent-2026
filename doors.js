/* Door screens: the storybook frame that every game and treat opens in, the shared game toolkit, and the 24 treats. */
(function(){
const css=`
#game{position:fixed;inset:0;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;z-index:20;display:grid;place-items:center;background:rgba(8,14,32,.55);backdrop-filter:blur(7px) brightness(.8);-webkit-backdrop-filter:blur(7px) brightness(.8);opacity:0;transition:opacity .45s;font-family:var(--ui)}
#game[hidden]{display:none!important}
#game.show{opacity:1}
.gbook{position:relative;width:min(1120px,calc(100vw - 20px));height:min(780px,calc(100dvh - 20px));border-radius:20px;padding:clamp(8px,1.4vmin,14px);
  background:radial-gradient(circle at 14px 14px,#fff0b8 0,#c99a3e 4px,#6b4a12 6px,transparent 7px),radial-gradient(circle at calc(100% - 14px) 14px,#fff0b8 0,#c99a3e 4px,#6b4a12 6px,transparent 7px),radial-gradient(circle at 14px calc(100% - 14px),#fff0b8 0,#c99a3e 4px,#6b4a12 6px,transparent 7px),radial-gradient(circle at calc(100% - 14px) calc(100% - 14px),#fff0b8 0,#c99a3e 4px,#6b4a12 6px,transparent 7px),linear-gradient(135deg,#8a5a34,#5a3519 40%,#7a4a28 60%,#4a2a12);box-shadow:0 0 0 2px #2a170a,inset 0 0 0 2px rgba(255,220,160,.25),0 30px 80px rgba(0,0,0,.6);transform:scale(.94) translateY(14px);transition:transform .5s cubic-bezier(.2,.8,.2,1.1)}
#game.show .gbook{transform:none}
.gpaper{position:relative;height:100%;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;color:var(--ink);
  background:radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.55),rgba(255,255,255,0) 60%),radial-gradient(ellipse at 50% 50%,#f8eed4 40%,#e9d3a4 100%);
  box-shadow:inset 0 0 40px rgba(120,70,20,.35)}
.gpaper::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .4 0 0 0 0 .22 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.ghead{position:relative;z-index:2;display:flex;align-items:center;gap:12px;padding:clamp(8px,1.6vmin,14px) clamp(12px,2vmin,20px) clamp(4px,1vmin,8px);border-bottom:2px dashed rgba(122,59,18,.25)}
.ghead .holly{width:clamp(34px,5.5vmin,54px);flex:none;transform:rotate(-14deg)}
.ghead .tt{flex:1;min-width:0}
.ghead .eb{font-size:clamp(11px,1.5vmin,14px);letter-spacing:.14em;text-transform:uppercase;color:#8a4a1c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ghead h2{margin:0;font-family:var(--tag);font-weight:400;font-size:clamp(20px,3.6vmin,36px);line-height:1.05;color:var(--berry);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gscore{font:600 clamp(14px,2.2vmin,22px)/1 var(--ui);background:#fff8e6;border:2px solid #d9b46a;border-radius:999px;padding:.4em .8em;white-space:nowrap;color:#5a2a0c}
.gscore:empty{display:none}
.gx{flex:none;width:clamp(38px,5.6vmin,50px);aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#fff0b8,#c99a3e 60%,#7a5216);color:#3b2414;font:700 clamp(18px,2.8vmin,26px)/1 var(--ui);box-shadow:0 2px 0 #5a3a0c}
.gx:focus-visible,.gbtn:focus-visible,.gstage button:focus-visible{outline:3px solid #2f6fd0;outline-offset:3px}
.gstage{position:relative;z-index:1;flex:1;min-height:0;overflow:hidden}
.gcanvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:pointer}
.gcenter{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.8vmin,16px);text-align:center;padding:16px;overflow:auto}
.gcenter .big{width:clamp(80px,18vmin,170px)}
.gcenter h3{margin:0;font-family:var(--tag);font-weight:400;font-size:clamp(26px,5.2vmin,52px);color:var(--berry);line-height:1.05;text-wrap:balance}
.gcenter p{margin:0;max-width:34em;font-size:clamp(15px,2.3vmin,22px);line-height:1.4;text-wrap:pretty}
.gcenter .tag{font-size:clamp(12px,1.7vmin,15px);letter-spacing:.12em;text-transform:uppercase;color:#2f6b45;font-weight:600}
.grow{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.gbtn{font:600 clamp(16px,2.5vmin,24px)/1 var(--ui);border:0;border-radius:999px;padding:.75em 1.5em;cursor:pointer;background:var(--berry);color:#fff;box-shadow:0 4px 0 #6d141c;transition:transform .1s}
.gbtn:active{transform:translateY(3px);box-shadow:0 1px 0 #6d141c}
.gbtn.green{background:#2f6b45;box-shadow:0 4px 0 #173f27}
.gbtn.ghost{background:#fff8e6;color:var(--ink);box-shadow:0 4px 0 #c9a868}
.gbtn.small{font-size:clamp(13px,1.9vmin,18px);padding:.6em 1.1em}
.stars{display:flex;gap:6px}.stars img{width:clamp(44px,9vmin,80px);transition:transform .4s}.stars img.off{filter:grayscale(1) opacity(.35)}
.stars img.pop{animation:starpop .5s both}
@keyframes starpop{0%{transform:scale(0) rotate(-90deg)}70%{transform:scale(1.25)}100%{transform:none}}
@keyframes gshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.shake{animation:gshake .35s}
.treat{position:absolute;inset:0;overflow:auto;padding:clamp(14px,3vmin,32px) clamp(16px,4vmin,48px);font-size:clamp(15px,2.2vmin,20px);line-height:1.5}
.treat .kind{font-size:clamp(12px,1.7vmin,15px);letter-spacing:.14em;text-transform:uppercase;color:#2f6b45;font-weight:600}
.treat h3{margin:.1em 0 .4em;font-family:var(--tag);font-weight:400;font-size:clamp(28px,5vmin,48px);color:var(--berry);line-height:1.05}
.treat h4{margin:1em 0 .3em;font-family:var(--tag);font-weight:400;font-size:clamp(20px,3vmin,28px);color:#7a3b12}
.treat .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 36px}
.treat ul,.treat ol{margin:.2em 0;padding-left:1.3em}.treat li{margin:.25em 0}
.treat .verse{white-space:pre-line;font-family:Georgia,serif;font-size:1.05em;margin:0 0 1em}
.treat .joke{background:#fff8e6;border:2px solid #e3c78a;border-radius:14px;padding:.8em 1em;margin:.7em 0;cursor:pointer}
.treat .joke b{display:block}.treat .joke span{display:block;color:#2f6b45;font-weight:600;margin-top:.3em;opacity:0;transition:opacity .3s}.treat .joke.open span{opacity:1}
.treat .joke small{color:#8a6a40}
.treat .fact{display:flex;gap:14px;align-items:flex-start;margin:.8em 0}.treat .fact img{width:clamp(36px,6vmin,56px);flex:none}
.treat .icon{float:right;width:clamp(80px,16vmin,150px);margin:0 0 10px 16px}
.treat .bar{display:flex;gap:12px;flex-wrap:wrap;margin-top:1.2em}
@media (min-width:601px) and (max-width:900px){.ghead .eb{letter-spacing:.05em;font-size:11px}}
@media (max-width:600px){.ghead .holly{display:none}.ghead{flex-wrap:wrap;row-gap:2px;justify-content:flex-end}.ghead .tt{order:1;flex:1 0 100%}.ghead .eb{font-size:10px;letter-spacing:.08em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ghead h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:21px}}
@media (prefers-reduced-motion:reduce){#game,.gbook{transition:none}.stars img.pop{animation:none}}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const root=document.createElement('div');root.id='game';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
root.innerHTML=`<div class="gbook"><div class="gpaper"><div class="ghead"><img class="holly" alt=""><div class="tt"><div class="eb" id="gEb"></div><h2 id="gTitle"></h2></div><div class="gscore" id="gScore" aria-live="polite"></div><button class="gx" id="gClose" aria-label="Close">✕</button></div><div class="gstage" id="gStage"></div></div></div>`;
document.body.append(root);root.querySelector('.holly').src=ICON('holly');
const stage=root.querySelector('#gStage'),scoreEl=root.querySelector('#gScore');

/* ---- small helpers every game uses ---- */
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),pick=a=>a[(R()*a.length)|0],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=(R()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const T=(f,t,d,v,ty)=>{try{if(typeof tone==='function')tone(f,t,d,v,ty)}catch(e){}};
const sfx={good:()=>{T(880,0,.25,.06,'triangle');T(1320,.07,.3,.05,'triangle')},bad:()=>{T(220,0,.25,.06,'triangle');T(180,.1,.3,.05,'triangle')},
  pop:()=>T(rnd(900,1300),0,.15,.06,'triangle'),tick:()=>T(1500,0,.05,.03,'square'),
  win:()=>[523,659,784,1047,1319].forEach((f,i)=>T(f,i*.11,.6,.06,'triangle')),
  note:(f,d=.35)=>{T(f,0,d,.08,'triangle');T(f*2,0,d*.7,.025)}};
const imgCache={};const pic=src=>{if(!imgCache[src]){const i=new Image();i.src=src;imgCache[src]=i}return imgCache[src]};
/* draw a painting like CSS object-fit:cover; returns the transform so games can map painting points to the screen */
function cover(ctx,img,w,h,ax=.5,ay=.5,dim=0){if(!img.complete||!img.naturalWidth){ctx.fillStyle='#1b2a52';ctx.fillRect(0,0,w,h);return null}
  const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*s,dh=img.naturalHeight*s,x=(w-dw)*ax,y=(h-dh)*ay;ctx.drawImage(img,x,y,dw,dh);
  if(dim){ctx.fillStyle=`rgba(10,16,36,${dim})`;ctx.fillRect(0,0,w,h)}return{x,y,s,dw,dh}}
function star5(ctx,x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath()}

let cur=null; // the running session: {cleanups:[], game, day}
function cleanup(){if(!cur)return;cur.cleanups.forEach(f=>{try{f()}catch(e){}});cur.cleanups=[];stage.innerHTML='';scoreEl.textContent=''}
function makeApi(){const c=cur;const api={stage,R,rnd,pick,shuffle,el,sfx,pic,cover,star5,ICON,ICON_IMG,
  on(t,ev,fn,o){t.addEventListener(ev,fn,o);c.cleanups.push(()=>t.removeEventListener(ev,fn,o))},
  later(fn,ms){const id=setTimeout(fn,ms);c.cleanups.push(()=>clearTimeout(id));return id},
  loop(fn){let last=performance.now(),id,dead=false;const step=now=>{if(dead)return;const dt=Math.min(.05,(now-last)/1000)*(window.__speed||1);last=now;if(fn(dt,now/1000)!==false)id=requestAnimationFrame(step)};id=requestAnimationFrame(step);const stop=()=>{dead=true;cancelAnimationFrame(id)};c.cleanups.push(stop);return stop},
  key(fn){c.key=fn;c.cleanups.push(()=>{c.key=null})},
  score(s){scoreEl.textContent=s},
  canvas(){const cv=el('canvas','gcanvas');stage.append(cv);const ctx=cv.getContext('2d');const o={c:cv,ctx,w:1,h:1,px:0,py:0};
    const fit=()=>{const d=Math.min(1.5,devicePixelRatio||1);o.w=Math.max(1,stage.clientWidth);o.h=Math.max(1,stage.clientHeight);cv.width=o.w*d;cv.height=o.h*d;ctx.setTransform(d,0,0,d,0,0);o.onfit&&o.onfit()};fit();api.on(window,'resize',fit);if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(cv.width!==Math.round(stage.clientWidth*Math.min(2,devicePixelRatio||1)))fit()});ro.observe(stage);c.cleanups.push(()=>ro.disconnect())}
    o.pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};return o},
  btn(label,cls,fn){const b=el('button','gbtn '+(cls||''),label);b.type='button';b.onclick=e=>{audioKick();fn(e)};return b},
  end(res){finish(res)},
  center(html){const d=el('div','gcenter',html);stage.append(d);return d}};
  return api}
function audioKick(){try{typeof audio==='function'&&audio()}catch(e){}}

/* ---- screens ---- */
function head(day,kind,title){root.querySelector('#gEb').textContent=`December ${day} · ${kind}`;root.querySelector('#gTitle').textContent=title}
function show(){if(!root.hidden)return;root.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('show')))}
function intro(day){cleanup();const g=GAMES[day];head(day,g.type,g.title);(g.preload||[]).forEach(pic);
  const api=makeApi();const d=api.center(`<img class="big" alt="" src="${ICON(g.icon)}"><div class="tag">${g.type} game · everyone plays together</div><h3>${g.title}</h3><p>${g.how}</p>`);
  const row=el('div','grow');row.append(api.btn(g.startLabel||'Let’s play!','',()=>play(day)),api.btn('Today’s treat','ghost',()=>treat(day)));d.append(row);
  setTimeout(()=>row.firstChild.focus({preventScroll:true}),60)}
function play(day){cleanup();const g=GAMES[day];head(day,g.type,g.title);cur.day=day;const api=makeApi();try{g.start(api)}catch(e){console.error(e);api.center('<h3>Oops</h3><p>This game hit a snag.</p>')}
  setTimeout(()=>{const f=stage.querySelector('button');f&&!stage.querySelector('canvas')&&f.focus({preventScroll:true})},80)}
function finish(res){const day=cur.day;cleanup();const g=GAMES[day];head(day,g.type,g.title);const api=makeApi();const s=res.stars==null?3:res.stars;
  const d=api.center(`<div class="stars">${[0,1,2].map(i=>`<img alt="" src="${ICON('star')}" class="${i<s?'pop':'off'}" style="animation-delay:${i*.18}s">`).join('')}</div><h3>${res.title||'Well done!'}</h3><p>${res.text||''}</p>`);
  const row=el('div','grow');row.append(api.btn('Today’s treat','green',()=>treat(day)),api.btn(g.againLabel||'Play again','ghost',()=>play(day)),api.btn('Back to the village','ghost',close));d.append(row);
  if(s>0)sfx.win();setTimeout(()=>row.firstChild.focus({preventScroll:true}),60);try{markPlayed&&markPlayed(day)}catch(e){}}
function treat(day){cleanup();const t=TREATS[day];head(day,'Today’s treat',t.title);const api=makeApi();
  const d=el('div','treat',`<div class="kind">${t.kind}</div><h3>${t.title}</h3>${t.html}`);stage.append(d);
  d.querySelectorAll('.joke').forEach(j=>{j.tabIndex=0;j.setAttribute('role','button');const o=()=>j.classList.toggle('open');j.onclick=o;j.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();o()}}});
  const bar=el('div','bar');if(GAMES[day])bar.append(api.btn(day===24?'Play the finale':'Play today’s game','green small',()=>intro(day)));bar.append(api.btn('Back to the village','ghost small',close));d.append(bar);
  setTimeout(()=>d.focus({preventScroll:true}),60);d.tabIndex=-1}
let onClose=null;
function close(){if(!cur)return;cleanup();cur=null;root.classList.remove('show');setTimeout(()=>{root.hidden=true},400);onClose&&onClose()}
root.querySelector('#gClose').onclick=close;

/* keyboard / TV remote: games get first go, then arrows move between buttons */
addEventListener('keydown',e=>{if(root.hidden||!cur)return;if(cur.key&&cur.key(e,true)){e.preventDefault();return}
  if(e.key==='Escape'){e.preventDefault();close();return}
  const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const dv=dirs[e.key];if(!dv)return;
  const all=[...root.querySelectorAll('button,[tabindex="0"]')].filter(b=>b.offsetParent&&!b.disabled);const a=document.activeElement;
  if(!root.contains(a)||a===root){all[0]&&all[0].focus();e.preventDefault();return}
  const ra=a.getBoundingClientRect(),ax=ra.left+ra.width/2,ay=ra.top+ra.height/2;let best=null,bd=1e9;
  for(const b of all){if(b===a)continue;const r=b.getBoundingClientRect(),dx=r.left+r.width/2-ax,dy=r.top+r.height/2-ay;const along=dx*dv[0]+dy*dv[1];if(along<=4)continue;const across=Math.abs(dx*dv[1]-dy*dv[0]);const sc=along+across*2.5;if(sc<bd){bd=sc;best=b}}
  if(best){best.focus();e.preventDefault()}},true);
addEventListener('keyup',e=>{if(!root.hidden&&cur&&cur.key)cur.key(e,false)},true);

window.DOORS={open(day,mode,whenClosed){onClose=whenClosed;cur={cleanups:[],day};show();(mode==='treat'?treat:intro)(day)},close,get open_(){return!!cur}};

/* =============== the 24 treats (all original writing, or carols in the public domain) =============== */
const recipe=(icon,intro,serves,ing,steps,tip)=>`<img class="icon" alt="" src="${ICON(icon)}"><p>${intro}</p><div class="cols"><div><h4>You’ll need</h4><p style="margin:0;color:#8a6a40">${serves}</p><ul>${ing.map(i=>`<li>${i}</li>`).join('')}</ul></div><div><h4>Let’s make it</h4><ol>${steps.map(i=>`<li>${i}</li>`).join('')}</ol></div></div>${tip?`<p><b>Grown-up tip:</b> ${tip}</p>`:''}`;
const movie=(icon,year,rated,why,snack)=>`<img class="icon" alt="" src="${ICON(icon)}"><p><b>${year} · ${rated}</b></p><p>${why}</p><h4>Make it a movie night</h4><p>${snack}</p>`;
const carol=(icon,note,verses)=>`<img class="icon" alt="" src="${ICON(icon)}"><p>${note}</p>${verses.map(v=>`<p class="verse">${v}</p>`).join('')}`;
const jokes=list=>`<p>Tap each joke to see the answer. Take turns reading them out loud!</p>${list.map(([q,a])=>`<div class="joke"><b>${q}</b><span>${a}</span><small>tap for the answer</small></div>`).join('')}`;
const facts=list=>list.map(([i,f])=>`<div class="fact"><img alt="" src="${ICON(i)}"><div>${f}</div></div>`).join('');

const TREATS={
1:{kind:'Recipe',title:'Snowy Hot Chocolate',html:recipe('cocoa','The perfect start to December, and the same treat they serve on the night train to the North Pole. Make a mug for everyone and drink it while you explore the village.','Makes 4 mugs',
 ['4 cups of milk (any kind)','½ cup chocolate chips or chopped chocolate','2 tablespoons cocoa powder','2 tablespoons sugar','A pinch of salt','½ teaspoon vanilla','Mini marshmallows and whipped cream, for the snow on top'],
 ['Warm the milk in a pot over medium heat until it’s steaming, but not boiling.','Whisk in the cocoa powder, sugar and salt until there are no lumps.','Add the chocolate and keep whisking until it melts.','Take it off the heat and stir in the vanilla.','Pour into mugs and pile on a snowdrift of marshmallows and cream.'],
 'A candy cane makes a great stirring stick, and it adds a little peppermint.')},
2:{kind:'Carol',title:'Jingle Bells',html:carol('bell','Written by James Lord Pierpont in 1857. Some people say it was first sung for Thanksgiving, not Christmas! Sing along together, and shake something jingly on every “jingle”.',
 [`Dashing through the snow
In a one-horse open sleigh,
O’er the fields we go,
Laughing all the way;
Bells on bobtail ring,
Making spirits bright,
What fun it is to ride and sing
A sleighing song tonight!`,`<b>Chorus</b>
Jingle bells, jingle bells,
Jingle all the way!
Oh, what fun it is to ride
In a one-horse open sleigh, hey!
Jingle bells, jingle bells,
Jingle all the way!
Oh, what fun it is to ride
In a one-horse open sleigh!`])},
3:{kind:'Movie night',title:'The Polar Express',html:movie('bell','2004','Rated G','A boy who isn’t sure he believes any more hears a steam train screech to a stop outside his house on Christmas Eve. What follows is a wild ride to the North Pole, a hot chocolate song, and a sleigh bell that only believers can hear. Beautiful to look at on a big screen.','Make the Snowy Hot Chocolate from door 1, turn off the lights, and give everyone a “ticket” (a scrap of paper) to punch at the door.')},
4:{kind:'Jokes',title:'Cracker Jokes',html:jokes([['What do you call a snowman with a six-pack?','An abdominal snowman.'],['Why did the gingerbread man go to the doctor?','He was feeling crumby.'],['What do elves learn at school?','The elf-abet.'],['What do you get if you cross a bell with a skunk?','Jingle smells!'],['Why is Santa so good at karate?','He has a black belt.'],['What’s a reindeer’s favourite game?','Stable tennis.'],['What do you call a train full of toffee?','A chew-chew train.']])},
5:{kind:'Fun facts',title:'Five Things You Didn’t Know',html:facts([['tree','Before Christmas lights, people put real lit candles on their trees. Families kept buckets of water close by, just in case!'],['candy','Candy canes were plain white for about 200 years. The red stripes only became popular in the early 1900s.'],['reindeer','Reindeer have eyes that change colour with the seasons: golden in summer and deep blue in winter, to help them see in the long Arctic nights.'],['stocking','Hanging stockings comes from an old story about Saint Nicholas dropping gold coins down a chimney, which landed in stockings drying by the fire.'],['snowflake','No two snowflakes are exactly alike, but almost every one has six sides.']])+`<h4>Tonight: write to Santa</h4><p>Today’s game is all about Santa’s mail, so write him a real letter! Address it to <b>Santa Claus, North Pole, H0H 0H0, Canada</b>. No stamp is needed, and Canada Post helps Santa write back. Put your own return address on it, and mail it early in December so his reply arrives before Christmas.</p>`},
6:{kind:'Recipe',title:'Gingerbread Villagers',html:recipe('gingerbread','Bake a whole village of gingerbread people, then decorate one to look like each person in the family. (And Willow, and maybe Fiero.)','Makes about 20 cookies',
 ['3 cups flour','1 tablespoon ground ginger','1 teaspoon cinnamon','¼ teaspoon cloves','1 teaspoon baking soda','¼ teaspoon salt','¾ cup soft butter','¾ cup brown sugar','1 egg','½ cup molasses','Icing and sweets to decorate'],
 ['Mix the flour, spices, baking soda and salt in a bowl.','In a big bowl, beat the butter and sugar until fluffy, then beat in the egg and molasses.','Stir the dry mix into the wet mix until it makes a dough. Wrap it and chill for an hour.','Roll it out on a floured counter to about the thickness of a coin, and cut out your people.','Bake at 350°F (175°C) for 8 to 10 minutes. Let them cool completely.','Decorate! Give each one a face, a scarf, buttons, or a very silly hairstyle.'],
 'Chilling the dough really matters: warm dough spreads and your people get very wide.')},
7:{kind:'Movie night',title:'Home Alone',html:movie('stocking','1990','Rated PG','Eight-year-old Kevin is accidentally left behind when his huge family flies to Paris for Christmas. When two bumbling burglars target the house, he turns it into the world’s most ridiculous obstacle course. Paint cans on ropes. Marbles. A blowtorch. Every age laughs at this one. (Yes, the kid is called Kevin. Dad, any comments?)','Make a big bowl of popcorn and give a point to whoever spots the most booby traps before they go off.')},
8:{kind:'Carol',title:'Deck the Halls',html:carol('holly','The tune is a very old Welsh song, and these English words were written in 1862. The “fa la la” parts are the best bit, so sing them as loudly as you like.',
 [`Deck the halls with boughs of holly,
Fa la la la la, la la la la!
’Tis the season to be jolly,
Fa la la la la, la la la la!
Don we now our gay apparel,
Fa la la, la la la, la la la!
Troll the ancient Yuletide carol,
Fa la la la la, la la la la!`,`See the blazing Yule before us,
Fa la la la la, la la la la!
Strike the harp and join the chorus,
Fa la la la la, la la la la!
Follow me in merry measure,
Fa la la, la la la, la la la!
While I tell of Yuletide treasure,
Fa la la la la, la la la la!`])},
9:{kind:'Jokes',title:'Snowman Giggles',html:jokes([['What do snowmen eat for breakfast?','Frosted Flakes.'],['How do snowmen get around?','They ride an icicle.'],['What do you call a snowman in July?','A puddle.'],['Where do snowmen keep their money?','In a snow bank.'],['What did one snowman say to the other?','“Do you smell carrots?”'],['Why was the snowman looking through the carrots?','He was picking his nose.']])},
10:{kind:'Fun facts',title:'Around the World',html:facts([['star','In Ukraine, a lot of people hide a little spider ornament in their Christmas tree. Finding a spiderweb on Christmas morning is said to bring good luck.'],['cookie','In the UK, children leave mince pies out for Father Christmas, and often a carrot for the reindeer.'],['gift','In Iceland there’s a tradition called the “Christmas book flood”: people give each other books on Christmas Eve and spend the night reading.'],['candle','In Sweden, on December 13th, the oldest girl in a family may wear a crown of candles and bring breakfast to everyone for St. Lucia’s Day.'],['mitten','In Japan, a very popular Christmas Eve dinner is fried chicken. People order it weeks in advance!'],['stocking','In France, children leave their shoes by the fireplace on Christmas Eve, hoping Père Noël will fill them with treats.']])},
11:{kind:'Recipe',title:'Snowflake Sugar Cookies',html:recipe('cookie','Soft, buttery cookies that are perfect for icing. Cut them into stars, trees and snowflakes. Buddy the elf would approve: sugar is one of his four main food groups (along with candy, candy canes and syrup).','Makes about 24 cookies',
 ['2¾ cups flour','1 teaspoon baking powder','½ teaspoon salt','1 cup soft butter','1 cup sugar','1 egg','1 teaspoon vanilla','Icing: 2 cups icing sugar, 3 tablespoons milk, food colouring, sprinkles'],
 ['Mix the flour, baking powder and salt.','Beat the butter and sugar until pale and fluffy, then beat in the egg and vanilla.','Mix in the dry ingredients. Chill the dough for 30 minutes.','Roll out and cut into shapes. Bake at 350°F (175°C) for 8 to 9 minutes, until just golden at the edges.','Stir the icing sugar and milk into a thick icing, colour it, and decorate the cooled cookies.'],
 'Put the icing in a zip bag and snip off a tiny corner for easy piping.')},
12:{kind:'Movie night',title:'Elf',html:movie('hat','2003','Rated PG','Buddy was raised by elves at the North Pole and has no idea he’s actually a very tall human. He heads to New York to find his real dad, wearing tights and eating spaghetti with maple syrup. It’s silly in the best way.','Serve “Buddy’s breakfast spaghetti”: a little pasta with maple syrup and sprinkles. Bonus points if anyone actually eats it.')},
13:{kind:'Carol',title:'We Wish You a Merry Christmas',html:carol('cookie','This one comes from the West Country of England and is a very old song. Carollers used to sing it at the door, hoping for a treat, which is why they ask for figgy pudding!',
 [`We wish you a merry Christmas,
We wish you a merry Christmas,
We wish you a merry Christmas
And a happy New Year!`,`<b>Chorus</b>
Good tidings we bring
To you and your kin;
We wish you a merry Christmas
And a happy New Year!`,`Now bring us some figgy pudding,
Now bring us some figgy pudding,
Now bring us some figgy pudding,
And bring some out here!`,`For we all like figgy pudding,
We all like figgy pudding,
We all like figgy pudding,
So bring some out here!`,`And we won’t go until we’ve got some,
We won’t go until we’ve got some,
We won’t go until we’ve got some,
So bring some out here!`])},
14:{kind:'Jokes',title:'Reindeer Riddles',html:jokes([['What do you call a reindeer with no eyes?','No eye deer!'],['What do reindeer hang on their Christmas trees?','Horn-aments.'],['Why did Rudolph get a bad report card?','He went down in history.'],['How does Santa keep track of all the fireplaces he’s visited?','He keeps a log.'],['What’s every elf’s favourite kind of music?','Elf-is Presley.'],['Why does Santa go down the chimney?','Because it soots him!']])},
15:{kind:'Fun facts',title:'All About Santa’s Sleigh',html:facts([['reindeer','Both male and female reindeer grow antlers. Males usually lose theirs in early winter, so the reindeer pulling a sleigh on Christmas Eve are probably girls!'],['gift','To visit every home on Christmas Eve, Santa would have to stop at more than a thousand houses every second.'],['bell','Sleigh bells weren’t just for fun. Horse-drawn sleighs were so quiet on snow that bells warned people they were coming.'],['star','Every year, NORAD (the North American air defence centre) tracks Santa’s flight on Christmas Eve. It started by accident in 1955 when a newspaper misprinted a phone number.'],['snowflake','The North Pole has no land under it at all, just ice floating on the Arctic Ocean.']])},
16:{kind:'Recipe',title:'Reindeer Crunch',html:recipe('reindeer','A sweet and salty snack mix that takes ten minutes and disappears even faster. Great for a movie night.','Fills a big bowl',
 ['8 cups popped popcorn','2 cups mini pretzels','1 cup red and green candy-coated chocolates','1 cup white chocolate chips','A handful of sprinkles'],
 ['Spread the popcorn and pretzels on a big tray lined with baking paper.','Melt the white chocolate in the microwave in 30-second bursts, stirring each time.','Drizzle it all over the popcorn and pretzels.','Quickly scatter the chocolates and sprinkles on top before it sets.','Let it harden for 20 minutes, then break it into chunks.'],
 'Little bags of this with a ribbon make great gifts for neighbours.')},
17:{kind:'Movie night',title:'The Muppet Christmas Carol',html:movie('candle','1992','Rated G','Charles Dickens’s famous story of grumpy Ebenezer Scrooge and the three ghosts who visit him on Christmas Eve, told by Kermit, Miss Piggy, Gonzo and a rat named Rizzo. Funny, a little bit spooky, and full of songs.','Make “Scrooge’s gruel”: a bowl of porridge each, with every topping you can find so it’s the least gruel-like gruel ever.')},
18:{kind:'Carol',title:'O Christmas Tree',html:carol('tree','This started out as a German folk song called “O Tannenbaum”, about a fir tree that stays green all winter. Hum it while you look at your tree tonight.',
 [`O Christmas tree, O Christmas tree,
How lovely are thy branches!
O Christmas tree, O Christmas tree,
How lovely are thy branches!
Not only green when summer’s here,
But also when ’tis cold and drear.
O Christmas tree, O Christmas tree,
How lovely are thy branches!`,`O Christmas tree, O Christmas tree,
Thou tree most fair and lovely!
O Christmas tree, O Christmas tree,
Thou tree most fair and lovely!
The sight of thee at Christmastide
Spreads hope and gladness far and wide.
O Christmas tree, O Christmas tree,
Thou tree most fair and lovely!`])},
19:{kind:'Jokes',title:'Elf Puns',html:jokes([['What do elves post on social media?','Elfies.'],['Why are Christmas trees bad at knitting?','They keep dropping their needles.'],['What did the stamp say to the Christmas card?','“Stick with me and we’ll go places.”'],['What kind of music do elves listen to?','Wrap music.'],['How do you know Santa is good at gardening?','He loves to hoe, hoe, hoe.'],['What did the ornament say to the tree?','“Quit hanging around!”']])},
20:{kind:'Fun facts',title:'Wintery Wonders',html:facts([['snowman','The biggest snowman ever built was over 37 metres tall, taller than a ten-storey building. It was made in Maine in 2008, and her name was Olympia.'],['snowflake','Snow isn’t really white. Snowflakes are clear ice, but they bounce light around so much that they look white.'],['mitten','Mittens keep your hands warmer than gloves, because your fingers share their heat with each other.'],['holly','Holly and ivy were used to decorate homes in winter long before Christmas, because they stay green when everything else is bare.'],['cocoa','Marshmallows were first made from the root of a plant called the marsh mallow, which grows in, yes, marshes.']])},
21:{kind:'Recipe',title:'Candy Cane Bark',html:recipe('candy','Two layers of chocolate with crushed candy canes on top. It looks like a snowy rooftop and only takes a few minutes of work.','Makes one tray',
 ['1½ cups dark or milk chocolate','1½ cups white chocolate','5 candy canes (or 15 small peppermints)','A few drops of peppermint extract (optional)'],
 ['Line a tray with baking paper.','Put the candy canes in a zip bag and bash them with a rolling pin. (This is the best job.)','Melt the dark chocolate and spread it over the tray. Chill for 10 minutes.','Melt the white chocolate, stir in the peppermint, and spread it on top.','Scatter the crushed candy canes all over and press them in gently.','Chill until hard, then snap into pieces.'],
 'Melt chocolate slowly in short bursts and stir often. If it gets too hot it turns thick and grainy.')},
22:{kind:'Movie night',title:'Arthur Christmas',html:movie('gift','2011','Rated PG','Santa’s high-tech operation runs like a military mission, until one present gets missed. Santa’s clumsy, Christmas-loving son Arthur sets off with his grandpa and a very old sleigh to deliver it before morning. Fast, funny and heart-warming.','Wrap one tiny present before the movie starts and see if anyone can guess what’s inside by the end.')},
23:{kind:'Carol',title:'Silent Night',html:carol('candle','First sung on Christmas Eve in 1818, in a little church in Austria, with just a guitar. The story goes that the church organ was broken. These English words are from 1859. Try singing it by candlelight (or phone light).',
 [`Silent night, holy night!
All is calm, all is bright.
Round yon virgin mother and child,
Holy infant so tender and mild,
Sleep in heavenly peace,
Sleep in heavenly peace.`,`Silent night, holy night!
Shepherds quake at the sight;
Glories stream from heaven afar,
Heavenly hosts sing Alleluia!
Christ the Saviour is born,
Christ the Saviour is born!`])},
24:{kind:'Christmas Eve',title:'’Twas the Night Before Christmas',html:`<img class="icon" alt="" src="${ICON('reindeer')}"><p>The famous poem “A Visit from St. Nicholas”, first printed in 1823. Read it aloud together tonight, one verse each, before bed.</p>
<p class="verse">’Twas the night before Christmas, when all through the house
Not a creature was stirring, not even a mouse;
The stockings were hung by the chimney with care,
In hopes that St. Nicholas soon would be there;</p>
<p class="verse">The children were nestled all snug in their beds;
While visions of sugar-plums danced in their heads;
And mamma in her ’kerchief, and I in my cap,
Had just settled our brains for a long winter’s nap,</p>
<p class="verse">When out on the lawn there arose such a clatter,
I sprang from my bed to see what was the matter.
Away to the window I flew like a flash,
Tore open the shutters and threw up the sash.</p>
<p class="verse">The moon on the breast of the new-fallen snow,
Gave a lustre of midday to objects below,
When what to my wondering eyes did appear,
But a miniature sleigh and eight tiny rein-deer,</p>
<p class="verse">With a little old driver so lively and quick,
I knew in a moment he must be St. Nick.
More rapid than eagles his coursers they came,
And he whistled, and shouted, and called them by name:</p>
<p class="verse">“Now, Dasher! now, Dancer! now Prancer and Vixen!
On, Comet! on, Cupid! on, Donner and Blitzen!
To the top of the porch! to the top of the wall!
Now dash away! dash away! dash away all!”</p>
<p class="verse">As dry leaves that before the wild hurricane fly,
When they meet with an obstacle, mount to the sky;
So up to the house-top the coursers they flew,
With the sleigh full of toys, and St. Nicholas too.</p>
<p class="verse">And then, in a twinkling, I heard on the roof
The prancing and pawing of each little hoof.
As I drew in my head, and was turning around,
Down the chimney St. Nicholas came with a bound.</p>
<p class="verse">He was dressed all in fur, from his head to his foot,
And his clothes were all tarnished with ashes and soot;
A bundle of toys he had flung on his back,
And he looked like a peddler just opening his pack.</p>
<p class="verse">His eyes, how they twinkled! his dimples, how merry!
His cheeks were like roses, his nose like a cherry!
His droll little mouth was drawn up like a bow,
And the beard of his chin was as white as the snow;</p>
<p class="verse">The stump of a pipe he held tight in his teeth,
And the smoke, it encircled his head like a wreath;
He had a broad face and a little round belly,
That shook when he laughed, like a bowlful of jelly.</p>
<p class="verse">He was chubby and plump, a right jolly old elf,
And I laughed when I saw him, in spite of myself;
A wink of his eye and a twist of his head
Soon gave me to know I had nothing to dread;</p>
<p class="verse">He spoke not a word, but went straight to his work,
And filled all the stockings; then turned with a jerk,
And laying his finger aside of his nose,
And giving a nod, up the chimney he rose;</p>
<p class="verse">He sprang to his sleigh, to his team gave a whistle,
And away they all flew like the down of a thistle.
But I heard him exclaim, ere he drove out of sight,
“Happy Christmas to all, and to all a good-night!”</p>
<h4>Merry Christmas!</h4>`},
};
window.TREATS=TREATS;
window.GAMES={};
window.GKIT={rnd,pick,shuffle,el,sfx,pic,cover,star5};
})();

/* Loader for games_early.js (doors 2, 5, 6, 8). Runs after the page's other game files. */
(function(){const go=()=>{const s=document.createElement('script');s.src='games_early.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for games_d.js (doors 17-24). Runs after the page's other game files; safe if village.html also adds a tag. */
(function(){const go=()=>{if(window.__gamesD)return;const s=document.createElement('script');s.src='games_d.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for games_mid.js (door 4 and doors 9-12). Runs after the page's other game files. */
(function(){const go=()=>{if(window.__gamesMid)return;window.__gamesMid=1;const s=document.createElement('script');s.src='games_mid.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for games_door1316.js (doors 13-16). Runs after the page's other game files. */
(function(){const go=()=>{if(window.__games1316)return;const s=document.createElement('script');s.src='games_door1316.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for games_door58.js (doors 5 and 8: Hot Cocoa Service, Ticket Punch). Runs after the page's other game files. */
(function(){const go=()=>{if(window.__games58)return;const s=document.createElement('script');s.src='games_door58.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for games_door2324.js (doors 23 and 24, rebuilt). Runs after the page's other game files. */
(function(){const go=()=>{if(window.__games2324Load)return;window.__games2324Load=1;const s=document.createElement('script');s.src='games_door2324.js';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();

/* Loader for chapters.js (movie chapters: new door order, chapter title cards, chapter labels). Runs after the page's other game files. */
(function(){const go=()=>{if(window.__chaptersLoad)return;window.__chaptersLoad=1;const s=document.createElement('script');s.src='chapters.js?v=12011409';s.charset='utf-8';document.head.append(s)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();
/* Loader for sound.js (music, title-card stings, sound button) and sfxbank.js (sound effect files in sfx/). */
(function(){const go=()=>{if(window.__soundLoad)return;window.__soundLoad=1;['sound.js','sfxbank.js'].forEach(f=>{const s=document.createElement('script');s.src=f+'?v=12011409';s.charset='utf-8';document.head.append(s)})};if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go()})();
