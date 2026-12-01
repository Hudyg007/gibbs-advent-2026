/* sound.js: music, chapter stings, the intro swell and the sound button.
   All music is original arrangements of public-domain carols, rendered with the FluidR3 GM soundfont (MIT licence).
   Loaded by a loader at the end of doors.js. Needs nothing from village.html except that the page may already
   define audio() (the shared Web Audio context the games use); if it doesn't, this file makes one.
   Sound modes: 'on' (music + effects), 'fx' (effects only), 'off'. Remembered per device. */
(function(){
if(window.SOUND)return;
const DIR='sound/';
const VOL={game:.32,treat:.26,card:.85,intro:.75,village:.2};
const NO_MUSIC=/Hot Cocoa|Jingle Jam/i;              // games that play their own music
const THEME={pro:'pro',polar:'polar',home:'home',elf:'elf',int:'int',grinch:'grinch',chron:'chron'};
const DAYCH=d=>d<=1?'pro':d<=6?'polar':d<=10?'home':d<=14?'elf':d<=16?'int':d<=20?'grinch':'chron';

/* ---------- mode ---------- */
let mode='on';try{const m=localStorage.getItem('advent-sound');if(m==='on'||m==='fx'||m==='off')mode=m}catch(e){}
const save=()=>{try{localStorage.setItem('advent-sound',mode)}catch(e){}};

/* ---------- one shared audio context ---------- */
const pageAudio=typeof window.audio==='function'?window.audio:null;
let own=null;
function base(){                                     // the running context, or null before the first tap
  if(pageAudio){const a=pageAudio();if(a)return a}
  try{own=own||new (window.AudioContext||window.webkitAudioContext)();if(own.state!=='running')own.resume()}catch(e){return null}
  return own.state==='running'||(navigator.userActivation&&navigator.userActivation.isActive)?own:null}
window.audio=function(){return mode==='off'?null:base()};   // games and the village call audio(); muted = no sound at all
let ctx=null,bus=null;
function C(){const a=base();if(a&&a!==ctx){ctx=a;bus=a.createGain();bus.gain.value=1;bus.connect(a.destination)}return a?ctx:null}

/* ---------- loading (decoded once, kept small) ---------- */
const buf={},wait={},order=[];
function load(name){
  if(buf[name])return Promise.resolve(buf[name]);if(wait[name])return wait[name];
  wait[name]=fetch(DIR+name+'.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>new Promise((ok,no)=>{
    const a=C()||ensureDecoder();const p=a.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}))
    .then(b=>{buf[name]=b;delete wait[name];order.push(name);
      // keep at most 3 long themes decoded (about 25 MB each); stings are tiny
      const th=order.filter(n=>n.startsWith('theme_'));while(th.length>3){const k=th.shift();delete buf[k];order.splice(order.indexOf(k),1)}
      return b})
    .catch(e=>{delete wait[name];console.warn('sound',name,e);return null});
  return wait[name]}
let dec=null;function ensureDecoder(){try{dec=dec||new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,44100,44100)}catch(e){}return dec}

/* ---------- players ---------- */
let music=null;                                      // {src,g,name}
function fadeOut(p,t=.8){if(!p||!ctx)return;try{const n=ctx.currentTime;p.g.gain.cancelScheduledValues(n);p.g.gain.setValueAtTime(p.g.gain.value,n);p.g.gain.linearRampToValueAtTime(0,n+t);p.src.stop(n+t+.05)}catch(e){}}
function play(name,{loop=false,vol=1,fade=0,duck=0}={}){
  return load(name).then(b=>{const a=C();if(!a||!b)return null;
    const src=a.createBufferSource(),g=a.createGain();src.buffer=b;src.loop=loop;src.connect(g).connect(bus);
    const n=a.currentTime;if(fade){g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(vol,n+fade)}else g.gain.value=vol;
    src.start(n);if(duck&&music){const m=music.g.gain;m.cancelScheduledValues(n);m.setValueAtTime(m.value,n);m.linearRampToValueAtTime(music.vol*.25,n+.15);m.setValueAtTime(music.vol*.25,n+duck);m.linearRampToValueAtTime(music.vol,n+duck+1)}
    return{src,g,vol,name}})}
let want=null,tok=0;                                 // the theme that should be playing (survives mode changes)
function theme(name,vol){want=name?{name,vol}:null;const t=++tok;
  if(!name||mode!=='on'){fadeOut(music);music=null;return}
  if(music&&music.name==='theme_'+name){const n=ctx.currentTime;music.vol=vol;music.g.gain.cancelScheduledValues(n);music.g.gain.setValueAtTime(music.g.gain.value,n);music.g.gain.linearRampToValueAtTime(vol,n+.6);return}
  fadeOut(music,1);music=null;
  play('theme_'+name,{loop:true,vol,fade:1.6}).then(p=>{if(!p)return;if(t!==tok||mode!=='on'){fadeOut(p,.3);return}music=p})}
let stingP=null;
function sting(name,vol){if(mode!=='on')return;fadeOut(stingP,.2);play(name,{vol}).then(p=>{stingP=p})}
function stopSting(t=.6){fadeOut(stingP,t);stingP=null}


/* ---------- the games' shared effects (GKIT.sfx): rendered instrument samples instead of plain beeps ---------- */
// village.html provides tone(); if a page doesn't, make one so the games' effects still work
if(typeof window.tone!=='function')window.tone=function(f,t,d,v=.1,type='sine'){const a=window.audio();if(!a)return;const o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.value=f;const s=a.currentTime+t;
  gn.gain.setValueAtTime(0,s);gn.gain.linearRampToValueAtTime(v,s+.01);gn.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(gn).connect(a.destination);o.start(s);o.stop(s+d+.05)};
let rich=true;const FX={good:.18,bad:.15,pop:.15,win:.24},fxOrig={};
function fxPlay(k,rate){if(mode==='off')return false;const b=buf['sfx_'+k],a=C();if(!b||!a)return false;
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=FX[k];s.connect(g).connect(bus);s.start();return true}
function upgradeFx(){const k=window.GKIT&&GKIT.sfx;if(!k||k.__rich)return!!k;k.__rich=1;
  ['good','bad','pop','win'].forEach(n=>{fxOrig[n]=k[n];k[n]=function(){const r=n==='good'||n==='pop'?.94+Math.random()*.14:1;if(rich&&fxPlay(n,r))return;return fxOrig[n].apply(this,arguments)}});
  return true}
/* shared effects now come from sfxbank.js (S1-S5 sound files); the older instrument versions stay off */
let fxLoaded=true;function loadFx(){if(fxLoaded||!C())return;fxLoaded=true;['good','bad','pop','win'].forEach(n=>load('sfx_'+n))}

/* ---------- unlock on the first tap / key (TV remotes send keys) ---------- */
function unlock(){const a=C();if(a&&a.state!=='running')try{a.resume()}catch(e){}loadFx()}
['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
// the intro is a same-origin iframe: its taps unlock our context too
function hookIntro(){const f=document.getElementById('introFrame');if(!f)return;const add=()=>{try{['pointerdown','touchend','keydown','click'].forEach(ev=>f.contentWindow.addEventListener(ev,unlock,{capture:true,passive:true}))}catch(e){}};add();f.addEventListener('load',add)}
addEventListener('message',e=>{const d=e.data;if(d&&d.type==='advent-intro-blend'){unlock();setTimeout(()=>sting('intro_swell',VOL.intro),30)}});

/* ---------- doors: sting with the title card, then the chapter's theme under the game ---------- */
let cur=null;                                        // {day,mode,ch}
function chapOf(day){try{const I=window.CHAPTERS&&CHAPTERS.info(day);if(I&&I.c&&THEME[I.c.id])return I.c.id}catch(e){}return DAYCH(day)}
function cardEl(){const c=document.getElementById('chap');return c&&!c.hidden?c:null}
let cardObs=null;
function afterCard(fn){const c=cardEl();if(!c){fn();return}
  if(cardObs)cardObs.disconnect();cardObs=new MutationObserver(()=>{if(c.hidden){cardObs.disconnect();cardObs=null;fn()}});cardObs.observe(c,{attributes:true,attributeFilter:['hidden']})}
function startDoor(){if(!cur)return;let title='';try{title=(window.GAMES&&GAMES[cur.day]&&GAMES[cur.day].title)||''}catch(e){}
  if(cur.mode!=='treat'&&NO_MUSIC.test(title)){theme(null);return}
  theme(cur.ch,cur.mode==='treat'?VOL.treat:VOL.game)}
function doorClosed(){if(!cur)return;cur=null;if(cardObs){cardObs.disconnect();cardObs=null}stopSting(.5);theme(vill?'village':null,VOL.village)}
let vill=false;addEventListener('village-shown',()=>{if(!vill)window.SOUND.village(true)});setTimeout(()=>{if(!vill&&document.getElementById('vstrip')&&!document.getElementById('introFrame'))window.SOUND.village(true)},1500);
function wrapDoors(){const D=window.DOORS;if(!D||D.__sound)return!!D;D.__sound=1;
  const open0=D.open,close0=D.close;
  D.open=function(day,m){const r=open0.apply(D,arguments);try{
      cur={day,mode:m,ch:chapOf(day)};load('theme_'+cur.ch);           // start fetching while the card plays
      if(cardEl()){sting('card_'+cur.ch,VOL.card);afterCard(()=>{stopSting(1.2);startDoor()})}else startDoor();
      placeBtn()}catch(e){console.warn('sound',e)}return r};
  D.close=function(){try{doorClosed()}catch(e){}return close0.apply(D,arguments)};
  return true}
if(!wrapDoors()){const iv=setInterval(()=>{if(wrapDoors())clearInterval(iv)},200);setTimeout(()=>clearInterval(iv),20000)}

/* ---------- the button ---------- */
const css=`
#sndBtn{position:fixed;z-index:70;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));width:44px;height:44px;border-radius:50%;
  display:grid;place-items:center;padding:0;cursor:pointer;color:#fff;background:var(--glass-solid,rgba(14,22,44,.82));border:1px solid var(--glass-line,rgba(255,255,255,.25));
  box-shadow:0 4px 14px rgba(0,0,0,.3);transition:opacity .4s,transform .15s;-webkit-tap-highlight-color:transparent}
#sndBtn:active{transform:scale(.92)}
#sndBtn:focus-visible{outline:2px solid #fff;outline-offset:2px}
#sndBtn svg{width:24px;height:24px}
#sndBtn[data-m="off"]{color:#ffd0c8}
body.intro #sndBtn{opacity:0;pointer-events:none}
@media (max-width:640px){#sndBtn:not(.inhead){bottom:auto;top:calc(14px + env(safe-area-inset-top,0px))}}
#sndBtn.inhead{position:relative;left:auto;bottom:auto;top:auto;flex:none;width:clamp(38px,5.6vmin,50px);height:clamp(38px,5.6vmin,50px);margin-right:2px;
  background:#fff8e6;color:#7a3b12;border:2px solid #d9b46a;box-shadow:none}
#sndBtn.inhead[data-m="off"]{color:#b0412e}
#sndTip{position:fixed;z-index:71;left:50%;bottom:calc(76px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(251,243,220,.96);color:#3a2410;
  font:600 15px/1.2 var(--ui,system-ui,sans-serif);padding:9px 16px;border-radius:12px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.3)}
#sndTip.show{opacity:1}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const ICON={
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  fx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6.5l10-2.2v11"/><circle cx="6.6" cy="17.6" r="2.4" fill="currentColor"/><circle cx="16.6" cy="15.4" r="2.4" fill="currentColor"/><path d="M3.5 3.5l17 17" stroke-width="2.2"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'};
const LABEL={on:'Music and sounds on',fx:'Music off, sound effects on',off:'All sound off'};
const btn=document.createElement('button');btn.id='sndBtn';btn.type='button';
const tip=document.createElement('div');tip.id='sndTip';tip.setAttribute('role','status');
function paint(){btn.dataset.m=mode;btn.innerHTML=ICON[mode];btn.setAttribute('aria-label',LABEL[mode]+'. Tap to change.');btn.title=LABEL[mode]}
let tipT=0;function say(s){tip.textContent=s;tip.classList.add('show');clearTimeout(tipT);tipT=setTimeout(()=>tip.classList.remove('show'),1800)}
function setMode(m){mode=m;save();paint();
  if(m==='on'){if(want)theme(want.name,want.vol)}else{fadeOut(music,.4);music=null;stopSting(.3)}
  if(m!=='off'){const a=C();if(a){const o=a.createOscillator(),g=a.createGain(),n=a.currentTime;o.type='triangle';o.frequency.value=m==='on'?1175:880;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.08,n+.01);g.gain.exponentialRampToValueAtTime(.0005,n+.35);o.connect(g).connect(a.destination);o.start(n);o.stop(n+.4)}}}
btn.addEventListener('click',e=>{e.stopPropagation();unlock();setMode(mode==='on'?'fx':mode==='fx'?'off':'on');say(LABEL[mode])});
btn.addEventListener('pointerdown',e=>e.stopPropagation());
paint();
// in a game the button sits in the game header beside the close button; elsewhere it floats in a corner
function placeBtn(){const g=document.getElementById('game'),h=g&&!g.hidden&&g.querySelector('.ghead'),x=h&&h.querySelector('.gx');
  if(h&&x){if(btn.parentNode!==h||btn.nextSibling!==x){h.insertBefore(btn,x)}btn.classList.add('inhead')}
  else{if(btn.parentNode!==document.body)document.body.append(btn);btn.classList.remove('inhead')}}
function mount(){document.body.append(btn,tip);hookIntro();placeBtn();
  const g=document.getElementById('game');if(g)new MutationObserver(()=>{placeBtn();if(g.hidden)doorClosed()}).observe(g,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:false})}
if(document.body)mount();else addEventListener('DOMContentLoaded',mount);
// pause music when the tab is hidden (TVs and phones keep tabs alive in the background)
document.addEventListener('visibilitychange',()=>{if(!ctx)return;try{if(document.hidden)ctx.suspend();else ctx.resume()}catch(e){}});

window.SOUND={get mode(){return mode},setMode,richFx(v){rich=!!v},get rich(){return rich},theme,sting,play,load,village(on){vill=!!on;if(!cur)theme(on?'village':null,VOL.village)}};
})();
