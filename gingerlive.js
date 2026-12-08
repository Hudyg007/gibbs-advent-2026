/* The guy in black and the runaway gingerbread man, outside the bakery (Hudson picked it Dec 8). Drawn live on top of the village videos so tapping works.
   Same interface as the other live scenes:
   window.GINGERLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, go(), CUE, SPOT }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   He waits in the snow in front of the bakery window, peering in and patting his tummy. Tap him: a gingerbread man bolts out of
   the bakery door ("Can't catch me!"), he does a double take ("Hey!") and chases it round in a loop, dives for it, misses as it
   hops aside, and lands face-first in the snow. The cookie dances on his back, giggles and runs home; he gets up with a snowy face. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const INK='#2a1d14';
const ID='guy';                                // family.js id
const SPOT=[.416,.584];                        // where he waits (his feet), village painting units
const DOOR=[.437,.562];                        // the bakery door, behind the lamp post
const LOOP={c:[.419,.594],r:[.021,.011]};      // the chase loop on the snow in front of the bakery (kept above Cali's walk)
const sizeAt=y=>20+(y-.57)*37.7;               // same person scale as Meme, Papa and Joy
const GAG=9.2;
const CUE={out:.15,hey:.75,run:1.1,dive:4.6,land:4.95,giggle:5.9,home:6.9,up:7.3}; // index.html plays sounds on these
const G={T:0,gag:-1,box:null,said:{},msgs:[],puffs:[],look:0,nextLook:2,face:1};
function guy(){return window.FAMILY&&FAMILY.byId[ID]}
function go(){if(G.gag>=0)return;G.gag=0;G.said={};G.puffs=[]}

/* the loop: cookie runs it twice; the man follows a little behind on the same loop */
const LAPS=1.75,RUN=CUE.dive-CUE.run;
function loopAt(a){return[LOOP.c[0]+Math.cos(a)*LOOP.r[0],LOOP.c[1]+Math.sin(a)*LOOP.r[1]]}
const A0=-1.2;                                 // loop angle where the cookie joins it (top right, near the door)
function cookieAng(g){return A0+ez(K(g,CUE.run,CUE.dive))*LAPS*6.283}
function manAng(g){return cookieAng(g)-.75*K(g,CUE.run,CUE.run+.6)-.05}

/* where everything is at gag time g (painting units). Returns {man:[u,v], face, cookie:[u,v], cface, ...} */
function pose(g){const o={};
  // the cookie
  if(g<CUE.out)o.cookie=null;
  else if(g<CUE.run){const k=ez(K(g,CUE.out,CUE.run));const a=DOOR,b=loopAt(A0);o.cookie=[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];o.cface=-1;o.crun=1}
  else if(g<CUE.dive){o.cookie=loopAt(cookieAng(g));const a=cookieAng(g);o.cface=-Math.sin(a)>=0?1:-1;o.crun=1}
  else{const end=loopAt(cookieAng(CUE.dive));o.cend=end;
    if(g<CUE.land){const k=K(g,CUE.dive+.1,CUE.land-.05);o.cookie=[end[0],end[1]-.012*ez(k)-Math.sin(k*Math.PI)*.012];o.cface=1;o.crun=0}
    else o.cookie=[end[0],end[1]-.012]}
  // the man
  if(g<CUE.run){o.man=SPOT.slice();o.face=1;o.walk=false}
  else if(g<CUE.dive){const k=K(g,CUE.run,CUE.run+.5);const a=manAng(g),l=loopAt(a);o.man=[lerp(SPOT[0],l[0],k),lerp(SPOT[1],l[1],k)];o.face=-Math.sin(a)>=0?1:-1;o.walk=true}
  else{const start=loopAt(manAng(CUE.dive)),ce=loopAt(cookieAng(CUE.dive));o.face=ce[0]>=start[0]?1:-1;
    const dk=ez(K(g,CUE.dive,CUE.land));const lie=[lerp(start[0],ce[0]-o.face*.017,dk),lerp(start[1],ce[1]+.002,dk)];o.lie=lie;
    if(g<CUE.up){o.man=lie;o.dive=dk}
    else{const k=K(g,CUE.up+.6,GAG-.2);o.man=[lerp(lie[0],SPOT[0],ez(k)),lerp(lie[1],SPOT[1],ez(k))];o.dive=1-ez(K(g,CUE.up,CUE.up+.45));o.walk=k>0&&k<1;if(k>0&&k<1)o.face=SPOT[0]>=lie[0]?1:-1}}
  // the cookie after the dive: dances on his back, then runs home to the door
  if(g>=CUE.land&&o.cend){const back=[o.lie[0]+o.face*.009,o.lie[1]-.005];const side=[o.cend[0],o.cend[1]-.012];
    if(g<CUE.land+.4){const k=ez(K(g,CUE.land,CUE.land+.4));o.cookie=[lerp(side[0],back[0],k),lerp(side[1],back[1],k)-Math.sin(k*Math.PI)*.01];o.cface=-1}
    else if(g<CUE.home){o.cookie=back;o.cdance=g-CUE.land-.4;o.cface=Math.sin(g*6)>0?1:-1;o.onBack=1}
    else{const k=ez(K(g,CUE.home,CUE.home+1.1));o.cookie=[lerp(back[0],DOOR[0],k),lerp(back[1],DOOR[1],k)-Math.sin(k*Math.PI)*.004];o.cface=DOOR[0]>=back[0]?1:-1;o.crun=1;if(k>=1)o.cookie=null}}
  return o}

/* gingerbread man, feet at (x,y), height s px. face 1 looks right; run = legs/arms swinging; dance = little jig */
function ginger(ctx,x,y,s,face,run,t,dance){ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.lineJoin=ctx.lineCap='round';
  const body='#b8743a',dk='#8a5226',ic='#fffaf2',lw=Math.max(.7,s*.045);
  const sw=run?Math.sin(t*22)*.6:dance!=null?Math.sin(dance*12)*.7:0,bob=run?Math.abs(Math.sin(t*22))*s*.05:dance!=null?Math.abs(Math.sin(dance*12))*s*.08:0;
  ctx.translate(0,-bob);
  const limb=(x0,y0,ang,len,w)=>{ctx.save();ctx.translate(x0,y0);ctx.rotate(ang);ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,0,w,len,w/2):ctx.rect(-w/2,0,w,len);ctx.fill();ctx.stroke();
    ctx.strokeStyle=ic;ctx.lineWidth=lw*.9;ctx.beginPath();for(let i=0;i<=4;i++){const xx=-w*.35+i*w*.175,yy=len*.78+(i%2?w*.12:-w*.12);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke();ctx.restore()};
  // legs, arms
  limb(-s*.08,-s*.36,.25+sw*.6,s*.34,s*.17);limb(s*.08,-s*.36,-.25-sw*.6,s*.34,s*.17);
  limb(-s*.12,-s*.62,1.25+(dance!=null?-sw*1.2-.9:sw*.7),s*.26,s*.15);limb(s*.12,-s*.62,-1.25+(dance!=null?sw*1.2+.9:-sw*.7),s*.26,s*.15);
  // torso
  ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(0,-s*.52,s*.17,s*.22,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,220,170,.25)';ctx.beginPath();ctx.ellipse(-s*.05,-s*.58,s*.06,s*.1,0,0,6.283);ctx.fill();
  // buttons (gumdrops)
  [['#d8323a',-.6],['#3a9a4a',-.5],['#f2c440',-.4]].forEach(([col,yy])=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,s*yy,s*.035,0,6.283);ctx.fill()});
  // head
  ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(0,-s*.84,s*.16,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle=INK;for(const ex of[-.05,.06]){ctx.beginPath();ctx.arc(s*ex,-s*.87,s*.022,0,6.283);ctx.fill()}
  ctx.strokeStyle=ic;ctx.lineWidth=lw*.9;ctx.beginPath();ctx.arc(s*.01,-s*.82,s*.07,.3,2.8);ctx.stroke();
  ctx.fillStyle='rgba(230,120,110,.6)';for(const ex of[-.1,.11]){ctx.beginPath();ctx.arc(s*ex,-s*.8,s*.025,0,6.283);ctx.fill()}
  ctx.restore()}

function bubble(ctx,text,x,y,fs,a){ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=fs*.28;ctx.strokeStyle=INK;ctx.strokeText(text,x,y);ctx.fillStyle='#fff';ctx.fillText(text,x,y);ctx.restore()}

function frame(ctx,toScreen,sc,dt){const S=guy();if(!S)return;G.T+=dt;const T=G.T;
  let g=G.gag;if(g>=0){G.gag+=dt;if(G.gag>GAG)G.gag=-1}
  const gag=g>=0;const o=gag?pose(g):{man:SPOT,face:1};
  const [fx,fy]=toScreen(o.man[0],o.man[1]);const H=sc*sizeAt(o.man[1])*1.05/.93*S.ht;
  FAMILY.use(ctx);
  // idle: looks in the bakery window, pats his tummy
  let hands=null,expr=null,lean=0;
  if(!gag){G.nextLook-=dt;if(G.nextLook<=0){G.look=0;G.nextLook=5+Math.random()*3}
    if(G.look>=0){G.look+=dt;const k=G.look;if(k>2.2)G.look=-1;else{const pat=k<1.6?Math.abs(Math.sin(k*9))*.03:0;hands=[null,[.08,.45+pat,-1]];expr=k>.3&&k<1.9?'happy':null}}}
  // the man's pose in the gag
  let rot=0;
  if(gag){
    if(g>=CUE.hey&&g<CUE.run+.2)expr='o';
    if(g>=CUE.hey-.1&&g<CUE.run){const k=K(g,CUE.hey-.1,CUE.hey+.15);lean=-.12*Math.sin(k*Math.PI);hands=[[-.2,.75,1],[.2,.75,-1]]} // double take, hands up
    if(o.walk&&g<CUE.dive){expr='happy';lean=.12;const p=Math.sin(T*16);hands=[[-.12-p*.08,.55,1],[.12-p*.08,.55,-1]]}
    if(o.dive!=null&&g>=CUE.dive){rot=1.5*ez(clamp(o.dive,0,1));hands=[[-.05,1.05,1],[.12,1.08,-1]];expr=g<CUE.land?'o':'dizzy'}
    if(g>=CUE.up+.45&&g<CUE.up+1)expr='dizzy';
  }
  // face-plant: rotate the whole man about his feet so his head lands in the snow
  ctx.save();if(rot){ctx.translate(fx,fy);ctx.rotate(rot*o.face);ctx.translate(-fx,-fy)}
  const out=FAMILY.drawPerson(S,fx,fy,H,T,{face:o.face,walk:!!o.walk,lean,expr,hands,noShadow:!!rot});
  // snow on his face after the landing
  if(gag&&g>=CUE.land&&out&&out.head){const hh=H*.33,[hx,hy]=out.head;const a=g<CUE.up+1.2?1:1-K(g,CUE.up+1.2,CUE.up+2.4);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#fbfdff';ctx.strokeStyle='rgba(120,140,170,.6)';ctx.lineWidth=Math.max(.6,H*.005);
    for(const[dx,dy,r]of[[-.12,-.33,.08],[.06,-.36,.09],[.02,.08,.05],[-.24,.14,.07],[.25,.12,.06],[-.02,.34,.09],[.15,.3,.06]]){ctx.beginPath();ctx.arc(hx+dx*hh,hy+dy*hh,r*hh,0,6.283);ctx.fill();ctx.stroke()}ctx.globalAlpha=1}}
  ctx.restore();
  // snow burst on landing
  if(gag&&g>=CUE.land&&!G.said.burst){G.said.burst=1;const hx=fx+o.face*H*.95,hy=fy;for(let i=0;i<18;i++)G.puffs.push({x:hx+(Math.random()-.5)*H*.3,y:hy,vx:(Math.random()-.5)*H*1.2,vy:-(.4+Math.random()*1)*H,t:0,r:H*(.02+Math.random()*.03)})}
  for(let i=G.puffs.length-1;i>=0;i--){const p=G.puffs[i];p.t+=dt;if(p.t>1){G.puffs.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=H*3*dt;
    ctx.fillStyle=`rgba(252,253,255,${1-p.t})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
  // the gingerbread man
  if(gag&&o.cookie){const[cx,cy]=toScreen(o.cookie[0],o.cookie[1]);const cH=sc*sizeAt(o.cookie[1])*1.05/.93*.24;
    ginger(ctx,cx,cy,cH,o.cface||1,!!o.crun,T,o.cdance!=null?o.cdance:null);
    if(!G.said.cant&&g>=CUE.out+.2){G.said.cant=1;G.msgs.push({text:"Can't catch me!",t:0,who:'c'})}
    if(!G.said.hee&&g>=CUE.giggle){G.said.hee=1;G.msgs.push({text:'Hee hee!',t:0,who:'c'})}
    G.cpos=[cx,cy-cH*1.15]}
  if(gag&&!G.said.hey&&g>=CUE.hey){G.said.hey=1;G.msgs.push({text:'Hey!',t:0,who:'m'})}
  if(gag&&!G.said.oof&&g>=CUE.up+.5){G.said.oof=1;G.msgs.push({text:'So close!',t:0,who:'m'})}
  // speech
  for(let i=G.msgs.length-1;i>=0;i--){const m=G.msgs[i];m.t+=dt/1.4;if(m.t>1){G.msgs.splice(i,1);continue}
    const p=m.who==='c'&&G.cpos?G.cpos:[fx,(rot>.5?fy-H*.5:out.top)-H*.08];
    bubble(ctx,m.text,p[0],p[1]-m.t*H*.15,Math.max(10,H*(m.who==='c'?.13:.16)),Math.min(1,m.t*8,(1-m.t)*3))}
  G.box=rot>.5?[fx-H*.9,fy-H*.4,fx+H*.9,fy+H*.1]:[fx-H*.28,out.top-H*.05,fx+H*.28,fy+H*.04]}
function tap(sx,sy){const b=G.box;if(!b)return false;const pad=Math.max(12,(b[2]-b[0])*.15);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;go();return true}
window.GINGERLIVE={frame,tap,go,CUE,_g:G,SPOT,pose};
})();
