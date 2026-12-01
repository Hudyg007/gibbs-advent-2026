/* The carollers, drawn live on top of the video village (like snowlive.js / pondlive.js).
   Three villagers stroll the church lane together on Hudson's painted route (zones.js 'villagers');
   tap them and they stop, sing for 6.2 s (notes float up, the tall one's hat pops on the high note), then walk on.
   API: window.CHOIRLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool }
     toScreen(u, y) -> [px, py] in CSS px for village (town) painting coords (0..1 of 2752x1536)
     sc = the village's figure scale (people are sc * walkerSize(y) tall, same as the street walkers)
   Needs family.js (window.FAMILY) and zones.js (window.ZONES). The recording should leave the old singers out. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const FALLBACK=[[.3576,.6107],[.3053,.6081],[.2414,.5951],[.205,.5846],[.1919,.5742],[.1847,.5586],[.1832,.5195],[.1861,.5065],[.1992,.4857],[.1926,.4661],[.1872,.4499],[.1745,.4303],[.169,.391],[.1654,.3620]];
const ROUTE=()=>(window.ZONES&&ZONES.data.villagers&&ZONES.data.villagers.route)||FALLBACK;
const walkerSize=y=>y>=.65?15+(y-.65)*80:Math.max(8,15+(y-.65)*20);
function along(p,t){const n=p.length-1;const f=clamp(t,0,1)*n,i=Math.min(n-1,f|0),k=f-i;return[lerp(p[i][0],p[i+1][0],k),lerp(p[i][1],p[i+1][1],k)]}
const choir={t:.55,dir:-1,sp:.012,singing:0,highNote:0,T:0,box:null};
// three villagers in the family.js style (clothes from the old carollers' colours)
function members(){if(!window.FAMILY)return null;if(choir.m)return choir.m;const B=FAMILY.byId;
  return choir.m=[
    {...B.kevin,id:'caroller1',ht:.96,mustache:null,coat:'#6b3f22',collar:'#b3263a',hair:{style:'short',col:'#3b2416',hi:'#6a4a30'},trou:'#3e4a5e'},
    {...B.cali,id:'caroller2',ht:.9,coat:'#2b4a6e',collar:'#f4efe6'},
    {...B.kevin,id:'caroller3',ht:1.04,mustache:null,coat:'#7a2a2a',collar:'#2f6b47',hair:{style:'short',col:'#6b3f22',hi:'#9a6a4a'},trou:'#4a3a30'}]}
let ac=null;
function tone(f,t0,d,v){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;
  g.gain.setValueAtTime(0,ac.currentTime+t0);g.gain.linearRampToValueAtTime(v,ac.currentTime+t0+.03);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t0+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t0);o.stop(ac.currentTime+t0+d+.05)}catch(e){}}
function song(){if(typeof window.carol==='function'){try{window.carol();return}catch(e){}}[523,587,659,523,659,698,784,784,698,659,587,523].forEach((f,i)=>tone(f,i*.42,.5,.06))}
function sing(){if(choir.singing>0)return false;choir.singing=6.2;choir.highNote=0;song();if(typeof window.say==='function')try{window.say('The carollers sing along.')}catch(e){}return true}

function frame(ctx,toScreen,sc,dt){const M=members();if(!M)return;choir.T+=dt;const T=choir.T,R=ROUTE();
  if(choir.singing>0){choir.singing=Math.max(0,choir.singing-dt);if(choir.singing>0&&choir.singing<1.2&&!choir.highNote){choir.highNote=1;tone(1047,0,1,.07);tone(1568,0,1,.04)}}
  else{choir.t+=dt*choir.sp*choir.dir;if(choir.t>1){choir.t=1;choir.dir=-1}if(choir.t<0){choir.t=0;choir.dir=1}}
  const c=along(R,choir.t),nx=along(R,choir.t+.01*choir.dir);const cf=nx[0]-c[0]>=0?1:-1;
  FAMILY.use(ctx);
  const items=M.map((S,i)=>{let x,y;if(choir.singing>0){x=c[0]+(i-1)*.0065;y=c[1]+(i%2)*.003}else{const q=along(R,choir.t-choir.dir*(i-1)*.03);x=q[0];y=q[1]}return{S,i,x,y}}).sort((a,b)=>a.y-b.y);
  let L=1e9,Rr=-1e9,Tp=1e9,B=-1e9;
  items.forEach(({S,i,x,y})=>{const [px,py]=toScreen(x,y);const H=sc*walkerSize(y)*1.05*S.ht/.93;const bob=choir.singing>0?Math.abs(Math.sin(T*6+i))*H*.06:0;
    const P=FAMILY.drawPerson(S,px,py-bob,H,T+i*.9,choir.singing>0?{face:1,expr:'o',noBall:true}:{walk:true,face:cf,noBall:true});
    // the tall one's hat pops on the high note
    if(i===2&&choir.highNote&&choir.singing>0&&P&&P.top){const k=clamp(1-choir.singing/1.2,0,1),hy=P.top[1]-Math.sin(k*Math.PI)*H*.35;ctx.save();ctx.fillStyle='#b3263a';ctx.strokeStyle='#2a1d14';ctx.lineWidth=Math.max(.8,H*.02);
      ctx.beginPath();ctx.ellipse(P.top[0],hy,H*.11,H*.035,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillRect(P.top[0]-H*.07,hy-H*.1,H*.14,H*.1);ctx.strokeRect(P.top[0]-H*.07,hy-H*.1,H*.14,H*.1);ctx.restore()}
    L=Math.min(L,px-H*.4);Rr=Math.max(Rr,px+H*.4);Tp=Math.min(Tp,py-H*1.1);B=Math.max(B,py+H*.1)});
  choir.box=[L,Tp,Rr,B];
  if(choir.singing>0){const H=sc*walkerSize(c[1]);ctx.save();ctx.fillStyle='#fff3c4';ctx.strokeStyle='rgba(60,40,20,.5)';ctx.lineWidth=2;ctx.font=`700 ${Math.max(12,H*.9)}px Georgia, serif`;
    for(let i=0;i<5;i++){const ph=(T*.6+i/5)%1;const [px,py]=toScreen(c[0]+(i-2)*.008+Math.sin(ph*6+i)*.004,c[1]-.035-ph*.06);ctx.globalAlpha=Math.sin(ph*Math.PI);ctx.strokeText(i%2?'\u266A':'\u266B',px,py);ctx.fillText(i%2?'\u266A':'\u266B',px,py)}ctx.restore()}}

function tap(sx,sy){const b=choir.box;if(!b)return false;const pad=Math.max(14,(b[2]-b[0])*.25);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;sing();return true}
window.CHOIRLIVE={frame,tap,sing,_choir:choir};
})();
