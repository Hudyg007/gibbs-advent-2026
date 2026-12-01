/* Movie chapters: the 24 doors are grouped into chapters by the film that inspired each game.
   - Reorders which game opens on which door (REORDER below), without touching any game file.
   - Plays a cinematic title card when a door opens (full opening titles on a chapter's first door, a short scene card after that).
   - Adds chapter labels to the game frame, the door card, the village number tags, the finish screen, and a "Chapters" programme.
   All art here is original, coded on canvas. Loaded by a small loader at the end of doors.js.
   To undo the new door order, set REORDER=false (chapters then follow the original door numbers' movies). */
(function(){
if(window.CHAPTERS||!window.DOORS)return;
const REORDER=true;
/* new door -> door number the game was originally built for */
const ORIG={1:5,2:1,3:3,4:18,5:14,6:8,7:20,8:19,9:2,10:13,11:9,12:17,13:16,14:22,15:4,16:15,17:10,18:21,19:7,20:23,21:6,22:12,23:11,24:24};

/* ---------- door order: a view over GAMES that maps each door to its new game ---------- */
if(REORDER&&window.GAMES&&!window.GAMES_RAW){const RAW=window.GAMES;window.GAMES_RAW=RAW;
  window.GAMES=new Proxy(RAW,{get(t,k){if(typeof k==='string'&&ORIG[k]!=null)return Reflect.get(t,String(ORIG[k]));return Reflect.get(t,k)}});}

/* ---------- chapter data ---------- */
const CH=[
 {id:'pro',kick:'Prologue',short:'Prologue',title:'Our Story Begins',tag:'A Christmas in twenty-four doors.',quote:'',credit:'',days:[],c:'#f2c46a'},
 {id:'polar',kick:'Chapter One',short:'Ch. 1',title:'The Polar Express',tag:'One night train. One golden ticket. Next stop, the North Pole.',quote:'“All aboard!”',credit:'Inspired by the 2004 film',days:[1,2,3,4,5,6],c:'#e8b84a'},
 {id:'home',kick:'Chapter Two',short:'Ch. 2',title:'Home Alone',tag:'One house. Two burglars. Zero grown-ups.',quote:'“This is my house. I have to defend it.”',credit:'Inspired by the 1990 film',days:[7,8,9,10],c:'#e0353d'},
 {id:'elf',kick:'Chapter Three',short:'Ch. 3',title:'Elf',tag:'Raised at the North Pole. Totally lost in the big city.',quote:'“Son of a nutcracker!”',credit:'Inspired by the 2003 film',days:[11,12,13,14],c:'#45b14f'},
 {id:'int',kick:'Intermission',short:'Interval',title:'Intermission',tag:'Stretch your legs and top up the cocoa. The show resumes shortly.',quote:'',credit:'',days:[15,16],c:'#d9a441'},
 {id:'grinch',kick:'Chapter Four',short:'Ch. 4',title:'The Grinch',tag:'Someone sneaky and green is stealing Christmas.',quote:'“Maybe Christmas doesn’t come from a store.”',credit:'Inspired by the Dr. Seuss classic',days:[17,18,19,20],c:'#8cc63f'},
 {id:'chron',kick:'Chapter Five',short:'Ch. 5',title:'The Christmas Chronicles',tag:'Two kids, one camera, and a Santa who needs a hand.',quote:'',credit:'Inspired by the 2018 film',days:[21,22,23,24],c:'#d23a3a'}];
/* without the new order, chapters follow the movie of each original door */
if(!REORDER){const by={pro:[1,4,15],polar:[3,5,8,14,18],home:[2,13,19,20],elf:[9,16,17,22],int:[],grinch:[7,10,21,23],chron:[6,11,12,24]};CH.forEach(c=>c.days=by[c.id]);CH[4].days=[];}
const NOD={1:'All aboard! Hot chocolate is served in the dining car.',2:'Outside the train window, the first snow is falling.',3:'The train slides off the rails onto a frozen lake.',4:'A golden ticket escapes out of the window.',5:'At the North Pole, the letters to Santa pile up.',6:'On the way home, the conductor punches one word into every ticket.',
 7:'Home alone, someone has to do the shopping.',8:'Make the burglars think the house is full of guests.',9:'They’re coming tonight. Booby-trap the house!',10:'Escape to the treehouse on the zip line.',
 11:'An elf in the big city learns about traffic. The hard way.',12:'Santa’s coming! Decorate everything overnight.',13:'An all-night masterpiece on a two-knob drawing board.',14:'The four main food groups: candy, candy canes, candy corn and syrup.',
 15:'Out on the frozen lake while the reels are changed.',16:'How much can you remember from the story so far?',
 17:'Tiptoe through the houses while the whole town sleeps.',18:'Every stocking in town, in one night.',19:'Pile up the loot for the climb up the mountain.',20:'High on the mountaintop, the sleigh starts to wobble…',
 21:'Two kids set up a camera to catch Santa in the act.',22:'The sleigh crashed and the reindeer are loose in the city!',23:'Santa’s stuck in a cell, so he starts a band.',24:'Every present delivered before sunrise.'};
const chOf=d=>CH.find(c=>c.days.includes(d));
const info=d=>{const c=chOf(d);if(!c)return null;const i=c.days.indexOf(d);return{c,i,n:c.days.length,first:i===0,last:i===c.days.length-1,next:CH[CH.indexOf(c)+1]}};
const gTitle=d=>{try{const g=window.GAMES&&GAMES[d];return g&&g.title||''}catch(e){return''}};
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* ---------- movie-night treats line up with the chapters ---------- */
try{const T=window.TREATS;if(T&&REORDER){const mv=(icon,year,why,snack)=>`<img class="icon" alt="" src="${ICON(icon)}"><p><b>${year}</b></p><p>${why}</p><h4>Make it a movie night</h4><p>${snack}</p>`;
 if(T[17]&&/Muppet/.test(T[17].title)){
  T[15]&&(T[15].html+=`<h4>Intermission double feature, part 1</h4><p>Fancy a film tonight? <b>The Muppet Christmas Carol</b> (1992 · Rated G): grumpy Scrooge and three Christmas ghosts, told by Kermit, Miss Piggy and Gonzo. Funny, a little spooky and full of songs.</p>`);
  T[17]={kind:'Movie night',title:'The Grinch',html:mv('ornament','2018 (animated) or 2000 · Rated PG','A grumpy green hermit on a mountain above Whoville decides to steal Christmas: every present, every stocking, every last crumb. Then a whole town sings anyway, and a heart that was two sizes too small starts to grow. Pick the cosy animated one for little ones or the sillier 2000 one.','Make “Grinch kebabs”: a green grape, a banana slice, a strawberry and a mini marshmallow on a toothpick, like a tiny Santa hat. Everyone shouts “WHOOO!” whenever Whoville is mentioned.')};}
 if(T[22]&&/Arthur/.test(T[22].title)){
  T[16]&&(T[16].html+=`<h4>Intermission double feature, part 2</h4><p>Another one for the list: <b>Arthur Christmas</b> (2011 · Rated PG). Santa’s high-tech operation misses one present, so his clumsy son Arthur and Grandsanta take an ancient sleigh to deliver it before morning.</p>`);
  T[22]={kind:'Movie night',title:'The Christmas Chronicles',html:mv('reindeer','2018 · Rated PG · on Netflix','Two siblings set up a camera on Christmas Eve to catch Santa on tape, and end up stowed away in his sleigh. One crash later, the reindeer are loose in the city, the presents are lost and Santa is stuck in a cell, so it’s up to the kids to save Christmas. There’s a sequel too.','Before you press play, hide a phone on the mantel to “catch Santa”. Watch the recording after the film and see who sneaked to the cookies.')};}
}
 /* Movie nights on Fridays (Hudson, Dec 1): Polar Express Fri 4, Elf Fri 11, Grinch Fri 18 (each swaps with its neighbour); jokes 14<->19 so Elf Puns sit in the Elf chapter */
 if(T[3]&&/Polar/.test(T[3].title)){const sw=(a,b)=>{const x=T[a];T[a]=T[b];T[b]=x};sw(3,4);sw(11,12);sw(17,18);sw(14,19);}
}catch(e){console.warn('chapters: treats',e)}

/* ---------- styles ---------- */
const fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Limelight&family=Ultra&family=Mountains+of+Christmas:wght@700&family=Chewy&family=Cinzel+Decorative:wght@700;900&display=swap';document.head.append(fl);
const css=`
#chap{position:fixed;inset:0;z-index:60;overflow:hidden;background:#000;opacity:0;transition:opacity .5s;color:#fff;font-family:var(--ui,system-ui)}
#chap.on{opacity:1}#chap[hidden]{display:none}
#chap.door{opacity:1;transition:clip-path .85s cubic-bezier(.3,.7,.2,1),border-radius .85s;will-change:clip-path}
#chap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#chap .cbar{position:absolute;left:0;right:0;height:var(--bh,8vh);background:#000;z-index:3;transition:height 1s cubic-bezier(.2,.8,.2,1)}
#chap .cbar.t{top:0}#chap .cbar.b{bottom:0}
#chap.scene{--bh:6vh}
#chap .cgrain{position:absolute;inset:-50%;z-index:2;pointer-events:none;opacity:.13;mix-blend-mode:overlay;animation:cgr .6s steps(5) infinite;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
@keyframes cgr{0%{transform:translate(0,0)}20%{transform:translate(-7%,4%)}40%{transform:translate(5%,-6%)}60%{transform:translate(-3%,8%)}80%{transform:translate(8%,2%)}100%{transform:translate(0,0)}}
#chap .cvig{position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse 70% 60% at 50% 50%,rgba(0,0,0,0) 30%,rgba(0,0,0,.55) 100%)}
#chap .ctext{position:absolute;z-index:4;left:50%;top:46%;transform:translate(-50%,-50%);width:min(1100px,calc(100vw - 32px));text-align:center;display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.6vmin,16px)}
#chap .ctext::before{content:"";position:absolute;inset:-14% -10%;z-index:-1;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,.62),rgba(0,0,0,.25) 50%,rgba(0,0,0,0) 72%);pointer-events:none}
#chap .ckick{display:flex;align-items:center;gap:.8em;font:600 clamp(12px,2.1vmin,20px)/1 var(--ui);letter-spacing:.38em;text-transform:uppercase;color:var(--chc);text-shadow:0 2px 8px rgba(0,0,0,.8)}
#chap .ckick i{display:block;width:clamp(24px,7vmin,80px);height:2px;background:linear-gradient(90deg,transparent,var(--chc))}#chap .ckick i:last-child{transform:scaleX(-1)}
#chap .ctitle{margin:0;font-weight:400;line-height:.98;font-size:calc(clamp(40px,min(12vw,15vh),150px)*var(--tz,1));text-wrap:balance;filter:drop-shadow(0 4px 14px rgba(0,0,0,.65))}
#chap .ctag{font:500 clamp(15px,2.6vmin,26px)/1.3 var(--ui);color:#fff3dc;max-width:30em;text-wrap:balance;text-shadow:0 2px 10px rgba(0,0,0,.9)}
#chap .cquote{font:italic 400 clamp(16px,2.8vmin,28px)/1.2 Georgia,serif;color:var(--chc);text-shadow:0 2px 10px rgba(0,0,0,.9)}
#chap .cquote:empty,#chap .ctag:empty{display:none}
#chap .cscene{margin-top:clamp(6px,2vmin,22px);display:flex;flex-direction:column;align-items:center;gap:clamp(4px,1vmin,10px)}
#chap .cframes{display:flex;gap:6px;padding:5px 8px;background:#111;border-radius:4px;box-shadow:0 0 0 1px rgba(255,255,255,.12);position:relative}
#chap .cframes::before,#chap .cframes::after{content:"";position:absolute;left:4px;right:4px;height:3px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 4px,transparent 4px 9px)}
#chap .cframes::before{top:1px}#chap .cframes::after{bottom:1px}
#chap .cframes b{display:block;width:clamp(16px,3vmin,28px);height:clamp(11px,2vmin,18px);margin:3px 0;border-radius:2px;background:#2a2a2a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
#chap .cframes b.done{background:color-mix(in srgb,var(--chc) 55%,#222)}
#chap .cframes b.now{background:var(--chc);box-shadow:0 0 12px var(--chc);animation:cnow 1.2s ease-in-out infinite}
@keyframes cnow{50%{filter:brightness(1.5)}}
#chap .cslab{font:600 clamp(11px,1.7vmin,16px)/1 var(--ui);letter-spacing:.3em;text-transform:uppercase;color:rgba(255,240,215,.8)}
#chap .cstitle{font-weight:400;font-size:clamp(24px,4.6vmin,48px);line-height:1.05;text-shadow:0 3px 12px rgba(0,0,0,.9)}
#chap .cnod{font:italic 400 clamp(14px,2.3vmin,22px)/1.3 Georgia,serif;color:#f6e7c8;max-width:32em;text-wrap:balance;text-shadow:0 2px 8px rgba(0,0,0,.9)}
#chap .cgo{position:absolute;z-index:5;right:max(16px,3vw);bottom:calc(var(--bh,8vh) + 14px);font:600 clamp(14px,2.2vmin,20px)/1 var(--ui);color:#1c1208;background:var(--chc);border:0;border-radius:999px;padding:.7em 1.3em;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5);opacity:0;transition:opacity .6s}
#chap .cgo:focus-visible{outline:3px solid #fff;outline-offset:3px}
#chap.ready .cgo{opacity:1}
#chap .ccredit{position:absolute;z-index:5;left:max(16px,3vw);bottom:calc(var(--bh,8vh) + 20px);font:500 clamp(10px,1.5vmin,14px)/1.2 var(--ui);letter-spacing:.14em;text-transform:uppercase;color:rgba(255,240,215,.6);max-width:45vw}
#chap .cprog{position:absolute;z-index:5;left:0;bottom:var(--bh,8vh);height:3px;background:var(--chc);opacity:.7;width:0}
#chap.run .cprog{width:100%;transition:width var(--dur,6s) linear}
/* reveal */
#chap .rv{opacity:0;transform:translateY(14px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.2,.8,.2,1)}
#chap.go .rv{opacity:1;transform:none}
#chap.go .rv.d1{transition-delay:.25s}#chap.go .rv.d2{transition-delay:.9s}#chap.go .rv.d3{transition-delay:1.5s}#chap.go .rv.d4{transition-delay:2.1s}#chap.go .rv.d5{transition-delay:2.7s}
#chap.scene.go .rv.d2{transition-delay:.45s}#chap.scene.go .rv.d3{transition-delay:.7s}#chap.scene.go .rv.d4{transition-delay:.95s}#chap.scene.go .rv.d5{transition-delay:1.2s}
#chap .ctitle.rv{transform:scale(.92);letter-spacing:.12em;transition:opacity 1.4s ease,transform 2.2s cubic-bezier(.2,.8,.2,1),letter-spacing 2.4s cubic-bezier(.2,.8,.2,1)}
#chap.go .ctitle.rv{transform:none;letter-spacing:var(--ls,.02em)}
#chap.scene .ctitle{font-size:clamp(20px,4vmin,40px)}
#chap.scene .ctag,#chap.scene .cquote{display:none}
#chap.scene .cstitle{font-size:clamp(34px,7.5vmin,78px)}
@media (prefers-reduced-motion:reduce){#chap .rv,#chap .ctitle.rv{transition:opacity .3s;transform:none}#chap .cgrain{animation:none}}
/* chapter themes */
.chT-pro{--chc:#f2c46a}.chT-pro .ctitle,.chT-pro .cstitle{font-family:"IM Fell English SC",Georgia,serif;color:#fff2d6;--tz:.95}
.chT-polar{--chc:#f0c35a}.chT-polar .ctitle,.chT-polar .cstitle{font-family:Limelight,Georgia,serif;--tz:.82;--ls:.04em;background:linear-gradient(180deg,#fff7d6 0%,#f4cf6e 45%,#b9821f 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.chT-home{--chc:#ff5a5f}.chT-home .ctitle,.chT-home .cstitle{font-family:Ultra,Georgia,serif;color:#e8343c;text-shadow:0 3px 0 #fff3e0,0 6px 0 #7a1016;--tz:.9}
.chT-home .cquote{color:#ffe2b8}.chT-home .ctext::before{background:radial-gradient(ellipse at 50% 50%,rgba(8,6,20,.82),rgba(8,6,20,.45) 55%,rgba(0,0,0,0) 75%)}.chT-home .cbar{background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 6px,transparent 6px 26px),repeating-linear-gradient(0deg,rgba(0,0,0,.35) 0 8px,transparent 8px 22px),repeating-linear-gradient(90deg,#8e1218 0 22px,#1d4a2c 22px 34px,#8e1218 34px 56px,#0f2e1a 56px 60px),#8e1218}
.chT-elf{--chc:#ffd84a}.chT-elf .ctitle,.chT-elf .cstitle{font-family:"Mountains of Christmas",Georgia,serif;font-weight:700;color:#57c95f;text-shadow:0 3px 0 #0e4a1f,0 0 28px rgba(255,216,74,.55);--tz:1.7}
.chT-elf .cbar{background:repeating-linear-gradient(-45deg,#d8282f 0 18px,#fff8ee 18px 36px,#2f9a45 36px 54px,#fff8ee 54px 72px)}
.chT-elf .cbar.t{box-shadow:inset 0 -3px 0 rgba(0,0,0,.35)}.chT-elf .cbar.b{box-shadow:inset 0 3px 0 rgba(0,0,0,.35)}
.chT-int{--chc:#f4c868}.chT-int .ctitle,.chT-int .cstitle{font-family:Limelight,Georgia,serif;color:#ffe3a0;text-shadow:0 0 24px rgba(255,190,80,.7);--tz:.8;--ls:.08em}
.chT-grinch{--chc:#a6e05a}.chT-grinch .ctitle,.chT-grinch .cstitle{font-family:Chewy,"Trebuchet MS",sans-serif;color:#95d145;text-shadow:0 4px 0 #2d5a10,0 0 30px rgba(255,120,170,.55);--tz:1.05}
.chT-grinch.go .ctitle{animation:cwob 3s ease-in-out 2.4s infinite}
@keyframes cwob{25%{transform:rotate(-2deg)}75%{transform:rotate(2deg)}}
.chT-grinch .cbar{background:repeating-linear-gradient(90deg,#e2557a 0 30px,#f39ab4 30px 60px)}
.chT-chron{--chc:#ffcf6a}.chT-chron .ctitle,.chT-chron .cstitle{font-family:"Cinzel Decorative",Georgia,serif;font-weight:900;--tz:.62;background:linear-gradient(180deg,#fff4cf,#f1c158 50%,#a46c16);-webkit-background-clip:text;background-clip:text;color:transparent}
.chT-polar .cstitle,.chT-chron .cstitle{text-shadow:none;filter:drop-shadow(0 3px 8px rgba(0,0,0,.9))}
.chT-chron .ctitle{filter:drop-shadow(0 0 18px rgba(220,40,40,.6)) drop-shadow(0 4px 10px rgba(0,0,0,.8))}
/* game frame */
#game .ghead::after{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:var(--chc,transparent)}
#game .eb .chx{font-weight:700;color:var(--chd,#8a4a1c)}
#game .chnote{font:italic 400 clamp(14px,2.1vmin,20px)/1.35 Georgia,serif;color:#5a3a1c;max-width:32em}
#game .chnote b{font-style:normal;color:var(--chd,#8a4a1c)}
/* village door card */
.card .cchap{font:600 clamp(11px,1.5vh,14px)/1.2 var(--ui);letter-spacing:.14em;text-transform:uppercase;color:#fff;background:var(--chd,#7a3b12);border-radius:999px;padding:.35em .9em;display:inline-block;margin:.1em 0 .4em}
/* village number tags */
.spot[data-ch] .disc{box-shadow:0 0 0 2px var(--brass),0 0 0 5px var(--chd),0 3px 8px rgba(0,0,0,.55)}
.spot.today[data-ch] .disc{box-shadow:0 0 0 2px var(--brass-hi),0 0 0 5px var(--chd),0 0 18px 4px rgba(255,214,120,.8)}
.spot .chpill{position:absolute;left:50%;top:100%;transform:translate(-50%,8px);white-space:nowrap;font:600 12px/1 var(--ui);letter-spacing:.04em;color:#fff;background:var(--chd);border:1.5px solid rgba(255,255,255,.7);border-radius:999px;padding:5px 9px;box-shadow:0 3px 8px rgba(0,0,0,.5);opacity:0;transition:opacity .3s;pointer-events:none}
.spot.today .chpill,.spot:hover .chpill,.spot:focus-visible .chpill{opacity:1}
body.zoomed .spot .chpill{opacity:0}
/* programme */
#chBtn{left:50%;transform:translateX(-50%);top:calc(14px + env(safe-area-inset-top,0px));padding:8px 14px;font:600 14px/1 var(--ui);color:#fff;cursor:pointer;display:flex;align-items:center;gap:7px;z-index:6}
#chBtn svg{width:18px;height:18px}
@media (max-width:640px){#chBtn{left:auto;right:max(16px,env(safe-area-inset-right,0px));top:auto;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:none}}
#prog{position:fixed;inset:0;z-index:55;display:grid;place-items:center;background:rgba(5,8,20,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .35s;font-family:var(--ui)}
#prog.on{opacity:1}#prog[hidden]{display:none}
#prog .pbox{position:relative;width:min(980px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;border-radius:18px;color:#f8ecd6;
 background:radial-gradient(ellipse at 50% 0%,#5a1420 0%,#2a0a12 60%,#16060a 100%);box-shadow:0 0 0 2px #c99a3e,0 0 0 5px #3a1a0c,0 30px 80px rgba(0,0,0,.7);padding:clamp(14px,3vmin,30px)}
#prog .phead{text-align:center;margin:0 0 clamp(10px,2vmin,20px)}
#prog .phead .k{font:600 12px/1 var(--ui);letter-spacing:.4em;text-transform:uppercase;color:#f2c46a}
#prog .phead h2{margin:.25em 0 .15em;font:400 clamp(30px,6vmin,56px)/1 Limelight,Georgia,serif;color:#ffe3a0;text-shadow:0 0 20px rgba(255,190,80,.5)}
#prog .phead p{margin:0;font-size:clamp(13px,1.9vmin,16px);color:#e6d3b4}
#prog .bulbs{position:absolute;left:14px;right:14px;height:8px;background:radial-gradient(circle,#ffe7a3 0 2.5px,rgba(255,200,90,.35) 3.5px,transparent 4.5px) 0 0/22px 8px repeat-x;animation:pb 1.2s steps(2) infinite}
#prog .bulbs.t{top:8px}#prog .bulbs.b{bottom:8px}
@keyframes pb{50%{background-position:11px 0}}
#prog .pch{display:grid;grid-template-columns:minmax(150px,240px) 1fr;gap:12px 18px;align-items:center;padding:12px 14px;margin:8px 0;border-radius:12px;background:rgba(255,255,255,.05);box-shadow:inset 4px 0 0 var(--chc)}
#prog .pch .t .k{font:600 11px/1 var(--ui);letter-spacing:.24em;text-transform:uppercase;color:var(--chc)}
#prog .pch .t h3{margin:.2em 0 0;font-weight:400;font-size:clamp(20px,3vmin,28px);line-height:1.05}
#prog .pch .t small{display:block;margin-top:4px;color:#cdb796;font-size:12px}
#prog .pch.cur{background:rgba(255,255,255,.1);box-shadow:inset 4px 0 0 var(--chc),0 0 0 1px var(--chc)}
#prog .chips{display:flex;flex-wrap:wrap;gap:8px}
#prog .chip{font:600 13px/1.1 var(--ui);color:#2a160a;background:#f6e6c4;border:0;border-radius:10px;padding:8px 11px;cursor:pointer;text-align:left;display:flex;gap:7px;align-items:center}
#prog .chip b{font-family:var(--numf,Georgia);color:var(--chd);font-size:15px}
#prog .chip.lock{background:rgba(255,255,255,.08);color:#b9a385;cursor:default}
#prog .chip.lock b{color:#b9a385}
#prog .chip.today{background:var(--chc);box-shadow:0 0 14px var(--chc)}
#prog .chip:focus-visible,#prog .px:focus-visible{outline:3px solid #fff;outline-offset:2px}
#prog .px{position:absolute;top:12px;right:12px;width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 35% 30%,#fff0b8,#c99a3e 60%,#7a5216);color:#3b2414;font:700 20px/1 var(--ui);z-index:2}
@media (max-width:640px){#prog .pch{grid-template-columns:1fr}}
@media (min-width:1600px) and (min-height:900px){#prog .pbox{zoom:1.3}}
`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const DARK={pro:'#8a3a1c',polar:'#1d3a78',home:'#a3171f',elf:'#1f7a32',int:'#7a1f2b',grinch:'#4f8a1a',chron:'#9b1c1c'};
const FONT={pro:'"IM Fell English SC",Georgia,serif',polar:'Limelight,Georgia,serif',home:'Ultra,Georgia,serif',elf:'"Mountains of Christmas",Georgia,serif',int:'Limelight,Georgia,serif',grinch:'Chewy,sans-serif',chron:'"Cinzel Decorative",Georgia,serif'};

/* ---------- canvas art (all original) ---------- */
const TAU=Math.PI*2;
function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function sky(ctx,w,h,stops){const g=ctx.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>g.addColorStop(o,c));ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
function glow(ctx,x,y,r,c,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a==null?1:a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function mkStars(R,n){return[...Array(n)].map(()=>({x:R(),y:R()*.62,r:R()*1.3+.3,p:R()*TAU,s:.5+R()*2}))}
function drawStars(ctx,S,w,h,t,a=1){ctx.fillStyle='#fff';S.forEach(s=>{ctx.globalAlpha=a*(.35+.65*Math.abs(Math.sin(t*s.s+s.p)));ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r*Math.max(1,w/1400),0,TAU);ctx.fill()});ctx.globalAlpha=1}
function mkSnow(R,n){return[...Array(n)].map(()=>({x:R(),y:R(),z:.3+R()*.9,p:R()*TAU}))}
function drawSnow(ctx,S,w,h,t,col='#fff'){ctx.fillStyle=col;S.forEach(f=>{const y=((f.y+t*.05*f.z)%1.05)-.02,x=f.x+Math.sin(t*.8*f.z+f.p)*.012;ctx.globalAlpha=.35+.5*f.z;ctx.beginPath();ctx.arc(x*w,y*h,(1+2.4*f.z)*Math.max(1,Math.min(w,h)/800),0,TAU);ctx.fill()});ctx.globalAlpha=1}
function ridge(R,n,base,amp,jag){const p=[];let y=base;for(let i=0;i<=n;i++){y=base+(R()-.5)*amp*(i%2?1:jag);p.push(y)}return p}
function drawRidge(ctx,p,w,h,fill,cap){ctx.beginPath();ctx.moveTo(0,h);p.forEach((y,i)=>ctx.lineTo(i/(p.length-1)*w,y*h));ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 if(cap){ctx.save();ctx.clip();ctx.beginPath();p.forEach((y,i)=>{const x=i/(p.length-1)*w;i?ctx.lineTo(x,y*h):ctx.moveTo(x,y*h)});ctx.lineWidth=Math.max(2,h*.006);ctx.strokeStyle=cap;ctx.stroke();ctx.restore()}}
function pine(ctx,x,y,s,col,snow){ctx.fillStyle=col;for(let i=0;i<3;i++){const ty=y-s*(.35+i*.28),bw=s*(.42-i*.1);ctx.beginPath();ctx.moveTo(x,ty-s*.36);ctx.lineTo(x+bw,ty+s*.08);ctx.lineTo(x-bw,ty+s*.08);ctx.closePath();ctx.fill();
  if(snow){ctx.fillStyle=snow;ctx.beginPath();ctx.moveTo(x,ty-s*.36);ctx.lineTo(x+bw*.45,ty-s*.17);ctx.lineTo(x-bw*.45,ty-s*.17);ctx.closePath();ctx.fill();ctx.fillStyle=col}}
 ctx.fillRect(x-s*.04,y-s*.3,s*.08,s*.3)}
function heart(ctx,x,y,s){ctx.beginPath();ctx.moveTo(x,y+s*.35);ctx.bezierCurveTo(x-s*.9,y-s*.25,x-s*.45,y-s*.95,x,y-s*.45);ctx.bezierCurveTo(x+s*.45,y-s*.95,x+s*.9,y-s*.25,x,y+s*.35);ctx.closePath()}
function flake(ctx,x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.lineCap='round';for(let i=0;i<6;i++){ctx.rotate(TAU/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r);ctx.moveTo(0,-r*.55);ctx.lineTo(r*.22,-r*.75);ctx.moveTo(0,-r*.55);ctx.lineTo(-r*.22,-r*.75);ctx.stroke()}ctx.restore()}

const ART={
 pro:{init(R){return{st:mkStars(R,60),sn:mkSnow(R,90),fl:[...Array(14)].map(()=>({x:R(),y:R(),r:.02+R()*.05,s:.2+R()*.5,p:R()*TAU})),bk:[...Array(26)].map(()=>({x:R(),y:R(),r:.02+R()*.07,h:R()}))}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);const g=ctx.createRadialGradient(w*.5,h*.55,0,w*.5,h*.55,Math.max(w,h)*.75);g.addColorStop(0,'#c0703a');g.addColorStop(.35,'#6e1e2a');g.addColorStop(1,'#1c0610');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.save();ctx.globalCompositeOperation='screen';S.bk.forEach(b=>{const x=(b.x+Math.sin(t*.1+b.h*9)*.03)*w,y=(b.y+Math.cos(t*.08+b.h*7)*.03)*h;glow(ctx,x,y,b.r*m*2,b.h>.5?'rgba(255,200,110,.55)':'rgba(255,120,90,.45)',.5+.3*Math.sin(t+b.h*20))});ctx.restore();
   ctx.strokeStyle='rgba(255,240,220,.55)';S.fl.forEach(f=>{ctx.lineWidth=Math.max(1.2,f.r*m*.12);const y=((f.y+t*.025*f.s)%1.15-.07)*h;flake(ctx,(f.x+Math.sin(t*.3+f.p)*.02)*w,y,f.r*m,t*.2*f.s+f.p)});
   drawSnow(ctx,S.sn,w,h,t,'#fff6e8')}},
 polar:{init(R){return{st:mkStars(R,180),sn:mkSnow(R,120),m1:ridge(R,9,.56,.2,.35),m2:ridge(R,14,.67,.1,.5),tr:[...Array(60)].map(()=>({x:R(),s:.05+R()*.06})),smoke:[]}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);sky(ctx,w,h,[[0,'#030820'],[.5,'#0f2453'],[.78,'#2d4b7d'],[1,'#41618f']]);drawStars(ctx,S.st,w,h,t);
   ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<4;i++){ctx.beginPath();for(let x=0;x<=w;x+=w/48){const y=h*(.17+.045*i)+Math.sin(x/w*5+t*.35+i*1.3)*h*.05;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.lineWidth=h*.07;ctx.strokeStyle=`rgba(${70+i*25},${230-i*25},${190+i*10},.06)`;ctx.stroke()}ctx.restore();
   glow(ctx,w*.82,h*.2,m*.28,'rgba(255,240,200,.35)');ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.arc(w*.82,h*.2,m*.055,0,TAU);ctx.fill();
   {const mg=ctx.createLinearGradient(0,h*.4,0,h*.85);mg.addColorStop(0,'#6f8cbd');mg.addColorStop(.35,'#3b5688');mg.addColorStop(1,'#16284f');drawRidge(ctx,S.m1,w,h,mg,'rgba(240,246,255,.9)');const mg2=ctx.createLinearGradient(0,h*.55,0,h*.85);mg2.addColorStop(0,'#3d5a8e');mg2.addColorStop(1,'#0e1b3a');drawRidge(ctx,S.m2,w,h,mg2,'rgba(225,236,255,.6)')}
   const ty=h*.83;ctx.fillStyle='#0b1733';ctx.fillRect(0,ty,w,h-ty);S.tr.forEach(p=>pine(ctx,p.x*w,ty+h*.01,p.s*h,'#081127','rgba(220,232,255,.5)'));
   // trestle + rails
   ctx.fillStyle='#060d20';ctx.fillRect(0,ty-h*.004,w,h*.012);ctx.strokeStyle='rgba(180,200,240,.25)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,ty-h*.004);ctx.lineTo(w,ty-h*.004);ctx.stroke();
   for(let x=-((t*40)%40);x<w;x+=Math.max(18,w/48)){ctx.fillStyle='#050b1a';ctx.fillRect(x,ty+h*.008,3,h*.06)}
   // train
   const s=Math.max(26,h*.07),cars=4,cw=s*2.6,TL=cars*(cw+s*.18)+s*3.4,span=w+TL+w*.15,x0=(t*Math.max(60,w*.07)+w*.55)%span;
   for(let c=0;c<cars;c++){const cx=x0-(c+1)*(cw+s*.18);ctx.fillStyle='#070c1c';ctx.beginPath();ctx.roundRect(cx,ty-s*1.05,cw,s*.95,s*.12);ctx.fill();ctx.fillRect(cx-s*.05,ty-s*1.12,cw+s*.1,s*.1);
     for(let k=0;k<5;k++){const wx=cx+s*.22+k*(cw-s*.44)/4.6,wy=ty-s*.88;glow(ctx,wx+s*.18,wy+s*.2,s*.7,'rgba(255,200,110,.35)');ctx.fillStyle=(k+c)%4===1?'#ffe9b0':'#ffc866';ctx.fillRect(wx,wy,s*.36,s*.38)}
     ctx.fillStyle='#04070f';[.18,.82].forEach(f=>{ctx.beginPath();ctx.arc(cx+cw*f,ty-s*.05,s*.13,0,TAU);ctx.fill()})}
   ctx.fillStyle='#070c1c';ctx.beginPath();ctx.roundRect(x0-s*.1,ty-s*1.35,s*1.0,s*1.25,s*.08);ctx.fill();ctx.fillRect(x0-s*.18,ty-s*1.42,s*1.16,s*.12);
   glow(ctx,x0+s*.4,ty-s*.95,s*.6,'rgba(255,190,90,.45)');ctx.fillStyle='#ffc866';ctx.fillRect(x0+s*.18,ty-s*1.15,s*.42,s*.34);
   ctx.fillStyle='#070c1c';ctx.beginPath();ctx.roundRect(x0+s*.8,ty-s*.95,s*2.1,s*.8,s*.38);ctx.fill();ctx.fillRect(x0+s*2.2,ty-s*1.5,s*.26,s*.6);ctx.fillRect(x0+s*2.1,ty-s*1.58,s*.46,s*.12);ctx.beginPath();ctx.arc(x0+s*1.6,ty-s*.98,s*.17,Math.PI,0);ctx.fill();
   ctx.beginPath();ctx.moveTo(x0+s*2.9,ty-s*.35);ctx.lineTo(x0+s*3.3,ty-s*.02);ctx.lineTo(x0+s*2.8,ty-s*.02);ctx.fill();
   ctx.fillStyle='#04070f';[1.1,1.65,2.25].forEach(f=>{ctx.beginPath();ctx.arc(x0+s*f,ty-s*.1,s*.2,0,TAU);ctx.fill()});
   ctx.save();ctx.globalCompositeOperation='screen';const bx=x0+s*2.95,by=ty-s*.72;const bg=ctx.createLinearGradient(bx,by,bx+w*.4,by);bg.addColorStop(0,'rgba(255,236,170,.55)');bg.addColorStop(1,'rgba(255,236,170,0)');ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(bx,by-s*.06);ctx.lineTo(bx+w*.4,by-s*1.2);ctx.lineTo(bx+w*.4,by+s*1.1);ctx.lineTo(bx,by+s*.06);ctx.fill();glow(ctx,bx,by,s*.5,'rgba(255,246,210,.9)');ctx.restore();
   if(!S.lt||t-S.lt>.12){S.lt=t;S.smoke.push({x:x0+s*2.33,y:ty-s*1.6,r:s*.25,a:.55,vx:-w*.03})}
   S.smoke=S.smoke.filter(p=>p.a>0.02);S.smoke.forEach(p=>{p.y-=h*.0016;p.x+=p.vx*.016;p.r+=s*.01;p.a*=.982;glow(ctx,p.x,p.y,p.r*1.6,'rgba(225,232,250,.6)',p.a)});
   drawSnow(ctx,S.sn,w,h,t);
   // gold deco frame
   const fx=Math.max(12,w*.025),fy=Math.max(12,h*.11);ctx.strokeStyle='rgba(240,200,110,.55)';ctx.lineWidth=1.5;ctx.strokeRect(fx,fy,w-fx*2,h-fy*2);ctx.strokeRect(fx+6,fy+6,w-fx*2-12,h-fy*2-12);
   [[fx,fy,1,1],[w-fx,fy,-1,1],[fx,h-fy,1,-1],[w-fx,h-fy,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(0,0,m*.03*i,0,Math.PI/2);ctx.stroke()}ctx.restore()})}},
 home:{init(R){return{st:mkStars(R,90),sn:mkSnow(R,110),win:[...Array(9)].map(()=>({p:R()*TAU,k:R()<.6})),bulbs:[...Array(40)].map(()=>R())}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);sky(ctx,w,h,[[0,'#070a22'],[.55,'#1d1a44'],[.85,'#3b2c58'],[1,'#4a3a66']]);drawStars(ctx,S.st,w,h,t,.8);
   glow(ctx,w*.16,h*.2,m*.2,'rgba(230,230,255,.25)');ctx.fillStyle='#eef0ff';ctx.beginPath();ctx.arc(w*.16,h*.2,m*.04,0,TAU);ctx.fill();
   const gy=h*.82;const gg=ctx.createLinearGradient(0,gy,0,h);gg.addColorStop(0,'#aeb9da');gg.addColorStop(1,'#5d6994');ctx.fillStyle=gg;ctx.fillRect(0,gy,w,h-gy);
   // house
   const HW=Math.min(Math.max(w*.42,Math.min(w*.8,h*.3)),h*.42),hx=w/2-HW/2,hb=gy+h*.05,HH=HW*.42,roofH=HW*.2;
   const bg=ctx.createLinearGradient(hx,0,hx+HW,0);bg.addColorStop(0,'#3a1414');bg.addColorStop(.5,'#5a2020');bg.addColorStop(1,'#2e1010');ctx.fillStyle=bg;ctx.fillRect(hx,hb-HH,HW,HH);
   ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;for(let y=hb-HH;y<hb;y+=Math.max(5,HW*.012)){ctx.beginPath();ctx.moveTo(hx,y);ctx.lineTo(hx+HW,y);ctx.stroke()}
   ctx.fillStyle='#14101c';ctx.beginPath();ctx.moveTo(hx-HW*.04,hb-HH);ctx.lineTo(hx+HW*.18,hb-HH-roofH);ctx.lineTo(hx+HW*.82,hb-HH-roofH);ctx.lineTo(hx+HW*1.04,hb-HH);ctx.closePath();ctx.fill();
   ctx.fillStyle='#eef2ff';ctx.beginPath();ctx.moveTo(hx-HW*.045,hb-HH);ctx.lineTo(hx+HW*.18,hb-HH-roofH);ctx.lineTo(hx+HW*.82,hb-HH-roofH);ctx.lineTo(hx+HW*1.045,hb-HH);ctx.lineTo(hx+HW*1.0,hb-HH+HW*.012);ctx.lineTo(hx,hb-HH+HW*.012);ctx.closePath();ctx.globalAlpha=.25;ctx.fill();ctx.globalAlpha=1;
   ctx.fillStyle='#e8ecfa';ctx.fillRect(hx+HW*.17,hb-HH-roofH-HW*.012,HW*.66,HW*.02);
   ctx.fillStyle='#2a1010';ctx.fillRect(hx+HW*.66,hb-HH-roofH-HW*.1,HW*.07,HW*.12);ctx.fillStyle='#eef2ff';ctx.fillRect(hx+HW*.655,hb-HH-roofH-HW*.11,HW*.08,HW*.018);
   // lights along the eave
   for(let i=0;i<S.bulbs.length;i++){const f=i/(S.bulbs.length-1),x=hx+f*HW,y=hb-HH+HW*.02+Math.sin(f*Math.PI*8)*HW*.006;const c=['#ff4d4d','#4dff88','#ffd84d','#5aa8ff'][i%4];const on=Math.sin(t*3+i*1.7)>-.3;ctx.fillStyle=on?c:'#333';ctx.beginPath();ctx.arc(x,y,Math.max(1.6,HW*.0045),0,TAU);ctx.fill();if(on)glow(ctx,x,y,HW*.018,c,.5)}
   // windows with party silhouettes
   const cols=[.1,.3,.62,.82],rows=[.25,.62];let wi=0;rows.forEach((ry,r)=>cols.forEach((cx,c)=>{const ww=HW*.12,wh=HH*.26,x=hx+HW*cx-ww/2+HW*.04,y=hb-HH+HH*ry-wh/2;if(r===1&&c===2)return;const W=S.win[wi++%9];
     glow(ctx,x+ww/2,y+wh/2,ww*1.1,'rgba(255,190,90,.35)');const wg=ctx.createLinearGradient(0,y,0,y+wh);wg.addColorStop(0,'#ffe6a8');wg.addColorStop(1,'#ffb050');ctx.fillStyle=wg;ctx.fillRect(x,y,ww,wh);
     if(W.k){const bob=Math.abs(Math.sin(t*3+W.p))*wh*.08,sx=x+ww*(.5+.18*Math.sin(t*.7+W.p));ctx.fillStyle='rgba(60,25,15,.75)';ctx.beginPath();ctx.arc(sx,y+wh*.45-bob,wh*.12,0,TAU);ctx.fill();ctx.beginPath();ctx.roundRect(sx-wh*.15,y+wh*.58-bob,wh*.3,wh*.5,wh*.1);ctx.fill();ctx.lineWidth=wh*.07;ctx.strokeStyle='rgba(60,25,15,.75)';ctx.beginPath();ctx.moveTo(sx-wh*.12,y+wh*.66-bob);ctx.lineTo(sx-wh*.3,y+wh*.4-bob+Math.sin(t*6+W.p)*wh*.1);ctx.stroke()}
     ctx.fillStyle='#e8ecfa';ctx.fillRect(x+ww/2-1,y,2,wh);ctx.fillRect(x,y+wh/2-1,ww,2);ctx.fillRect(x-2,y+wh,ww+4,HW*.01)}));
   const dx=hx+HW*.62+HW*.04-HW*.05,dw=HW*.1,dh=HH*.38;ctx.fillStyle='#1d3a24';ctx.fillRect(dx,hb-dh,dw,dh);ctx.strokeStyle='#2f8a3e';ctx.lineWidth=Math.max(2,HW*.01);ctx.beginPath();ctx.arc(dx+dw/2,hb-dh*.68,dw*.24,0,TAU);ctx.stroke();ctx.fillStyle='#d8343c';ctx.fillRect(dx+dw/2-dw*.06,hb-dh*.68+dw*.18,dw*.12,dw*.08);
   ctx.fillStyle='#eef2ff';ctx.fillRect(hx-HW*.02,hb-HW*.006,HW*1.04,HW*.02);
   // trees
   [[.06,.32],[.12,.24],[.9,.3],[.96,.22]].forEach(([fx,s])=>pine(ctx,fx*w,gy+h*.05,s*h,'#0b1420','rgba(235,240,255,.75)'));
   // headlight sweep across the front
   const ph=(t*.18)%1;if(ph<.55){const hxp=-w*.3+ph/.55*w*1.6;ctx.save();ctx.globalCompositeOperation='screen';const lg=ctx.createRadialGradient(hxp,hb-HH*.4,0,hxp,hb-HH*.4,HW*.35);lg.addColorStop(0,'rgba(255,250,220,.35)');lg.addColorStop(1,'rgba(255,250,220,0)');ctx.fillStyle=lg;ctx.fillRect(hxp-HW*.4,hb-HH*1.3,HW*.8,HH*1.4);ctx.restore()}
   drawSnow(ctx,S.sn,w,h,t)}},
 elf:{init(R){const b=[];let x=-.02;while(x<1.02){const bw=.04+R()*.07,bh=.18+R()*.34;b.push({x,w:bw,h:bh,win:[...Array(80)].map(()=>R()<.55)});x+=bw+.004}return{st:mkStars(R,70),sn:mkSnow(R,110),b,b2:[...Array(30)].map(()=>({x:R(),w:.03+R()*.06,h:.1+R()*.2})),cars:[...Array(7)].map((_,i)=>({o:R(),sp:.06+R()*.05,dir:i%2?1:-1,taxi:R()<.7}))}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);sky(ctx,w,h,[[0,'#0b1a3c'],[.45,'#24477a'],[.75,'#6a6a9a'],[.9,'#d9906a'],[1,'#f2b27a']]);drawStars(ctx,S.st,w,h,t,.6);
   const gy=h*.82;S.b2.forEach(b=>{ctx.fillStyle='#2b3c66';ctx.fillRect(b.x*w,gy-b.h*h,b.w*w,b.h*h)});
   // spire tower
   const tx=w*.62,tw=Math.max(30,w*.06);ctx.fillStyle='#14223e';ctx.fillRect(tx,gy-h*.58,tw,h*.58);ctx.fillRect(tx+tw*.15,gy-h*.64,tw*.7,h*.08);ctx.fillRect(tx+tw*.3,gy-h*.7,tw*.4,h*.08);ctx.beginPath();ctx.moveTo(tx+tw*.45,gy-h*.7);ctx.lineTo(tx+tw*.5,gy-h*.8);ctx.lineTo(tx+tw*.55,gy-h*.7);ctx.fill();glow(ctx,tx+tw*.5,gy-h*.8,h*.02,'rgba(255,90,90,.9)',.5+.5*Math.sin(t*3));
   S.b.forEach(b=>{const x=b.x*w,bw=b.w*w,bh=b.h*h;ctx.fillStyle='#101a33';ctx.fillRect(x,gy-bh,bw,bh);const cw=Math.max(5,bw/6),ch=Math.max(7,h*.025);let k=0;for(let yy=gy-bh+ch;yy<gy-ch;yy+=ch*1.6)for(let xx=x+cw*.6;xx<x+bw-cw;xx+=cw*1.6){if(b.win[k++%80]){ctx.fillStyle=(k%7)?'rgba(255,210,120,.85)':'rgba(255,240,200,.95)';ctx.fillRect(xx,yy,cw*.8,ch*.7)}}});
   // garland of bulbs between buildings
   ctx.strokeStyle='rgba(30,30,30,.7)';ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<=w;x+=w/60){const y=gy-h*.12+Math.abs(Math.sin(x/w*Math.PI*4))*h*.04;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
   for(let i=0;i<60;i++){const x=i/59*w,y=gy-h*.12+Math.abs(Math.sin(x/w*Math.PI*4))*h*.04;const c=['#ff4a4a','#ffd84a','#4ade6a'][i%3];ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y+3,2.2,0,TAU);ctx.fill();glow(ctx,x,y+3,9,c,.35+.3*Math.sin(t*4+i))}
   // street
   ctx.fillStyle='#1b2234';ctx.fillRect(0,gy,w,h-gy);ctx.fillStyle='#c9d1e6';ctx.fillRect(0,gy,w,h*.012);ctx.fillStyle='rgba(255,255,255,.6)';for(let x=-((t*80)%60);x<w;x+=60)ctx.fillRect(x,gy+(h-gy)*.5,30,3);
   S.cars.forEach((c,i)=>{const L=Math.max(60,w*.09),lane=c.dir>0?gy+(h-gy)*.72:gy+(h-gy)*.32;let x=((c.o+t*c.sp)%1.3-.15)*w;if(c.dir<0)x=w-x;const H=L*.36;ctx.save();ctx.translate(x,lane);ctx.scale(c.dir,1);
     ctx.fillStyle=c.taxi?'#f2c230':'#c8324a';ctx.beginPath();ctx.roundRect(-L/2,-H,L,H*.62,H*.15);ctx.fill();ctx.beginPath();ctx.roundRect(-L*.28,-H*1.4,L*.52,H*.5,H*.15);ctx.fill();ctx.fillStyle='#9fc4ea';ctx.fillRect(-L*.24,-H*1.32,L*.2,H*.38);ctx.fillRect(0,-H*1.32,L*.2,H*.38);
     if(c.taxi){ctx.fillStyle='#1a1a1a';for(let k=0;k<8;k++)ctx.fillRect(-L*.4+k*L*.1,-H*.72,L*.05,H*.08);ctx.fillStyle='#fff';ctx.fillRect(-L*.06,-H*1.56,L*.12,H*.14)}
     ctx.fillStyle='#111';[-.3,.3].forEach(f=>{ctx.beginPath();ctx.arc(L*f,-H*.38,H*.2,0,TAU);ctx.fill()});glow(ctx,L*.5,-H*.6,H*.9,'rgba(255,245,200,.7)');ctx.restore()});
   drawSnow(ctx,S.sn,w,h,t)}},
 int:{init(R){return{sn:mkSnow(R,40)}},
  draw(ctx,w,h,t){const m=Math.min(w,h);ctx.fillStyle='#120306';ctx.fillRect(0,0,w,h);glow(ctx,w/2,h*.55,Math.max(w,h)*.6,'rgba(255,170,90,.35)');
   const open=.24+.02*Math.sin(t*.5);[-1,1].forEach(side=>{const cw=w*(.5-open*.5);const x0=side<0?0:w-cw;const n=Math.max(8,Math.round(cw/(m*.06)));for(let i=0;i<n;i++){const fx=x0+i*cw/n,fw=cw/n;const sway=Math.sin(t*.8+i*.7)*fw*.06;const g=ctx.createLinearGradient(fx,0,fx+fw,0);g.addColorStop(0,'#3e0610');g.addColorStop(.45,'#b0182c');g.addColorStop(.6,'#d23040');g.addColorStop(1,'#4a0812');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(fx+sway*.2,0);ctx.lineTo(fx+fw+sway*.2,0);ctx.lineTo(fx+fw+sway,h);ctx.lineTo(fx+sway,h);ctx.fill()}
     ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(side<0?cw-6:x0,0,6,h)});
   ctx.fillStyle='#7a1020';ctx.fillRect(0,0,w,h*.16);for(let x=0;x<w;x+=m*.1){ctx.beginPath();ctx.arc(x+m*.05,h*.16,m*.05,0,Math.PI);ctx.fill()}
   ctx.fillStyle='#d9a441';ctx.fillRect(0,h*.155,w,Math.max(3,h*.008));for(let x=0;x<w;x+=m*.1){ctx.fillStyle='#e8b84a';ctx.beginPath();ctx.arc(x+m*.05,h*.16+m*.05,m*.008,0,TAU);ctx.fill()}
   const bl=Math.max(16,m*.035);for(let x=bl/2;x<w;x+=bl){const on=((Math.floor(t*4)+Math.round(x/bl))%3)!==0;[h*.13,h*.89].forEach(y=>{ctx.fillStyle=on?'#ffe7a3':'#6a4a20';ctx.beginPath();ctx.arc(x,y,bl*.17,0,TAU);ctx.fill();if(on)glow(ctx,x,y,bl*.5,'rgba(255,210,120,.6)',.6)})}
   // spotlights on the stage floor
   ctx.save();ctx.globalCompositeOperation='screen';[-.18,.18].forEach((o,i)=>{const sx=w*(.5+o)+Math.sin(t*.6+i*2)*w*.05;const g=ctx.createRadialGradient(sx,h*.82,0,sx,h*.82,m*.3);g.addColorStop(0,'rgba(255,240,200,.3)');g.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(sx,h*.82,m*.32,m*.08,0,0,TAU);ctx.fill()});ctx.restore()}},
 grinch:{init(R){return{st:mkStars(R,60),sn:mkSnow(R,100),hills:[...Array(7)].map((_,i)=>({x:i/6,r:.12+R()*.1,c:['#5fb7a6','#79c7b0','#4fa596'][i%3]})),hs:[...Array(6)].map(()=>({sk:(R()-.5)*.3,h:.06+R()*.06,w:.05+R()*.03,c:R()<.5?'#f2e0c8':'#e8c8d8'}))}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);sky(ctx,w,h,[[0,'#24154a'],[.45,'#7a3a78'],[.75,'#e0708a'],[1,'#f6b48a']]);drawStars(ctx,S.st,w,h,t,.6);
   ctx.strokeStyle='rgba(255,220,235,.25)';ctx.lineWidth=Math.max(2,m*.006);for(let i=0;i<3;i++){const cx=w*(.15+i*.3),cy=h*(.22+i*.05);ctx.beginPath();for(let a=0;a<TAU*2.2;a+=.15){const r=m*.012*a;ctx.lineTo(cx+Math.cos(a+t*.2)*r,cy+Math.sin(a+t*.2)*r*.5)}ctx.stroke()}
   // curly mountain
   const mx=w*.8,top=h*.34,base=h*.86;ctx.fillStyle='#3d2c5c';ctx.beginPath();ctx.moveTo(mx-w*.22,base);ctx.bezierCurveTo(mx-w*.1,base-h*.2,mx-w*.08,top+h*.25,mx-w*.03,top+h*.05);ctx.quadraticCurveTo(mx,top-h*.02,mx+w*.03,top+h*.04);ctx.bezierCurveTo(mx+w*.06,top+h*.3,mx+w*.12,base-h*.15,mx+w*.25,base);ctx.closePath();ctx.fill();
   ctx.save();ctx.clip();ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=m*.02;for(let y=top;y<base;y+=m*.06){ctx.beginPath();ctx.moveTo(mx-w*.3,y);ctx.quadraticCurveTo(mx,y-m*.05,mx+w*.3,y);ctx.stroke()}ctx.restore();
   ctx.fillStyle='#f4f0ff';ctx.beginPath();ctx.moveTo(mx-w*.035,top+h*.06);ctx.quadraticCurveTo(mx,top-h*.03,mx+w*.035,top+h*.05);ctx.quadraticCurveTo(mx+w*.015,top+h*.08,mx,top+h*.06);ctx.quadraticCurveTo(mx-w*.02,top+h*.09,mx-w*.035,top+h*.06);ctx.fill();
   // teetering overloaded sleigh at the top
   const s=Math.max(18,m*.05);ctx.save();ctx.translate(mx,top+h*.005);ctx.rotate(Math.sin(t*1.6)*.14);ctx.fillStyle='#1a1028';ctx.beginPath();ctx.roundRect(-s,-s*.45,s*2,s*.45,s*.12);ctx.fill();ctx.lineWidth=s*.08;ctx.strokeStyle='#1a1028';ctx.beginPath();ctx.moveTo(-s*1.1,s*.08);ctx.lineTo(s*1.1,s*.08);ctx.quadraticCurveTo(s*1.4,s*.05,s*1.3,-s*.25);ctx.stroke();
   const piles=[[-.7,.5,.5,'#e2557a'],[-.1,.6,.6,'#8cc63f'],[.55,.45,.45,'#f2c230'],[-.45,.45,.42,'#5aa8ff'],[.2,.5,.4,'#e2557a'],[-.1,.38,.35,'#f2c230']];let yy=-s*.45;piles.forEach(([px,pw,ph,c],i)=>{const y=i<3?-s*.45-ph*s:(i<5?-s*1.0-ph*s:-s*1.45-ph*s);ctx.fillStyle=c;ctx.fillRect(px*s,y,pw*s,ph*s);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(px*s+pw*s*.42,y,pw*s*.14,ph*s)});ctx.restore();
   // the heart grows three sizes
   const beats=[2.2,3.2,4.2];let hs=1;beats.forEach((b,i)=>{if(t>b)hs=1+(i+1)*.55});const pulse=1+.08*Math.sin(t*6);const hr=s*.55*hs*pulse;const hy=top-h*.07-hr*.4;glow(ctx,mx,hy,hr*3,'rgba(255,90,140,.5)');ctx.fillStyle='#ff4d7a';heart(ctx,mx,hy,hr);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1.5,hr*.06);ctx.stroke();
   // curly hills + wonky houses
   S.hills.forEach(hl=>{ctx.fillStyle=hl.c;ctx.beginPath();ctx.ellipse(hl.x*w,h*.9,hl.r*w,hl.r*h*.9,0,Math.PI,0);ctx.fill()});ctx.fillStyle='#e9f2ff';ctx.fillRect(0,h*.88,w,h*.12);
   S.hs.forEach((hh,i)=>{const x=w*(.06+i*.09),y=h*.89,bw=hh.w*w,bh=hh.h*h;ctx.save();ctx.translate(x,y);ctx.transform(1,0,hh.sk,1,0,0);ctx.fillStyle=hh.c;ctx.fillRect(-bw/2,-bh,bw,bh);ctx.fillStyle='#5a2a6a';ctx.beginPath();ctx.moveTo(-bw*.65,-bh);ctx.quadraticCurveTo(0,-bh*1.9,bw*.65,-bh);ctx.fill();ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(0,-bh*.55,bw*.18,0,TAU);ctx.fill();glow(ctx,0,-bh*.55,bw*.5,'rgba(255,210,120,.5)');ctx.restore()});
   drawSnow(ctx,S.sn,w,h,t)}},
 chron:{init(R){const b=[];let x=-.02;while(x<1.02){const bw=.03+R()*.06,bh=.1+R()*.24;b.push({x,w:bw,h:bh,win:[...Array(60)].map(()=>R()<.4)});x+=bw}return{st:mkStars(R,160),sn:mkSnow(R,70),b,tr:[]}},
  draw(ctx,w,h,t,S){const m=Math.min(w,h);sky(ctx,w,h,[[0,'#01030c'],[.6,'#0a1736'],[1,'#1a2c58']]);drawStars(ctx,S.st,w,h,t);
   const mx=w*.76,my=h*.3,mr=m*.15;glow(ctx,mx,my,mr*2.6,'rgba(230,236,255,.3)');const mg=ctx.createRadialGradient(mx-mr*.3,my-mr*.3,0,mx,my,mr);mg.addColorStop(0,'#fffef6');mg.addColorStop(1,'#d6dcef');ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,mr,0,TAU);ctx.fill();
   ctx.fillStyle='rgba(150,160,190,.25)';[[-.3,-.2,.16],[.25,.1,.22],[-.05,.35,.12],[.35,-.35,.1]].forEach(([a,b,r])=>{ctx.beginPath();ctx.arc(mx+a*mr,my+b*mr,r*mr,0,TAU);ctx.fill()});
   // sleigh + team across the moon
   const P=9,ph=(t%P)/P,sx=-w*.25+ph*w*1.5,sy=my+mr*.25-Math.sin(ph*Math.PI)*mr*.6,sc=Math.max(10,m*.022);
   S.tr.push({x:sx-sc*2,y:sy,a:1});if(S.tr.length>90)S.tr.shift();S.tr.forEach(p=>{p.a*=.97;p.y+=.3;glow(ctx,p.x,p.y,sc*.6,'rgba(255,215,120,.9)',p.a*.5)});
   ctx.fillStyle='#03050c';ctx.strokeStyle='#03050c';
   for(let i=0;i<8;i++){const pr=Math.floor(i/2),side=i%2,rx=sx+sc*(3+pr*2.6)+side*sc*.5,ry=sy-sc*(.3+pr*.35)-side*sc*.3,g=Math.sin(t*12+i);ctx.beginPath();ctx.ellipse(rx,ry,sc*.9,sc*.38,-.15,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(rx+sc*.95,ry-sc*.45,sc*.32,sc*.22,-.5,0,TAU);ctx.fill();ctx.lineWidth=sc*.14;ctx.beginPath();ctx.moveTo(rx+sc*.6,ry-sc*.2);ctx.lineTo(rx+sc*.9,ry-sc*.45);ctx.stroke();
     ctx.lineWidth=sc*.12;ctx.beginPath();ctx.moveTo(rx+sc*1.0,ry-sc*.6);ctx.lineTo(rx+sc*.85,ry-sc*1.05);ctx.moveTo(rx+sc*.9,ry-sc*.85);ctx.lineTo(rx+sc*.65,ry-sc*.95);ctx.moveTo(rx+sc*.9,ry-sc*.85);ctx.lineTo(rx+sc*1.15,ry-sc*1.0);ctx.stroke();
     ctx.lineWidth=sc*.13;[[.5,1],[-.5,-1]].forEach(([o,d])=>{ctx.beginPath();ctx.moveTo(rx+sc*o,ry+sc*.2);ctx.lineTo(rx+sc*o+g*d*sc*.45,ry+sc*.85);ctx.stroke()})}
   ctx.lineWidth=sc*.06;ctx.beginPath();ctx.moveTo(sx+sc*1.2,sy-sc*.4);ctx.lineTo(sx+sc*10.8,sy-sc*1.6);ctx.stroke();
   ctx.beginPath();ctx.moveTo(sx-sc*1.8,sy-sc*.9);ctx.quadraticCurveTo(sx-sc*1.9,sy+sc*.3,sx-sc*.6,sy+sc*.25);ctx.lineTo(sx+sc*1.1,sy+sc*.2);ctx.quadraticCurveTo(sx+sc*1.5,sy-sc*.2,sx+sc*1.2,sy-sc*.6);ctx.lineTo(sx-sc*.2,sy-sc*.5);ctx.closePath();ctx.fill();
   ctx.lineWidth=sc*.12;ctx.beginPath();ctx.moveTo(sx-sc*2,sy+sc*.6);ctx.lineTo(sx+sc*1.5,sy+sc*.6);ctx.quadraticCurveTo(sx+sc*2.1,sy+sc*.55,sx+sc*1.9,sy+sc*.1);ctx.stroke();
   ctx.beginPath();ctx.arc(sx-sc*.9,sy-sc*1.1,sc*.6,0,TAU);ctx.fill();ctx.beginPath();ctx.arc(sx-sc*.5,sy-sc*1.85,sc*.32,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(sx-sc*.8,sy-sc*2.05);ctx.lineTo(sx-sc*1.3,sy-sc*2.5);ctx.lineTo(sx-sc*.25,sy-sc*2.1);ctx.fill();
   ctx.beginPath();ctx.arc(sx-sc*1.5,sy-sc*.9,sc*.55,0,TAU);ctx.fill();
   // skyline
   const gy=h*.9;S.b.forEach(b=>{const x=b.x*w,bw=b.w*w,bh=b.h*h;ctx.fillStyle='#050913';ctx.fillRect(x,gy-bh,bw,bh+h*.1);const cw=Math.max(4,bw/6),ch=Math.max(6,h*.02);let k=0;for(let yy=gy-bh+ch;yy<gy;yy+=ch*1.7)for(let xx=x+cw*.6;xx<x+bw-cw;xx+=cw*1.7){if(b.win[k++%60]){ctx.fillStyle='rgba(255,205,120,.75)';ctx.fillRect(xx,yy,cw*.7,ch*.6)}}});
   drawSnow(ctx,S.sn,w,h,t);
   // camcorder viewfinder
   const ix=Math.max(18,w*.04),iy=Math.max(18,h*.1)+8,cl=Math.max(22,m*.06);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=Math.max(2,m*.004);
   [[ix,iy,1,1],[w-ix,iy,-1,1],[ix,h-iy,1,-1],[w-ix,h-iy,-1,-1]].forEach(([x,y,a,b])=>{ctx.beginPath();ctx.moveTo(x,y+b*cl);ctx.lineTo(x,y);ctx.lineTo(x+a*cl,y);ctx.stroke()});
   const fs=Math.max(12,m*.028);ctx.font=`600 ${fs}px ui-monospace,Menlo,Consolas,monospace`;ctx.textBaseline='top';if(Math.sin(t*4)>-.2){ctx.fillStyle='#ff3030';ctx.beginPath();ctx.arc(ix+cl*.5+fs*.4,iy+cl*.5+fs*.5,fs*.38,0,TAU);ctx.fill()}ctx.fillStyle='#fff';ctx.fillText('REC',ix+cl*.5+fs,iy+cl*.5);
   const sec=Math.floor(t)%60;ctx.textAlign='right';ctx.fillText(`DEC 24  11:58:${String(sec).padStart(2,'0')} PM`,w-ix-cl*.5,iy+cl*.5+fs*1.6);ctx.fillText('▮▮▮▯',w-ix-cl*.5,iy+cl*.5);ctx.textAlign='left'}}
};

/* ---------- the title card ---------- */
let card=null,raf=0,timer=0,hideTok=0,shownSet=new Set();
function buildCard(){const d=document.createElement('div');d.id='chap';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.innerHTML=`<canvas aria-hidden="true"></canvas><div class="cvig"></div><div class="cgrain"></div><div class="cbar t"></div><div class="cbar b"></div>
 <div class="ctext"><div class="ckick rv d1"><i></i><span class="k"></span><i></i></div><h1 class="ctitle rv d2"></h1><div class="ctag rv d3"></div><div class="cquote rv d4"></div>
 <div class="cscene rv d5"><div class="cslab"></div><div class="cframes"></div><div class="cstitle"></div><div class="cnod"></div></div></div>
 <div class="ccredit rv d5"></div><div class="cprog"></div><button class="cgo" type="button">Continue ▸</button>`;
 document.body.append(d);d.addEventListener('click',e=>{if(d.classList.contains('ready')||e.target.closest('.cgo'))hideCard();else d.classList.add('ready')});return d}
/* o.from(): returns the door's inner rect, so the film grows out of the door and shrinks back into it; o.onDone runs once it is back */
const clipTo=r=>r?`inset(${Math.max(0,r.top)}px ${Math.max(0,innerWidth-r.right)}px ${Math.max(0,innerHeight-r.bottom)}px ${Math.max(0,r.left)}px round ${r.width*.48}px ${r.width*.48}px 6px 6px / ${r.height*.3}px ${r.height*.3}px 6px 6px)`:'inset(0)';
function showCard(day,o){const I=info(day);if(!I)return false;o=o||{};shownSet.add(day);card=card||buildCard();const c=I.c,full=I.first;const d=card;card._o=o;
 d.className='chT-'+c.id+(full?'':' scene')+(o.from?' door':'');document.body.classList.add('chapOn');
 if(o.from){d.style.transition='none';d.style.clipPath=clipTo(o.from());void d.offsetWidth;d.style.transition='';requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.clipPath='inset(0px 0px 0px 0px round 0px 0px 0px 0px / 0px 0px 0px 0px)'}))}else d.style.clipPath='';d.style.setProperty('--chc',c.c);
 d.querySelector('.ckick .k').textContent=full?c.kick:(c.id==='int'||c.id==='pro'?c.kick:`${c.kick} · ${c.title}`);
 d.querySelector('.ctitle').textContent=full?c.title:'';d.querySelector('.ctitle').style.display=full?'':'none';
 d.querySelector('.ctag').textContent=full?c.tag:'';d.querySelector('.cquote').textContent=full?c.quote:'';
 d.querySelector('.cslab').textContent=`Scene ${I.i+1} of ${I.n} · December ${day}`;
 d.querySelector('.cframes').innerHTML=c.days.map((x,i)=>`<b class="${i<I.i?'done':i===I.i?'now':''}"></b>`).join('');
 d.querySelector('.cstitle').textContent=gTitle(day)||(window.TREATS&&TREATS[day]?TREATS[day].title:'');
 d.querySelector('.cnod').textContent=NOD[day]||'';d.querySelector('.ccredit').textContent=c.credit||'';
 d.setAttribute('aria-label',`${c.kick}: ${c.title}`);
 ++hideTok;card._hiding=false;const dur=full?7600:4300;d.style.setProperty('--dur',dur+'ms');
 d.hidden=false;const cv=d.querySelector('canvas'),ctx=cv.getContext('2d');const A=ART[c.id];const S=A.init(rng(day*7919+13));const t0=performance.now();
 const fit=()=>{const dp=Math.min(1.5,devicePixelRatio||1);cv.width=Math.round(innerWidth*dp);cv.height=Math.round(innerHeight*dp);ctx.setTransform(dp,0,0,dp,0,0)};fit();card._fit=fit;addEventListener('resize',fit);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 cancelAnimationFrame(raf);const loop=now=>{const t=(now-t0)/1000+(full?0:2.5);try{ctx.clearRect(0,0,innerWidth,innerHeight);A.draw(ctx,innerWidth,innerHeight,reduce?5:t,S)}catch(e){console.warn(e)}if(!d.hidden)raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{d.classList.add('on','go','run')}));
 clearTimeout(timer);setTimeout(()=>d.classList.add('ready'),full?3000:1200);timer=setTimeout(hideCard,dur);
 setTimeout(()=>{const b=d.querySelector('.cgo');b&&b.focus({preventScroll:true})},80);return true}
function hideCard(){if(!card||card.hidden||card._hiding)return;card._hiding=true;clearTimeout(timer);const o=card._o||{};card._o=null;if(o.from)card.style.clipPath=clipTo(o.from());else card.classList.remove('on');removeEventListener('resize',card._fit);const tk=++hideTok;setTimeout(()=>{if(tk!==hideTok)return;card.hidden=true;card._hiding=false;card.classList.remove('go','run','ready','on','door');card.style.clipPath='';document.body.classList.remove('chapOn');cancelAnimationFrame(raf);if(o.onDone){try{o.onDone()}catch(e){console.warn(e)}return}
  const g=document.getElementById('game');const f=g&&g.querySelector('.gstage button');f&&f.focus({preventScroll:true})},o.from?850:500)}
addEventListener('keydown',e=>{if(!card||card.hidden)return;if(e.key==='Enter'||e.key===' '||e.key==='Escape'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();hideCard()}else if(/^Arrow/.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---------- game frame: chapter label, colour strip, finish-screen teaser ---------- */
const groot=document.getElementById('game');let lastDay=null;
function themeGame(day){const I=info(day);if(!groot)return;if(!I){groot.style.removeProperty('--chc');return}groot.style.setProperty('--chc',I.c.c);groot.style.setProperty('--chd',DARK[I.c.id])}
const eb=document.getElementById('gEb');
if(eb)new MutationObserver(()=>{if(eb.querySelector('.chx'))return;const m=(eb.textContent||'').match(/December (\d+)/);if(!m)return;const d=+m[1],I=info(d);if(!I)return;
  const lab=I.c.id==='pro'||I.c.id==='int'?I.c.kick:`${I.c.title}, scene ${I.i+1} of ${I.n}`;eb.innerHTML=`December ${d} · <span class="chx">${esc(lab)}</span>`}).observe(eb,{childList:true,characterData:true,subtree:true});
const stageEl=document.getElementById('gStage');
if(stageEl)new MutationObserver(()=>{const s=stageEl.querySelector('.gcenter .stars');if(!s||stageEl.querySelector('.chnote')||lastDay==null)return;const I=info(lastDay);if(!I)return;const box=s.parentElement;const p=document.createElement('p');p.className='chnote';
  if(lastDay===24)p.innerHTML='<b>The End.</b> Merry Christmas, everyone!';
  else if(I.last&&I.next)p.innerHTML=(I.c.id==='pro'?'':I.c.id==='int'?'The intermission is over. ':`That’s a wrap on <b>${esc(I.c.title)}</b>! `)+(I.next.id==='int'?'Tomorrow: <b>Intermission</b>.':`Tomorrow, <b>${esc(I.next.kick)}</b> begins.`);
  else p.innerHTML=`Tomorrow: <b>${esc(I.c.id==='int'?'Intermission':I.c.title)}</b>, scene ${I.i+2} of ${I.n}.`;
  const row=box.querySelector('.grow');row?box.insertBefore(p,row):box.append(p)}).observe(stageEl,{childList:true,subtree:true});
const open0=DOORS.open;
DOORS.open=function(day,mode,cb){lastDay=day;themeGame(day);hideProg();const r=open0.call(DOORS,day,mode,cb);if(!shownSet.has(day)){shownSet.add(day);try{showCard(day)}catch(e){console.warn('chapters card',e)}}return r};
const close0=DOORS.close;DOORS.close=function(){hideCard();return close0.apply(DOORS,arguments)};

/* ---------- village: door card line, number-tag colours, today's label ---------- */
const cEb=document.getElementById('cEyebrow');
if(cEb){let line=null;new MutationObserver(()=>{const m=(cEb.textContent||'').match(/December (\d+)/);if(!m)return;const d=+m[1],I=info(d);if(!line){line=document.createElement('div');line.className='cchap';cEb.after(line)}
  if(!I){line.hidden=true;return}line.hidden=false;line.style.setProperty('--chd',DARK[I.c.id]);line.textContent=I.c.id==='pro'||I.c.id==='int'?I.c.kick:`${I.c.kick} · ${I.c.title} · Scene ${I.i+1}`}).observe(cEb,{childList:true,characterData:true,subtree:true});
  cEb.textContent=cEb.textContent}
function tagSpots(){document.querySelectorAll('#tags .spot').forEach(b=>{const m=(b.getAttribute('aria-label')||'').match(/(\d+)/);if(!m)return;const d=+m[1],I=info(d);if(!I||b.dataset.ch)return;b.dataset.ch=I.c.id;b.style.setProperty('--chd',DARK[I.c.id]);
  const p=document.createElement('span');p.className='chpill';p.textContent=I.c.id==='pro'||I.c.id==='int'?I.c.kick:`${I.c.title} · ${I.i+1}/${I.n}`;b.append(p);b.setAttribute('aria-label',`Door ${d}, ${I.c.kick}: ${I.c.title}`)})}
tagSpots();setTimeout(tagSpots,1500);

/* ---------- the "Chapters" programme ---------- */
let prog=null;
function spotFor(d){return[...document.querySelectorAll('#tags .spot')].find(b=>{const m=(b.getAttribute('aria-label')||'').match(/(\d+)/);return m&&+m[1]===d})}
function isLocked(d){const b=spotFor(d);return b?b.classList.contains('locked'):false}
function isToday(d){const b=spotFor(d);return b?b.classList.contains('today'):false}
function buildProg(){const p=document.createElement('div');p.id='prog';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label','Chapters');document.body.append(p);
 p.addEventListener('click',e=>{if(e.target===p)hideProg();const x=e.target.closest('.px');if(x)hideProg();const c=e.target.closest('.chip');if(c&&!c.classList.contains('lock')){const d=+c.dataset.d;hideProg();const b=spotFor(d);b&&b.click()}});
 p.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hideProg();return}const dirs={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};if(dirs[e.key]){e.preventDefault();e.stopPropagation();const all=[...p.querySelectorAll('button')];const i=all.indexOf(document.activeElement);const n=all[(i+dirs[e.key]+all.length)%all.length];n&&n.focus()}});return p}
function renderProg(){const today=CH.flatMap(c=>c.days).find(isToday);prog.innerHTML=`<div class="pbox"><div class="bulbs t"></div><button class="px" type="button" aria-label="Close">✕</button>
 <div class="phead"><div class="k">Now showing · December</div><h2>A Christmas in Chapters</h2><p>Every game in the calendar comes from a Christmas movie. One new scene opens each day.</p></div>
 ${CH.filter(c=>c.days.length).map(c=>`<div class="pch${c.days.includes(today)?' cur':''}" style="--chc:${c.c};--chd:${DARK[c.id]}"><div class="t"><div class="k">${esc(c.kick)}${c.days.length>1?` · Dec ${c.days[0]}–${c.days[c.days.length-1]}`:` · Dec ${c.days[0]}`}</div><h3 style="font-family:${FONT[c.id]}">${esc(c.title)}</h3>${c.credit?`<small>${esc(c.credit)}</small>`:''}</div>
  <div class="chips">${c.days.map(d=>{const l=isLocked(d);return`<button type="button" class="chip${l?' lock':''}${isToday(d)?' today':''}" data-d="${d}" ${l?'aria-disabled="true"':''}><b>${d}</b>${l?'Opens Dec '+d+' 🔒':esc(gTitle(d)||'')}</button>`}).join('')}</div></div>`).join('')}
 <div class="bulbs b"></div></div>`}
function showProg(){prog=prog||buildProg();renderProg();prog.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>prog.classList.add('on')));setTimeout(()=>{const f=prog.querySelector('.chip.today')||prog.querySelector('.chip:not(.lock)')||prog.querySelector('.px');f&&f.focus({preventScroll:true})},60)}
function hideProg(){if(!prog||prog.hidden)return;prog.classList.remove('on');setTimeout(()=>{prog.hidden=true;const b=document.getElementById('chBtn');b&&b.focus({preventScroll:true})},350)}
if(document.getElementById('tags')){const b=document.createElement('button');b.id='chBtn';b.className='panel';b.type='button';
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></svg>Chapters';
 b.onclick=showProg;document.body.append(b)}

window.CHAPTERS={list:CH,info,ORIG:REORDER?ORIG:null,showCard,hideCard,showProg,seen:d=>shownSet.has(d)};
})();
