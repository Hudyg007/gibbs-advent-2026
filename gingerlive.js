/* The guy in black and the runaway gingerbread man, outside the bakery (Hudson picked it Dec 8). Drawn live on top of the village videos so tapping works.
   Same interface as the other live scenes:
   window.GINGERLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, go(), CUE, SPOT }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   He waits in the snow in front of the bakery window, patting his tummy. Tap him: a gingerbread man bolts out of the bakery door
   ("Can't catch me!"), he does a double take ("Hey!") and chases it right across the square in front of the big tree. At the far
   end the cookie stops, he lunges, it scoots between his legs and he spins round ("Whoa!"). Chasing it back he trips, stumbles,
   windmills and belly-flops into the snow, legs kicking. The cookie dances on his back ("Hee hee!") and runs home; he gets up with
   a snowy face ("So close!") and walks back to his spot. (Hudson Dec 8: chase across more of the map; a real stumble, not a plank fall.) */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const INK='#2a1d14';
const ID='guy';                                // family.js id
const SPOT=[.416,.584];                        // where he waits (his feet), village painting units
/* the chase route: out of the bakery door (behind the lamp post), down past him, then right across the open snow in front of the
   big tree, stopping short of the lamp post on the far side. Painting units of the village panel. */
const R=[[.437,.562],[.432,.585],[.427,.604],[.44,.624],[.468,.634],[.5,.638],[.528,.635],[.549,.629]];
const sizeAt=y=>20+(y-.57)*37.7;               // same person scale as Meme, Papa and Joy
const GAG=13.2;
const CUE={out:.15,hey:.75,run:1.15,lunge:4.35,under:4.55,whoa:4.7,back:5.15,trip:7.15,land:7.75,giggle:8.6,home:9.5,up:10.2,walk:11.0}; // index.html plays sounds on these
const G={T:0,gag:-1,box:null,said:{},msgs:[],puffs:[],look:-1,nextLook:2};
function guy(){return window.FAMILY&&FAMILY.byId[ID]}
function go(){if(G.gag>=0)return;G.gag=0;G.said={};G.puffs=[]}

/* route by arc length (painting px) so both run at an even pace */
const D=[0];for(let i=1;i<R.length;i++)D.push(D[i-1]+Math.hypot((R[i][0]-R[i-1][0])*2752,(R[i][1]-R[i-1][1])*1536));const L=D[D.length-1];
function at(s){s=clamp(s,0,L);let i=1;while(i<D.length-1&&D[i]<s)i++;const k=(s-D[i-1])/Math.max(1e-6,D[i]-D[i-1]);return[lerp(R[i-1][0],R[i][0],k),lerp(R[i-1][1],R[i][1],k)]}
const sJoin=D[1]+8,GAP=46,sTrip=D[3]+30;      // where he joins the route, how far behind the cookie he runs, where he trips on the way back
const sEnd=L,sStop=L-GAP*.8;                   // the cookie waits at the end; he stops just short of it
const sLie=sTrip-GAP*.55;                      // where his feet end up after the stumble

/* where everything is at gag time g */
function plan(g){const o={face:1};
  // ---- cookie ----
  let cs=null,cf=1,crun=1,ctaunt=0;
  if(g<CUE.out){cs=null}
  else if(g<CUE.run){cs=lerp(0,sJoin+GAP,ez(K(g,CUE.out,CUE.run-.2)));cf=-1;crun=g<CUE.run-.2?1:0;ctaunt=g>=CUE.run-.2}
  else if(g<CUE.lunge-.4){cs=lerp(sJoin+GAP,sEnd,ez(K(g,CUE.run,CUE.lunge-.4)));cf=1}
  else if(g<CUE.under){cs=sEnd;cf=-1;crun=0;ctaunt=1}
  else if(g<CUE.trip+.2){cs=lerp(sEnd,sTrip-GAP*1.5,ez(K(g,CUE.under,CUE.trip+.2)));cf=-1}
  else cs=sTrip-GAP*1.5;
  if(cs!=null){o.cookie=at(cs);o.cface=cf;o.crun=crun;o.ctaunt=ctaunt}
  // ---- the man ----
  let walk=false,face=1;
  if(g<CUE.run){o.man=SPOT.slice()}
  else if(g<CUE.lunge){const s=lerp(sJoin,sStop,ez(K(g,CUE.run+.2,CUE.lunge)));const k=ez(K(g,CUE.run,CUE.run+.4));const p=at(s);o.man=[lerp(SPOT[0],p[0],k),lerp(SPOT[1],p[1],k)];walk=true;face=1}
  else if(g<CUE.back){o.man=at(sStop+GAP*.25*ez(K(g,CUE.lunge,CUE.under)));face=1}
  else if(g<CUE.trip){o.man=at(lerp(sStop+GAP*.25,sTrip,ez(K(g,CUE.back,CUE.trip))));walk=true;face=-1}
  else if(g<CUE.walk){o.man=at(lerp(sTrip,sLie,Math.min(1,K(g,CUE.trip,CUE.land-.2))));face=-1}
  else{const a=at(sLie),k=ez(K(g,CUE.walk,GAG-.3));o.man=[lerp(a[0],SPOT[0],k),lerp(a[1],SPOT[1],k)];walk=k>0&&k<1;face=k>=1?1:(SPOT[0]>=a[0]?1:-1)}
  o.walk=walk;o.face=face;
  // ---- after the fall: cookie hops onto his back, dances, runs home ----
  if(g>=CUE.land){const lie=at(sLie);const back=[lie[0]-.011,lie[1]-.007],wait=at(sTrip-GAP*1.5);
    if(g<CUE.land+.45){const k=ez(K(g,CUE.land+.05,CUE.land+.45));o.cookie=[lerp(wait[0],back[0],k),lerp(wait[1],back[1],k)-Math.sin(k*Math.PI)*.012];o.cface=1;o.crun=0}
    else if(g<CUE.home){o.cookie=back;o.cdance=g-CUE.land-.45;o.cface=Math.sin(g*6)>0?1:-1;o.crun=0}
    else{const k=K(g,CUE.home,CUE.home+1.3),s0=sTrip-GAP*1.1,p0=at(s0);o.cookie=k<.15?[lerp(back[0],p0[0],k/.15),lerp(back[1],p0[1],k/.15)-Math.sin(k/.15*Math.PI)*.008]:at(lerp(s0,0,ez((k-.15)/.85)));o.cface=-1;o.crun=1;if(k>=1)o.cookie=null}}
  return o}

/* gingerbread man, feet at (x,y), height s px. face 1 looks right; run = legs/arms swinging; dance = little jig; taunt = waggles arms */
function ginger(ctx,x,y,s,face,run,t,dance,taunt){ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.lineJoin=ctx.lineCap='round';
  const body='#b8743a',ic='#fffaf2',lw=Math.max(.7,s*.045);
  const sw=run?Math.sin(t*22)*.6:dance!=null?Math.sin(dance*12)*.7:taunt?Math.sin(t*14)*.5:0,bob=run?Math.abs(Math.sin(t*22))*s*.05:dance!=null?Math.abs(Math.sin(dance*12))*s*.08:0;
  ctx.translate(0,-bob);
  const limb=(x0,y0,ang,len,w)=>{ctx.save();ctx.translate(x0,y0);ctx.rotate(ang);ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,0,w,len,w/2):ctx.rect(-w/2,0,w,len);ctx.fill();ctx.stroke();
    ctx.strokeStyle=ic;ctx.lineWidth=lw*.9;ctx.beginPath();for(let i=0;i<=4;i++){const xx=-w*.35+i*w*.175,yy=len*.78+(i%2?w*.12:-w*.12);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke();ctx.restore()};
  const legs=run||dance!=null?sw*.6:0;
  limb(-s*.08,-s*.36,.25+legs,s*.34,s*.17);limb(s*.08,-s*.36,-.25-legs,s*.34,s*.17);
  const up=dance!=null||taunt;
  limb(-s*.12,-s*.62,1.25+(up?-sw*1.2-.9:sw*.7),s*.26,s*.15);limb(s*.12,-s*.62,-1.25+(up?sw*1.2+.9:-sw*.7),s*.26,s*.15);
  ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(0,-s*.52,s*.17,s*.22,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,220,170,.25)';ctx.beginPath();ctx.ellipse(-s*.05,-s*.58,s*.06,s*.1,0,0,6.283);ctx.fill();
  [['#d8323a',-.6],['#3a9a4a',-.5],['#f2c440',-.4]].forEach(([col,yy])=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,s*yy,s*.035,0,6.283);ctx.fill()});
  ctx.fillStyle=body;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(0,-s*.84,s*.16,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle=INK;for(const ex of[-.05,.06]){ctx.beginPath();ctx.arc(s*ex,-s*.87,s*.022,0,6.283);ctx.fill()}
  ctx.strokeStyle=ic;ctx.lineWidth=lw*.9;ctx.beginPath();ctx.arc(s*.01,-s*.82,s*.07,.3,2.8);ctx.stroke();
  ctx.fillStyle='rgba(230,120,110,.6)';for(const ex of[-.1,.11]){ctx.beginPath();ctx.arc(s*ex,-s*.8,s*.025,0,6.283);ctx.fill()}
  ctx.restore()}

function bubble(ctx,text,x,y,fs,a){ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=fs*.28;ctx.strokeStyle=INK;ctx.strokeText(text,x,y);ctx.fillStyle='#fff';ctx.fillText(text,x,y);ctx.restore()}

/* the man's body for gag time g: drawPerson opts, plus a whole-body tip (rot, about a pivot `piv` H above the ground) for the fall */
function body(g,o,T){const r={opts:{face:o.face,walk:o.walk},rot:0,piv:0};const op=r.opts;
  const run=lean=>{const p=Math.sin(T*16);op.lean=lean;op.expr='happy';op.hands=[[-.12-p*.08,.55,1],[.12-p*.08,.55,-1]]};
  if(g<CUE.hey-.1)return r;
  if(g<CUE.run){const k=K(g,CUE.hey-.1,CUE.hey+.15);op.lean=-.12*Math.sin(k*Math.PI);op.hands=[[-.2,.75,1],[.2,.75,-1]];op.expr='o';return r}  // double take
  if(g<CUE.lunge){run(.12);return r}
  if(g<CUE.under+.1){const k=ez(K(g,CUE.lunge,CUE.under));op.lean=.25*k;op.hands=[[lerp(-.12,.16,k),lerp(.55,.5,k),1],[lerp(.12,.28,k),lerp(.55,.52,k),-1]];op.expr='o';
    op.feet=[[lerp(-.055,-.13,k),.035],[lerp(.055,.13,k),.035]];return r}  // lunge, legs apart (the cookie scoots through)
  if(g<CUE.back){const k=ez(K(g,CUE.under+.1,CUE.back));op.pose='spin';op.spin=k*Math.PI;op.expr='o';if(k>.5)op.face=-1;return r} // spins round
  if(g<CUE.trip){run(.14);return r}
  if(g<CUE.up){op.walk=false;op.expr='o';
    if(g<CUE.trip+.3){const k=K(g,CUE.trip,CUE.trip+.3); // toe catches: one foot kicks up behind, arms fly up
      op.lean=.2+.12*k;op.feet=[[-.06,.035],[.08,.035+.13*Math.sin(k*Math.PI)]];op.hands=[[-.3,.95,-1],[.28,.9,1]];return r}
    if(g<CUE.land-.3){const k=K(g,CUE.trip+.3,CUE.land-.3); // two stumbling steps, windmilling, leaning further each step
      const st=Math.sin(k*Math.PI*2);op.lean=lerp(.32,.6,k);op.feet=[[-.07,.035+.08*Math.max(0,st)],[.07,.035+.08*Math.max(0,-st)]];
      const w=T*22;op.hands=[[-.28+Math.cos(w)*.1,.82+Math.sin(w)*.16,-1],[.28-Math.cos(w+1.6)*.1,.82+Math.sin(w+1.6)*.16,1]];return r}
    if(g<CUE.land){const k=K(g,CUE.land-.3,CUE.land); // knees buckle and he pitches forward over them, arms out to catch himself
      op.pose='fall';op.drop=ez(k);op.lean=0;r.rot=lerp(.6,1.4,k*k);r.piv=.2*ez(k);op.hands=[[-.12,1.12,-1],[.12,1.1,1]];op.noShadow=k>.6;return r}
    // belly flop: little bounce, shins up in the air behind him, feet kicking
    const a=g-CUE.land,bounce=a<.35?Math.sin(a/.35*Math.PI)*.14:0,kick=a>.4?Math.sin(a*9):0;
    op.pose='fall';op.drop=1;op.lean=0;r.rot=1.42-bounce;r.piv=.2;op.noShadow=true;
    op.feet=[[-.22,.3+kick*.06],[-.3,.22-kick*.06]];op.hands=[[-.12,1.14,-1],[.14,1.1,1]];op.expr=a<.9?'o':'dizzy';return r}
  if(g<CUE.walk){const k=ez(K(g,CUE.up,CUE.up+.5));op.expr='dizzy';op.noShadow=k<.5;
    if(k<1){op.pose='fall';op.drop=1-k;r.rot=1.42*(1-ez(K(g,CUE.up,CUE.up+.35)));r.piv=.2*(1-k);op.feet=[[lerp(-.22,-.06,k),lerp(.3,.035,k)],[lerp(-.3,.06,k),lerp(.22,.035,k)]]}
    else{const b=Math.sin(T*14)*.03;op.hands=[[-.14,.5+b,1],[.14,.5-b,-1]]} // dusts himself off
    return r}
  op.expr='happy';return r}

function frame(ctx,toScreen,sc,dt){const S=guy();if(!S)return;G.T+=dt;const T=G.T;
  let g=G.gag;if(g>=0){G.gag+=dt;if(G.gag>GAG)G.gag=-1}
  const gag=g>=0;const o=gag?plan(g):{man:SPOT,face:1};
  const [fx,fy]=toScreen(o.man[0],o.man[1]);const H=sc*sizeAt(o.man[1])*1.05/.93*S.ht;
  FAMILY.use(ctx);
  let b={opts:{face:1},rot:0,piv:0};
  if(!gag){G.nextLook-=dt;if(G.nextLook<=0){G.look=0;G.nextLook=5+Math.random()*3}
    if(G.look>=0){G.look+=dt;const k=G.look;if(k>2.2)G.look=-1;else{const pat=k<1.6?Math.abs(Math.sin(k*9))*.03:0;b.opts.hands=[null,[.08,.45+pat,-1]];b.opts.expr=k>.3&&k<1.9?'happy':null}}}
  else b=body(g,o,T);
  const rot=b.rot||0,fc=b.opts.face||1;
  // the fall tips him over a pivot above his feet (his buckled knees), then drops him so his belly rests on the snow
  ctx.save();if(rot){const py=fy-b.piv*H;ctx.translate(fx,py+b.piv*H*Math.min(1,Math.sin(rot)));ctx.rotate(rot*fc);ctx.translate(-fx,-py)}
  const out=FAMILY.drawPerson(S,fx,fy,H,T,b.opts);
  if(gag&&g>=CUE.land&&g<CUE.walk+1.5&&out&&out.head){const hh=H*.33,[hx,hy]=out.head;const a=g<CUE.walk?1:1-K(g,CUE.walk,CUE.walk+1.5);ctx.globalAlpha=a;ctx.fillStyle='#fbfdff';ctx.strokeStyle='rgba(120,140,170,.6)';ctx.lineWidth=Math.max(.6,H*.005);
    for(const[dx,dy,r]of[[-.12,-.33,.08],[.06,-.36,.09],[.02,.08,.05],[-.24,.14,.07],[.25,.12,.06],[-.02,.34,.09],[.15,.3,.06]]){ctx.beginPath();ctx.arc(hx+dx*hh,hy+dy*hh,r*hh,0,6.283);ctx.fill();ctx.stroke()}ctx.globalAlpha=1}
  ctx.restore();
  // snow burst where he lands
  if(gag&&g>=CUE.land&&!G.said.burst){G.said.burst=1;const hx=fx-fc*H*.6,hy=fy;for(let i=0;i<22;i++)G.puffs.push({x:hx+(Math.random()-.5)*H*.9,y:hy-Math.random()*H*.05,vx:(Math.random()-.5)*H*1.4,vy:-(.4+Math.random()*1.1)*H,t:0,r:H*(.02+Math.random()*.035)})}
  for(let i=G.puffs.length-1;i>=0;i--){const p=G.puffs[i];p.t+=dt;if(p.t>1){G.puffs.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=H*3*dt;
    ctx.fillStyle=`rgba(252,253,255,${1-p.t})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
  // the gingerbread man
  if(gag&&o.cookie){const[cx,cy]=toScreen(o.cookie[0],o.cookie[1]);const cH=sc*sizeAt(o.cookie[1])*1.05/.93*.24;
    ginger(ctx,cx,cy,cH,o.cface||1,!!o.crun,T,o.cdance!=null?o.cdance:null,!!o.ctaunt);G.cpos=[cx,cy-cH*1.15]}
  const say=(id,when,text,who)=>{if(gag&&!G.said[id]&&g>=when){G.said[id]=1;G.msgs.push({text,t:0,who})}};
  say('cant',CUE.out+.2,"Can't catch me!",'c');say('hey',CUE.hey,'Hey!','m');say('nyah',CUE.lunge-.35,'Nyah nyah!','c');say('whoa',CUE.whoa,'Whoa!','m');
  say('hee',CUE.giggle,'Hee hee!','c');say('close',CUE.up+.6,'So close!','m');
  for(let i=G.msgs.length-1;i>=0;i--){const m=G.msgs[i];m.t+=dt/1.4;if(m.t>1){G.msgs.splice(i,1);continue}
    const p=m.who==='c'&&G.cpos?G.cpos:[fx,(rot>.5?fy-H*.5:out.top)-H*.08];
    bubble(ctx,m.text,p[0],p[1]-m.t*H*.15,Math.max(10,H*(m.who==='c'?.13:.16)),Math.min(1,m.t*8,(1-m.t)*3))}
  G.box=rot>.5?[fx-H*1.1,fy-H*.45,fx+H*.4,fy+H*.1]:[fx-H*.28,out.top-H*.05,fx+H*.28,fy+H*.04]}
function tap(sx,sy){const b=G.box;if(!b)return false;const pad=Math.max(12,(b[2]-b[0])*.15);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;go();return true}
window.GINGERLIVE={frame,tap,go,CUE,_g:G,SPOT,plan};
})();
