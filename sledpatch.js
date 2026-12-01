/* The sled and skates by the lake: a gust shoves the sled into the snowbank; the skates wake up and skate.
   Built from anim/anim-sled.html. Draws into its own canvas (painting px); village.html composites it into the forest painting before the grade. */
(function(){
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R0={x:1380,y:1060,w:640,h:240};
const ov=document.createElement('canvas');ov.width=R0.w;ov.height=R0.h;const o=ov.getContext('2d');
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}
[['plate','s_plate'],['sled','s_sled'],['ka','k_a'],['kb','k_b']].forEach(([n,f])=>load(n,'sled/'+f+'.png'));
const TODC=()=>(typeof cur!=='undefined'&&cur)||{glow:1};
/* ---------- shared helpers ---------- */
const PI=Math.PI;
const E={l:t=>t,io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,o:t=>1-(1-t)*(1-t),i:t=>t*t,b:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const [t0,v0]=K[i-1],[t1,v1,e]=K[i];return lerp(v0,v1,(E[e||'io'])((t-t0)/(t1-t0)))}return K[K.length-1][1]}
const parts=[];function puff(x,y,n,spread,up,col){for(let i=0;i<n;i++){const a=Math.random()*PI*2;parts.push({x,y,vx:Math.cos(a)*spread*(.4+Math.random()),vy:-up*(.4+Math.random())+Math.sin(a)*spread*.3,t:0,life:.6+Math.random()*.5,r:.8+Math.random()*1.6,col})}}
function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.life){parts.splice(i,1);continue}
  p.vy+=150*dt;p.vx*=1-dt*2;p.x+=p.vx*dt;p.y+=p.vy*dt;o.globalAlpha=Math.min(1,(1-p.t/p.life)*2);o.fillStyle=p.col;o.beginPath();o.arc(p.x-R0.x,p.y-R0.y,p.r,0,6.283);o.fill()}o.globalAlpha=1}
function hideHint(){}

/* ---------- the sled: a gust shoves it, it noses into the snowbank, then slides sheepishly home ---------- */
const SL={pos:[1530,1122],dir:[-.963,.267],piv:[40,140],ropeA:[1518,1249.5],ropeB:[1518,1273],attA:[5,117],attB:[26,138]};
const sled={t:-1,gust:[]};
const SK_D=[[0,0],[.35,-4,'o'],[.55,-1],[.62,-3],[1.55,50,'i'],[3.25,50],[4.75,-2],[5.0,0,'o']];  // distance along the runners
const SK_R=[[1.5,0],[1.56,-15,'o'],[1.8,-15],[2.12,0,'i'],[2.26,-4,'o'],[2.4,0,'i'],[2.48,-1],[2.56,0]];   // nose-dive tilt (back end lifts)
const SK_SQ=[[0,0],[.35,.04],[.6,-.03],[.75,0],[2.1,0],[2.14,.06,'o'],[2.3,0],[4.9,0],[5.0,.03],[5.15,0]];
function pushSled(){if(sled.t>=0&&sled.t<5.2)return;sled.t=0;sled.hit=sled.land=false;hideHint();
  for(let i=0;i<34;i++)sled.gust.push({x:1830+Math.random()*120,y:1110+Math.random()*150,v:260+Math.random()*160,t:-Math.random()*.4,life:1.1,w:Math.random()*6.3})}
function sledState(){const t=sled.t<0?99:sled.t;return{d:tr(SK_D,t),r:tr(SK_R,t)*PI/180,sq:tr(SK_SQ,t)}}
function drawRope(x0,y0,x1,y1,len){const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy),sag=Math.sqrt(Math.max(0,len*len-dist*dist))*.5;
  o.beginPath();o.moveTo(x0-R0.x,y0-R0.y);o.quadraticCurveTo((x0+x1)/2-R0.x+sag*.25,(y0+y1)/2-R0.y+sag,x1-R0.x,y1-R0.y);o.stroke()}
function drawSled(dt){
  if(sled.t>=0)sled.t+=dt;const st=sledState(),img=IMG.sled;
  if(sled.t>=1.52&&!sled.hit){sled.hit=true;const f=[SL.pos[0]+st.d*SL.dir[0]+30,SL.pos[1]+st.d*SL.dir[1]+142];puff(f[0],f[1],26,70,90,'rgba(250,252,255,.95)')}
  if(sled.t>=2.12&&!sled.land){sled.land=true;const f=[SL.pos[0]+st.d*SL.dir[0]+170,SL.pos[1]+st.d*SL.dir[1]+120];puff(f[0],f[1],10,40,40,'rgba(235,242,255,.9)')}
  const ox=SL.pos[0]+st.d*SL.dir[0]-R0.x,oy=SL.pos[1]+st.d*SL.dir[1]-R0.y;
  // soft contact shadow on the ice once it has left its painted spot
  const away=Math.min(1,Math.abs(st.d)/12);if(away>0){o.fillStyle=`rgba(40,62,110,${.10*away})`;o.beginPath();o.ellipse(ox+130,oy+128,118,16,-.27,0,6.283);o.fill()}
  // rope: two strands from the painted rope ends to the runner tips
  const M=new DOMMatrix().translate(ox+SL.piv[0],oy+SL.piv[1]).rotate(st.r*180/PI).scale(1+st.sq*.6,1-st.sq).translate(-SL.piv[0],-SL.piv[1]);
  const at=p=>{const q=M.transformPoint({x:p[0],y:p[1]});return[q.x+R0.x,q.y+R0.y]};
  o.strokeStyle='rgb(34,38,58)';o.lineWidth=2.3;o.lineCap='round';
  const a=at(SL.attA),b=at(SL.attB);drawRope(SL.ropeA[0],SL.ropeA[1],a[0],a[1],21);drawRope(SL.ropeB[0],SL.ropeB[1],b[0],b[1],41);
  o.save();o.setTransform(M);o.drawImage(img,0,0);o.restore()}
function drawGust(dt){for(let i=sled.gust.length-1;i>=0;i--){const g=sled.gust[i];g.t+=dt;if(g.t>g.life){sled.gust.splice(i,1);continue}if(g.t<0)continue;
  const k=g.t/g.life,x=g.x-g.v*g.t-R0.x,y=g.y+Math.sin(g.t*7+g.w)*6+k*14-R0.y,al=Math.sin(k*PI)*.9;
  o.strokeStyle=`rgba(255,255,255,${al*.45})`;o.lineWidth=1;o.beginPath();o.moveTo(x,y);o.lineTo(x+16,y-Math.cos(g.t*7+g.w)*2);o.stroke();
  o.fillStyle=`rgba(255,255,255,${al})`;o.beginPath();o.arc(x,y,1.3,0,6.283);o.fill()}}

/* ---------- the skates: wake up, stride out across the ice, click heels, skate backwards home, hockey stop ---------- */
const KA={img:'ka',pos:[1769,1200],piv:[38,68]},KB={img:'kb',pos:[1813,1186],piv:[33,60]};
const ska={t:-1,trails:[],sprayed:{}};
const KX=[[0,0],[.95,0],[1.5,26,'i'],[2.1,62],[2.7,98],[3.05,112,'o'],[3.55,112],[4.0,96,'i'],[4.9,10],[5.15,-4,'o'],[5.35,0]];
const KY=[[0,0],[.95,0],[3.05,5],[3.55,5],[5.35,0]];
const HOP=[[0,0],[.62,0],[.72,-12,'o'],[.86,0,'i'],[3.05,0],[3.2,-20,'o'],[3.42,0,'i']];
const SQ=[[0,0],[.6,.06],[.66,-.08],[.86,0],[.9,.1],[1.0,0],[3.02,.08],[3.08,-.1],[3.42,0],[3.46,.12],[3.6,0],[5.15,0],[5.2,.08],[5.4,0]];
function skPhase(t,i){ // per skate: shuffle on waking, alternate push strides, heel click, backwards swizzle, hockey stop
  let r=0,dx=0,dy=0;const s=i?-1:1;
  if(t>.05&&t<.6){const k=(t-.05)/.55;r=s*7*Math.sin(k*PI*4)*Math.sin(k*PI);dy=-2*Math.abs(Math.sin(k*PI*4))*(i?1:0)}
  if(t>.95&&t<2.95){const k=(t-.95)/.62+(i?.5:0);const push=Math.max(0,Math.sin(k*PI));const ph=Math.floor(k)%2===0;
    r=(ph?1:-1)*0+s*0+push*6*(i?-1:1);dx=-push*5;dy=-push*1.5}
  if(t>3.05&&t<3.42){const k=(t-3.05)/.37;r=s*-12*Math.sin(k*PI);dx=s*-3*Math.sin(k*PI)}
  if(t>3.75&&t<5.0){const k=(t-3.75)/1.25;dx=s*5*Math.sin(k*PI*3);r=s*-4*Math.sin(k*PI*3)}
  if(t>5.05&&t<5.45){const k=(t-5.05)/.4;r=-10*Math.sin(k*PI)}
  return{r,dx,dy}}
function kick(){if(ska.t>=0&&ska.t<5.5)return;ska.t=0;ska.sprayed={};hideHint()}
function drawSkates(dt){
  if(ska.t>=0)ska.t+=dt;const t=ska.t<0?99:ska.t;
  const X=tr(KX,t),Y=tr(KY,t),H=tr(HOP,t),sq=tr(SQ,t);
  if(t>3.44&&!ska.sprayed.l){ska.sprayed.l=1;puff(KA.pos[0]+54+X,KA.pos[1]+70+Y,14,50,60,'rgba(240,248,255,.95)')}
  if(t>3.2&&!ska.sprayed.c){ska.sprayed.c=1;ska.click=0}
  if(t>5.12&&!ska.sprayed.s){ska.sprayed.s=1;for(let i=0;i<30;i++)parts.push({x:KA.pos[0]+40+X,y:KA.pos[1]+70+Y,vx:-60-Math.random()*120,vy:-40-Math.random()*70,t:0,life:.5+Math.random()*.4,r:.7+Math.random()*1.3,col:'rgba(245,250,255,.95)'})}
  // blade scratches on the ice
  if(t>.95&&t<5.3){[KB,KA].forEach((k,i)=>{const p=skPhase(t,i);if(H<-2)return;ska.trails.push({x:k.pos[0]+k.piv[0]-14+X+p.dx,y:k.pos[1]+k.piv[1]-1+Y+p.dy,t:0,i})})}
  o.lineCap='round';
  for(const i of[0,1]){let prev=null;o.lineWidth=.9;for(const p of ska.trails){if(p.i!==i)continue;if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y)<14){o.strokeStyle=`rgba(255,255,255,${.6*(1-p.t/6)})`;o.beginPath();o.moveTo(prev.x-R0.x,prev.y-R0.y);o.lineTo(p.x-R0.x,p.y-R0.y);o.stroke()}prev=p}}
  for(let i=ska.trails.length-1;i>=0;i--){ska.trails[i].t+=dt;if(ska.trails[i].t>6)ska.trails.splice(i,1)}
  [KB,KA].forEach((k,i)=>{const p=skPhase(t,i),img=IMG[k.img];
    const px=k.pos[0]+k.piv[0]+X+p.dx-R0.x,py=k.pos[1]+k.piv[1]+Y+H+p.dy-R0.y;
    if(H<-1){o.fillStyle=`rgba(40,62,110,${.12})`;o.beginPath();o.ellipse(px-14,k.pos[1]+k.piv[1]+Y-R0.y,26+H*.4,4,0,0,6.283);o.fill()}
    o.save();o.translate(px,py);o.rotate(p.r*PI/180);o.scale(1+sq*.5,1-sq);o.drawImage(img,-k.piv[0],-k.piv[1]);o.restore()});
  // the heel click: a little star
  if(t>3.2&&t<3.5){const k=(t-3.2)/.3,x=KA.pos[0]+30+X-R0.x,y=KA.pos[1]+20+Y+tr(HOP,3.25)-R0.y;o.strokeStyle=`rgba(255,240,170,${1-k})`;o.lineWidth=1.3;
    for(let j=0;j<6;j++){const a=j/6*6.283;o.beginPath();o.moveTo(x+Math.cos(a)*(3+8*k),y+Math.sin(a)*(3+8*k));o.lineTo(x+Math.cos(a)*(7+12*k),y+Math.sin(a)*(7+12*k));o.stroke()}}}


let T=0;
let idleDrawn=false;
function update(dt){if(pending)return false;T+=dt;const cur=TODC();
  const busy=(sled.t>=0&&sled.t<7)||(ska.t>=0&&ska.t<8)||parts.length||sled.gust.length||ska.trails.length; // idle: draw once, then leave the texture alone
  if(!busy){if(idleDrawn)return false;idleDrawn=true}else idleDrawn=false;
  o.clearRect(0,0,R0.w,R0.h);
    o.drawImage(IMG.plate,1512-R0.x,1116-R0.y);
    drawSled(dt);drawSkates(dt);drawParts(dt);drawGust(dt);
  return true}
function tap(x,y){if(x>1762&&x<1890&&y>1178&&y<1285){kick();return true}if(x>1515&&x<1795&&y>1112&&y<1280){pushSled();return true}return false}
window.SLEDPATCH={R0,canvas:ov,update,tap,pushSled,kick};
})();
