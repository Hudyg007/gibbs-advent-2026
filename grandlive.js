/* Meme and Papa, Hudson's grandparents, strolling arm in arm in front of the Toys shop (asked for by Hudson Dec 1).
   Drawn live on top of the village videos so tapping them works, same interface as the other live scenes:
   window.GRANDLIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, kiss() }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   They walk slowly back and forth along the lane (kept clear of the chimney of the house in front, which would hide them),
   stop at each end to look around, and when tapped they stop, turn to each other and Papa gives Meme a kiss: a heart pops up. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const INK='#2a1d14';
/* lane in front of the Toys shop, painting units of the village panel; x .6 to .69 stays left of the chimney at .705 */
const ROUTE=[[.607,.571],[.625,.566],[.648,.564],[.666,.565],[.684,.568]];
const walkerSize=y=>y>=.65?15+(y-.65)*80:Math.max(8,15+(y-.65)*20);
let RL=null;function routeLen(R){if(RL)return RL;const d=[0];for(let i=1;i<R.length;i++)d.push(d[i-1]+Math.hypot((R[i][0]-R[i-1][0])*2752,(R[i][1]-R[i-1][1])*1536));return RL={d,L:d[d.length-1]}}
function along(t){const R=ROUTE,{d,L}=routeLen(R);const s=clamp(t,0,1)*L;let i=1;while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);return[lerp(R[i-1][0],R[i][0],k),lerp(R[i-1][1],R[i][1],k)]}

const G={t:.35,dir:1,sp:7,pause:0,look:0,kiss:0,T:0,box:null,prints:[],hearts:[],kissed:false};
const KISS=3.4; // seconds the kiss gag lasts
function people(){if(!window.FAMILY||!FAMILY.byId.papa)return null;return[FAMILY.byId.papa,FAMILY.byId.meme]}
function kiss(){if(G.kiss>0)return;G.kiss=KISS;G.kissed=false}

function heart(ctx,x,y,r,col){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,r*.35);ctx.bezierCurveTo(-r*1.1,-r*.35,-r*.55,-r*1.15,0,-r*.5);ctx.bezierCurveTo(r*.55,-r*1.15,r*1.1,-r*.35,0,r*.35);ctx.closePath();
  ctx.fillStyle=col;ctx.fill();ctx.lineWidth=Math.max(.7,r*.16);ctx.strokeStyle=INK;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-r*.35,-r*.55,r*.16,r*.1,-.6,0,6.283);ctx.fill();ctx.restore()}

function frame(ctx,toScreen,sc,dt){const M=people();if(!M)return;G.T+=dt;const T=G.T,{L}=routeLen(ROUTE);
  let k=0; // kiss progress 0..1
  if(G.kiss>0){G.kiss=Math.max(0,G.kiss-dt);k=1-G.kiss/KISS}
  if(G.kiss<=0){
    if(G.pause>0)G.pause-=dt;
    else{G.t+=dt*G.sp/L*G.dir;if(G.t>1||G.t<0){G.t=clamp(G.t,0,1);G.dir*=-1;G.pause=2.5+Math.random()*2;G.look=0}}}
  const walking=G.kiss<=0&&G.pause<=0;
  const c=along(G.t),cf=G.dir;
  // turn towards each other during the kiss: 0 = facing the walking way, 1 = facing each other
  const turn=k>0?ez(clamp(k/.15,0,1))*ez(clamp((1-k)/.15,0,1)):0;
  // lean in for the kiss
  const lean=k>0?Math.sin(clamp((k-.12)/.6,0,1)*Math.PI):0;
  if(k>.42&&!G.kissed){G.kissed=true;for(let i=0;i<5;i++)G.hearts.push({t:-i*.12,dx:(Math.random()-.5)*.5,big:i===0})}
  FAMILY.use(ctx);
  for(let i=G.prints.length-1;i>=0;i--){const p=G.prints[i];p.a-=dt*.12;if(p.a<=0){G.prints.splice(i,1);continue}const [px,py]=toScreen(p.x,p.y);ctx.fillStyle=`rgba(120,140,175,${p.a*.35})`;ctx.beginPath();ctx.ellipse(px,py,sc*1.1,sc*.45,0,0,6.283);ctx.fill()}
  const [px,py]=toScreen(c[0],c[1]);const H0=sc*walkerSize(c[1])*1.5*1.05/.93; // a bit larger than the choir: they read as grown-ups next to the shop door
  const gap=H0*lerp(.27,.31,turn); // Papa on the left, Meme on the right
  const xs=[px-gap/2,px+gap/2];
  if(walking&&Math.random()<dt*3)G.prints.push({x:c[0],y:c[1]+.002,a:1});
  let Lb=1e9,Rb=-1e9,Tp=1e9,Bt=-1e9;const out=[];
  // draw the one further from us first (both are on the same line, so Meme, the smaller, goes on top of Papa's arm)
  (k>0?[1,0]:[0,1]).forEach(i=>{ // during the kiss Papa is drawn last so his face shows against Meme's cheek
const S=M[i],H=H0*S.ht,x=xs[i];
    const face=turn>.5?(i===0?1:-1):cf;
    // inner hand reaches across to the other one's elbow: arm in arm. Hands are in H units in the body's own frame (mirrored by face)
    const inner=(i===0?1:-1)*face; // +1: the inner side is the body's right
    const reach=i===0?[.15,.5]:[.13,.52];
    const hand=[reach[0]*inner,reach[1],inner>0?-1:1];
    const o={walk:walking,face,noBall:true};
    if(i===0)o.hands=inner>0?[null,hand]:[hand,null]; // Papa's arm hooks through Meme's (her own arms stay natural; her sleeve across him read as a dark flap)
    if(k>0){o.lean=(i===0?.2:.06)*lean;if(i===1&&k>.42)o.expr='happy';if(i===0&&lean>.6)o.expr='shut'}
    else if(G.pause>0&&!walking){o.expr=Math.sin(T*.7+i)>.6?'happy':null}
    const bob=walking?Math.abs(Math.sin(T*3.2+i*.5))*H*.012:0;
    out[i]=FAMILY.drawPerson(S,x,py-bob,H,T+i*.9,o);
    Lb=Math.min(Lb,x-H*.4);Rb=Math.max(Rb,x+H*.4);Tp=Math.min(Tp,py-H*1.1);Bt=Math.max(Bt,py+H*.1)});
  G.box=[Lb,Tp,Rb,Bt];G.mid=[px,py-H0*.95];
  // hearts float up from between them
  for(let i=G.hearts.length-1;i>=0;i--){const h=G.hearts[i];h.t+=dt/2.2;if(h.t>1){G.hearts.splice(i,1);continue}if(h.t<0)continue;
    const r=Math.max(4,H0*(h.big?.13:.07))*(h.big?Math.min(1,h.t*6)*(1+Math.sin(Math.min(1,h.t*6)*Math.PI)*.25):1);
    const x=G.mid[0]+h.dx*H0*.6+Math.sin(h.t*8+i)*H0*.05,y=G.mid[1]-h.t*H0*.8;
    ctx.save();ctx.globalAlpha=Math.min(1,h.t*10,(1-h.t)*2.5);heart(ctx,x,y,r,h.big?'#e8394a':'#f27a8a');ctx.restore()}
}
function tap(sx,sy){const b=G.box;if(!b)return false;const pad=Math.max(14,(b[2]-b[0])*.25);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;kiss();return true}
window.GRANDLIVE={frame,tap,kiss,_g:G,ROUTE};
})();
