/* Sound effect bank: recorded/designed sound files in sfx/<id>.mp3, ids match the sound review (S1-S5 shared, 1A..24E per door, V/T/R village, M2-M5 Mattia skating).
   SFXB.play(id, vol, rate) plays one (returns true if it will play). Respects the sound button (audio() returns null when muted).
   Shared game sounds (GKIT.sfx pop/good/bad/tick/win) are swapped for S1-S5 here, so games need no change for those.
   Credits for recorded samples: sfx/CREDITS.txt */
(function(){
if(window.SFXB)return;
const IDS='S1 S2 S3 S4 S5 1A 1B 3A 3B 3C 3D 3E 3F 3G 4A 4B 4C 4D 5A 5B 7A 7B 7C 8A 8B 8C 9A 9B 9C 9D 9E 9F 9G 9H 9I 9J 9K 9L 9M 9N 10A 10B 10C 10D 10E 11A 11B 11C 12A 12B 12C 12D 12E 13A 13B 14A 14B 14C 14D 14E 14F 14G 14H 14I 14J 15A 15B 15C 16A 16B 16C 16D 17A 17B 17C 17D 17E 17F 18A 18B 18C 18D 18E 18F 19A 19B 19C 19D 20A 20B 20C 20D 21A 21B 21C 21D 21E 21F 22A 22B 24A 24B 24C 24D 24E V1 V2 V3 V4 V5 V6 V7 V8 V9 V10 V11 V12 V13 V14 T1 T2 T3 T5 R1 R5 M2 M3 M4 M5 I1 I2 I3 I4 I5 I6 I7 I9'.split(' ');
const HAS=new Set(IDS);
const buf={},pend={};
const GAME=.5,VILLAGE=.38; // master levels (files are levelled to the same loudness)
const ctx=()=>{try{return typeof audio==='function'?audio():null}catch(e){return null}};
function load(id){if(buf[id]||pend[id]||!HAS.has(id))return pend[id];const a=ctx();if(!a)return null;
  pend[id]=fetch('sfx/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{buf[id]=d;return d}).catch(()=>{delete pend[id];return null});return pend[id]}
function out(a,v,rate,b){const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=v;s.connect(g).connect(a.destination);s.start();return s}
function play(id,vol,rate,lvl){if(!HAS.has(id))return false;const a=ctx();if(!a)return true; // muted: stay quiet, but count as handled
  const v=(vol==null?1:vol)*(lvl||(id[0]==='V'||id[0]==='T'||id[0]==='R'?VILLAGE:GAME));
  if(buf[id]){out(a,v,rate,buf[id]);return true}
  const t0=performance.now();const p=load(id);if(p)p.then(b=>{if(b&&performance.now()-t0<450)out(a,v,rate,b)});return true}
let warmed=false;function warm(){if(warmed)return;if(!ctx())return;warmed=true;let i=0;const step=()=>{for(let k=0;k<6&&i<IDS.length;k++)load(IDS[i++]);if(i<IDS.length)setTimeout(step,120)};step()}
['pointerdown','touchend','keydown'].forEach(e=>addEventListener(e,warm,{capture:true,passive:true}));
/* every(id,gap,...): plays at most once per gap seconds (for sounds a game fires many times a second) */
const last={};function every(id,gap,vol,rate){const n=performance.now()/1000;if(last[id]&&n-last[id]<gap)return HAS.has(id);last[id]=n;return play(id,vol,rate)}
/* loop(id,vol): plays a sound on repeat (the intro's wind); returns {stop(fadeSeconds)} */
function loop(id,vol){const a=ctx();const h={s:null,g:null,dead:false,stop(f){this.dead=true;if(!this.g)return;const t=a.currentTime;this.g.gain.setTargetAtTime(0,t,Math.max(.05,(f||.5)/3));const s=this.s;setTimeout(()=>{try{s.stop()}catch(e){}},(f||.5)*1000+300)}};
  if(!a||!HAS.has(id))return h;const v=(vol==null?1:vol)*(id[0]==='V'||id[0]==='T'||id[0]==='R'?VILLAGE:GAME);
  const go=b=>{if(!b||h.dead)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,a.currentTime);g.gain.linearRampToValueAtTime(v,a.currentTime+1.5);s.connect(g).connect(a.destination);s.start();h.s=s;h.g=g};
  if(buf[id])go(buf[id]);else{const p=load(id);if(p)p.then(go)}return h}
window.SFXB={play,every,load,warm,loop,ids:IDS};

/* shared game sounds -> S1..S5 (sfx.note stays a musical synth note) */
function hook(){const s=window.GKIT&&GKIT.sfx;if(!s||s.__bank)return!!s;const o=Object.assign({},s);s.__bank=1;
  s.pop=()=>{play('S1',1,.92+Math.random()*.16)||o.pop()};s.good=()=>{play('S2')||o.good()};s.bad=()=>{play('S3')||o.bad()};
  s.tick=()=>{play('S4',.8)||o.tick()};s.win=()=>{play('S5')||o.win()};s.orig=o;return true}
if(!hook()){let n=0;const iv=setInterval(()=>{if(hook()||++n>60)clearInterval(iv)},100)}
})();
