/* The three singing villagers (carollers), v2 for the standalone scene (cast/iso/anim-choir.html).
   Same interface and route as advent-calendar/choirlive.js, so it can replace it in the village:
   window.CHOIRLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, sing() }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   They stroll the church lane together on Hudson's painted route (zones.js 'villagers'), each carrying a red song book.
   Tap them: they bunch up, turn to face you, open their books and sing "Deck the Halls" in three parts,
   swaying in time, notes floating from each mouth; the tall one's hat pops off on the last high note. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const INK='#2a1d14';
const FALLBACK=[[.3597,.6139],[.307,.6107],[.2435,.5983],[.2071,.5866],[.1944,.5788],[.1871,.5638],[.1846,.5247],[.1882,.5098],[.1944,.4902],[.1926,.4661],[.1871,.4499],[.1744,.4303],[.169,.3913],[.1653,.362]];
const ROUTE=()=>(window.ZONES&&ZONES.data.villagers&&ZONES.data.villagers.route)||FALLBACK;
const walkerSize=y=>y>=.65?15+(y-.65)*80:Math.max(8,15+(y-.65)*20);
/* route measured by length so they walk at an even pace */
let RL=null;function routeLen(R){if(RL&&RL.R===R)return RL;const d=[0];for(let i=1;i<R.length;i++)d.push(d[i-1]+Math.hypot((R[i][0]-R[i-1][0])*2752,(R[i][1]-R[i-1][1])*1536));return RL={R,d,L:d[d.length-1]}}
function along(R,t){const {d,L}=routeLen(R);const s=clamp(t,0,1)*L;let i=1;while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);return[lerp(R[i-1][0],R[i][0],k),lerp(R[i-1][1],R[i][1],k)]}

/* "Deck the Halls" (traditional), three parts. Each step: [beats, melody, alto, bass] in Hz (0 = rest) */
const N={G2:98,C3:131,D3:147,E3:165,F3:175,G3:196,A3:220,B3:247,C4:262,D4:294,E4:330,F4:349,G4:392,A4:440,B4:494,C5:523};
const SONG=[[1.5,'G4','E4','C3'],[.5,'F4','D4','C3'],[1,'E4','C4','C3'],[1,'D4','B3','G2'],[1,'C4','G3','C3'],[1,'D4','B3','G2'],[1,'E4','C4','C3'],[1,'C4','A3','F3'],
  [.5,'D4','B3','G3'],[.5,'E4','C4','G3'],[.5,'F4','D4','G3'],[.5,'D4','B3','G3'],[1.5,'E4','C4','C3'],[.5,'D4','B3','G2'],[1,'C4','A3','F3'],[1,'B3','G3','G2'],[2,'C4','E3','C3'],
  [.5,'G4','E4','C3'],[.5,'A4','F4','F3'],[.5,'G4','E4','C3'],[.5,'F4','D4','G2'],[1.5,'E4','C4','C3'],[.5,'D4','B3','G2'],[1,'C5','E4','C3'],[3,'C5','G4','C3']];
const BEAT=.36,SONG_LEN=SONG.reduce((a,s)=>a+s[0],0)*BEAT;
const VOICE=[{part:2,col:'#ffe08a'},{part:1,col:'#cfe6ff'},{part:3,col:'#ffd0d6'}]; // who sings which line: tall one gets the bass

const choir={t:.55,dir:-1,sp:16,singing:0,gather:0,T:0,box:null,steps:[],notes:[],prints:[],hat:null};
function members(){if(!window.FAMILY)return null;if(choir.m)return choir.m;const B=FAMILY.byId;
  return choir.m=[
    {...B.kevin,id:'caroller1',ht:.96,mustache:null,coat:'#6b3f22',collar:'#b3263a',hair:{style:'short',col:'#3b2416',hi:'#6a4a30'},trou:'#3e4a5e'},
    {...B.cali,id:'caroller2',ht:.9,coat:'#2b4a6e',collar:'#f4efe6'},
    {...B.kevin,id:'caroller3',ht:1.04,mustache:null,coat:'#7a2a2a',collar:'#2f6b47',hair:{style:'short',col:'#6b3f22',hi:'#9a6a4a'},trou:'#4a3a30'}].map(S=>({...S,st:{wave:0,hop:0,blink:1+Math.random()*2,look:0}}))}

let ac=null,master=null;
function audio(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.9;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function voice(f,t0,d,v,type){const o=ac.createOscillator(),g=ac.createGain(),vib=ac.createOscillator(),vg=ac.createGain();o.type=type;o.frequency.value=f;
  vib.frequency.value=5.2;vg.gain.value=f*.006;vib.connect(vg).connect(o.frequency);       // a little vibrato so it sounds sung, not beeped
  const a=ac.currentTime+t0;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.06);g.gain.setValueAtTime(v*.85,a+Math.max(.07,d-.12));g.gain.linearRampToValueAtTime(0,a+d);
  o.connect(g).connect(master);o.start(a);vib.start(a);o.stop(a+d+.05);vib.stop(a+d+.05)}
function play(){if(!audio())return;let t=.05;for(const [b,m,al,ba] of SONG){const d=b*BEAT*.95;voice(N[m],t,d,.055,'triangle');voice(N[al],t,d,.035,'triangle');voice(N[ba],t,d,.04,'sine');t+=b*BEAT}}

function sing(){if(choir.singing>0||choir.gather>0)return false;choir.gather=.6;choir.hat=null;return true}
function startSong(){choir.singing=SONG_LEN+1.8;choir.songT=0;choir.step=0;choir.nextAt=0;
  if(!(window.SFXB&&SFXB.play('V11')))play()}   // the approved carollers sound (sound thread's V11) when the village has it; synth only as a fallback

function frame(ctx,toScreen,sc,dt){const M=members();if(!M)return;choir.T+=dt;const T=choir.T,R=ROUTE(),{L}=routeLen(R);
  // gather -> sing -> walk on
  if(choir.gather>0){choir.gather=Math.max(0,choir.gather-dt);if(choir.gather===0)startSong()}
  let beatPulse=0,cur=null;
  if(choir.singing>0){choir.singing=Math.max(0,choir.singing-dt);choir.songT+=dt;
    while(choir.step<SONG.length&&choir.songT>=choir.nextAt){const s=SONG[choir.step];cur=s;choir.lastStep=choir.step;choir.stepT=0;
      VOICE.forEach((v,i)=>{if(Math.random()<.75||choir.step===SONG.length-1)choir.notes.push({i,t:0,dx:(Math.random()-.5)*.6,sym:String.fromCharCode(s[0]>=1.5?0x266B:0x266A)})});
      if(choir.step===SONG.length-1)choir.hat={t:0};
      choir.nextAt+=s[0]*BEAT;choir.step++}
    choir.stepT=(choir.stepT||0)+dt;beatPulse=Math.max(0,1-choir.stepT/(BEAT*.8))}
  const still=choir.singing>0||choir.gather>0;
  if(!still){choir.t+=dt*choir.sp/L*choir.dir;if(choir.t>1){choir.t=1;choir.dir=-1}if(choir.t<0){choir.t=0;choir.dir=1}}
  const c=choir.c=along(R,choir.t),nx=along(R,choir.t+.01*choir.dir);const cf=nx[0]-c[0]>=0?1:-1;
  const gk=choir.singing>0?1:choir.gather>0?ez(1-choir.gather/.6):0;      // 0 = walking in a line, 1 = bunched up facing you
  FAMILY.use(ctx);
  // footprints in the snow fade behind them
  for(let i=choir.prints.length-1;i>=0;i--){const p=choir.prints[i];p.a-=dt*.12;if(p.a<=0){choir.prints.splice(i,1);continue}const [px,py]=toScreen(p.x,p.y);ctx.fillStyle=`rgba(120,140,175,${p.a*.35})`;ctx.beginPath();ctx.ellipse(px,py,sc*1.1,sc*.45,0,0,6.283);ctx.fill()}
  const items=M.map((S,i)=>{const q=along(R,choir.t-choir.dir*(i-1)*24/L);const gx=c[0]+(i-1)*.0068,gy=c[1]+(i===1?.0035:0);
    return{S,i,x:lerp(q[0],gx,gk),y:lerp(q[1],gy,gk)}}).sort((a,b)=>a.y-b.y);
  let Lb=1e9,Rb=-1e9,Tp=1e9,Bt=-1e9;
  items.forEach(({S,i,x,y})=>{const [px,py]=toScreen(x,y);const H=sc*walkerSize(y)*1.05*S.ht/.93;S._H=H;
    if(!still&&Math.random()<dt*3)choir.prints.push({x,y,a:1});
    let o;
    if(gk>0){const sway=Math.sin(T*Math.PI/BEAT/2+i*.4)*.035*gk,bob=choir.singing>0?beatPulse*H*.025:0;
      const open=choir.singing>0&&beatPulse>.25;
      o={face:1,noBall:true,lean:sway,expr:open?'o':'happy',hands:[[-.075,.5,-1],[.075,.5,1]]};
      S._P=FAMILY.drawPerson(S,px,py-bob,H,T+i*.9,o);S._p=[px,py-bob];
      // open song book held in both hands
      const bx=px+sway*H*.4,by=py-bob-H*.5,bw=H*.2,bh=H*.13;ctx.save();ctx.translate(bx,by);ctx.lineWidth=Math.max(.7,H*.012);ctx.strokeStyle=INK;
      ctx.fillStyle='#a3242f';ctx.beginPath();ctx.moveTo(-bw*.55,-bh*.55);ctx.lineTo(0,-bh*.45);ctx.lineTo(bw*.55,-bh*.55);ctx.lineTo(bw*.55,bh*.5);ctx.lineTo(0,bh*.6);ctx.lineTo(-bw*.55,bh*.5);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#fbf3df';ctx.beginPath();ctx.moveTo(-bw*.48,-bh*.45);ctx.lineTo(0,-bh*.35);ctx.lineTo(bw*.48,-bh*.45);ctx.lineTo(bw*.48,bh*.38);ctx.lineTo(0,bh*.48);ctx.lineTo(-bw*.48,bh*.38);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(60,40,30,.45)';ctx.lineWidth=Math.max(.5,H*.006);for(let r=0;r<3;r++){const yy=-bh*.2+r*bh*.2;ctx.beginPath();ctx.moveTo(-bw*.4,yy);ctx.lineTo(-bw*.07,yy+bh*.05);ctx.moveTo(bw*.07,yy+bh*.05);ctx.lineTo(bw*.4,yy);ctx.stroke()}
      ctx.restore()}
    else{o={walk:true,face:cf,noBall:true};S._P=FAMILY.drawPerson(S,px,py,H,T+i*.9,o);S._p=[px,py];
      // closed book tucked under the arm nearest us
      const bx=px+cf*H*.13,by=py-H*.5;ctx.save();ctx.translate(bx,by);ctx.rotate(cf*.15);ctx.fillStyle='#a3242f';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(.7,H*.012);ctx.beginPath();ctx.rect(-H*.03,-H*.07,H*.06,H*.13);ctx.fill();ctx.stroke();ctx.restore()}
    // the tall one's hat pops on the last high note
    if(i===2&&S._P&&S._P.head){const P=S._P;let hy=P.top+H*.035,hx=P.head[0],rot=0;if(choir.hat){choir.hat.t+=dt/3;const k=clamp(choir.hat.t*3,0,1);hy-=Math.sin(Math.min(1,k)*Math.PI)*H*.45;rot=k*Math.PI*2*(k<1?1:0)}
      ctx.save();ctx.translate(hx,hy+H*.01);ctx.rotate(rot);ctx.fillStyle='#2c2a33';ctx.strokeStyle=INK;ctx.lineWidth=Math.max(.8,H*.015);
      ctx.beginPath();ctx.ellipse(0,0,H*.1,H*.028,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillRect(-H*.062,-H*.11,H*.124,H*.11);ctx.strokeRect(-H*.062,-H*.11,H*.124,H*.11);
      ctx.fillStyle='#b3263a';ctx.fillRect(-H*.062,-H*.035,H*.124,H*.025);ctx.restore()}
    Lb=Math.min(Lb,px-H*.4);Rb=Math.max(Rb,px+H*.4);Tp=Math.min(Tp,py-H*1.1);Bt=Math.max(Bt,py+H*.1)});
  choir.box=[Lb,Tp,Rb,Bt];
  // notes float up from each singer's mouth, in their own colour
  for(let i=choir.notes.length-1;i>=0;i--){const n=choir.notes[i];n.t+=dt/1.8;if(n.t>1){choir.notes.splice(i,1);continue}const S=M[n.i];if(!S._p)continue;const H=S._H;
    const x=S._p[0]+n.dx*H*.6+Math.sin(n.t*7+n.i)*H*.08,y=S._p[1]-H*.95-n.t*H*.7,fs=Math.max(11,H*.24);
    ctx.save();ctx.globalAlpha=Math.min(1,n.t*8,(1-n.t)*2.5);ctx.font=`700 ${fs}px Georgia, serif`;ctx.textAlign='center';ctx.lineWidth=fs*.16;ctx.lineJoin='round';ctx.strokeStyle=INK;ctx.fillStyle=VOICE[n.i].col;
    ctx.strokeText(n.sym,x,y);ctx.fillText(n.sym,x,y);ctx.restore()}}

function tap(sx,sy){const b=choir.box;if(!b)return false;const pad=Math.max(14,(b[2]-b[0])*.25);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;sing();return true}
window.CHOIRLIVE={frame,tap,sing,_choir:choir};
})();
