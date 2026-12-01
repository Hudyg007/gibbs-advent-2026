/* Meme and Papa, Hudson's grandparents, strolling arm in arm in front of the Toys shop (asked for by Hudson Dec 1).
   Drawn live on top of the village videos so tapping them works, same interface as the other live scenes:
   window.GRANDLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, slip() }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   They walk slowly along the route Hudson painted, from the Toys shop down the main road and out along one of its two forks,
   stop at each end to look around. Tap them: Meme slips in the snow and Papa catches her (Hudson's idea, Dec 1). */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const INK='#2a1d14';
/* Hudson's painted zone for Meme + Papa (walking zones tool, Dec 1): from the Toys shop down the main road, which forks at the bottom.
   Painting units of the village panel. The left fork stops above the lamp post at u .407 (it stands in front of them lower down). */
const TRUNK=[[.622,.585],[.603,.625],[.586,.645],[.571,.665],[.557,.685],[.547,.705],[.541,.735],[.541,.765],[.548,.795]];
const LEFT=[[.522,.82],[.488,.845],[.468,.865],[.455,.885],[.447,.897]];
const RIGHT=[[.556,.825],[.585,.845],[.612,.862],[.636,.879],[.66,.897],[.684,.916]]; // swings out below the lamp post at u .581 so they pass in front of it, not through it
const ROUTES=[TRUNK.concat(LEFT),TRUNK.concat(RIGHT)];
/* figure size: matches Jasper (walkerSize .835) on the road and reads as grown-ups beside the Toys shop door at the top */
const sizeAt=y=>20+(y-.57)*37.7;
const RLc=new Map();function routeLen(R){if(RLc.has(R))return RLc.get(R);const d=[0];for(let i=1;i<R.length;i++)d.push(d[i-1]+Math.hypot((R[i][0]-R[i-1][0])*2752,(R[i][1]-R[i-1][1])*1536));const o={d,L:d[d.length-1]};RLc.set(R,o);return o}
function along(t){const R=ROUTES[G.r],{d,L}=routeLen(R);const s=clamp(t,0,1)*L;let i=1;while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);return[lerp(R[i-1][0],R[i][0],k),lerp(R[i-1][1],R[i][1],k)]}

const G={r:0,t:.02,dir:1,sp:9,pause:0,look:0,gag:-1,T:0,box:null,prints:[],puffs:[],msgs:[]};
const GAG=3.6; // seconds the slip-and-catch gag lasts
const CUE={slip:.3,catch:1.05}; // when Meme's foot goes and when Papa catches her (index.html plays the slip sound on the first)
function people(){if(!window.FAMILY||!FAMILY.byId.papa)return null;return[FAMILY.byId.papa,FAMILY.byId.meme]}
function slip(){if(G.gag>=0)return;G.gag=0;G.said={}}
const K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
function bubble(ctx,text,x,y,fs,a){ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=fs*.28;ctx.strokeStyle=INK;ctx.strokeText(text,x,y);ctx.fillStyle='#fff';ctx.fillText(text,x,y);ctx.restore()}

function frame(ctx,toScreen,sc,dt){const M=people();if(!M)return;G.T+=dt;const T=G.T,{L}=routeLen(ROUTES[G.r]);
  const g=G.gag; // seconds into the gag, or -1
  if(g>=0){G.gag+=dt;if(G.gag>GAG)G.gag=-1}
  else{
    if(G.pause>0)G.pause-=dt;
    else{G.t+=dt*G.sp/L*G.dir;if(G.t>1||G.t<0){G.t=clamp(G.t,0,1);G.dir*=-1;G.pause=2.5+Math.random()*2;G.look=0;if(G.t===0)G.r=Math.random()<.5?0:1}}} // back at the Toys shop: pick a fork for the next walk
  const gag=g>=0,walking=!gag&&G.pause<=0;
  const c=along(G.t),nx=along(G.t+.01*G.dir);const cf=nx[0]-c[0]>=0?1:-1;
  FAMILY.use(ctx);
  for(let i=G.prints.length-1;i>=0;i--){const p=G.prints[i];p.a-=dt*.12;if(p.a<=0){G.prints.splice(i,1);continue}const [px,py]=toScreen(p.x,p.y);ctx.fillStyle=`rgba(120,140,175,${p.a*.35})`;ctx.beginPath();ctx.ellipse(px,py,sc*1.1,sc*.45,0,0,6.283);ctx.fill()}
  const [px,py]=toScreen(c[0],c[1]);const H0=sc*sizeAt(c[1])*1.05/.93;
  const gap=H0*(gag?.42:.27); // Papa on the left, Meme on the right
  const xs=[px-gap/2,px+gap/2];
  if(walking&&Math.random()<dt*3)G.prints.push({x:c[0],y:c[1]+.002,a:1});
  /* the gag: Meme's foot slides out in the snow, she tips back with arms flailing, Papa grabs her, holds her, and pulls her back up; then they laugh */
  let mo=null,po=null;
  if(gag){const fallK=K(g,.7,1.0),upK=K(g,1.9,2.5),hold=g>=1.0&&g<1.9;
    const drop=.38*ez(fallK)*(1-ez(upK)),bounce=hold?Math.sin((g-1)*14)*.04*Math.max(0,1-(g-1)*2.5):0;
    if(g<CUE.slip)mo={face:1,noBall:true};
    else if(g<.7)mo={face:1,noBall:true,pose:'hit',k:.2+K(g,CUE.slip,.7)*.4,expr:'o',lean:Math.sin(g*24)*.1-K(g,CUE.slip,.7)*.08}; // windmilling arms, wobbling
    else mo={face:1,noBall:true,pose:upK<1?'fall':'stand',drop,lean:(-.08-.32*ez(fallK))*(1-ez(upK))+bounce,expr:g<2.3?'o':'happy'};
    const reachK=ez(K(g,.55,1.0))*(1-ez(K(g,2.4,2.9)));
    po={face:1,noBall:true,lean:.12*reachK,expr:g<.6?null:g<1.1?'o':'happy',
      hands:reachK>.05?[[lerp(-.12,.25,reachK),lerp(.47,.52,reachK),-1],[lerp(.12,.33,reachK),lerp(.47,.66,reachK),-1]]:null};
    // snow kicked up where her foot slid
    if(g>=CUE.slip&&!G.said.puff){G.said.puff=1;for(let i=0;i<8;i++)G.puffs.push({x:xs[1]+H0*.05,y:py,vx:(.4+Math.random())*H0*.9,vy:-(.3+Math.random()*.6)*H0*.8,t:0})}
    if(g>=CUE.slip&&!G.said.a){G.said.a=1;G.msgs.push({text:'Whoa!',who:1,t:0})}
    if(g>=CUE.catch&&!G.said.b){G.said.b=1;G.msgs.push({text:'Got you!',who:0,t:0})}
    if(g>=2.5&&!G.said.c){G.said.c=1;G.msgs.push({text:'Ha ha!',who:2,t:0})}}
  let Lb=1e9,Rb=-1e9,Tp=1e9,Bt=-1e9;const out=[];
  // Meme is drawn after Papa: his arm through hers sits behind her, and during the catch she tips back into his hands
  [0,1].forEach(i=>{const S=M[i],H=H0*S.ht,x=xs[i];let o;
    if(gag)o=i===0?po:mo;
    else{const face=cf;
      // Papa's inner hand hooks through Meme's arm. Hands are in H units in the body's own frame (mirrored by face)
      const inner=(i===0?1:-1)*face;const hand=[.15*inner,.5,inner>0?-1:1];
      o={walk:walking,face,noBall:true};
      if(i===0)o.hands=inner>0?[null,hand]:[hand,null]; // her own arms stay natural (her sleeve across him read as a dark flap)
      if(G.pause>0&&!walking)o.expr=Math.sin(T*.7+i)>.6?'happy':null}
    const bob=walking?Math.abs(Math.sin(T*3.2+i*.5))*H*.012:0;
    out[i]=FAMILY.drawPerson(S,x,py-bob,H,T+i*.9,o);
    Lb=Math.min(Lb,x-H*.4);Rb=Math.max(Rb,x+H*.4);Tp=Math.min(Tp,py-H*1.1);Bt=Math.max(Bt,py+H*.1)});
  G.box=[Lb,Tp,Rb,Bt];
  for(let i=G.puffs.length-1;i>=0;i--){const f=G.puffs[i];f.t+=dt;if(f.t>.9){G.puffs.splice(i,1);continue}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=H0*2.2*dt;
    const r=Math.max(1.5,H0*.035)*(1+f.t);ctx.fillStyle=`rgba(255,255,255,${.9*(1-f.t/.9)})`;ctx.beginPath();ctx.arc(f.x,Math.min(f.y,py),r,0,6.283);ctx.fill()}
  for(let i=G.msgs.length-1;i>=0;i--){const m=G.msgs[i];m.t+=dt/1.1;if(m.t>1){G.msgs.splice(i,1);continue}
    const x=m.who===2?px:xs[m.who],y=py-H0*1.02-m.t*H0*.2;bubble(ctx,m.text,x,y,Math.max(11,H0*.2),Math.min(1,m.t*8,(1-m.t)*3))}
}
function tap(sx,sy){const b=G.box;if(!b)return false;const pad=Math.max(14,(b[2]-b[0])*.25);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;slip();return true}
window.GRANDLIVE={frame,tap,slip,CUE,_g:G,ROUTES};
})();
