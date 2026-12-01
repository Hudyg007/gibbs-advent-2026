/* The campfire: painted flames warped row by row so they lick and sway, embers, smoke; tap to stoke it.
   Built from anim/anim-fire.html. Draws into its own canvas (painting px); village.html composites it into the forest painting before the grade. */
(function(){
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R0={x:2140,y:600,w:340,h:320};
const ov=document.createElement('canvas');ov.width=R0.w;ov.height=R0.h;const o=ov.getContext('2d');
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}
['plate','flame'].forEach(n=>load(n,'fire/f_'+n+'.png'));
const TODC=()=>(typeof cur!=='undefined'&&cur)||{glow:1};
/* ---------- the campfire: the painted flames, warped row by row so they lick and sway ---------- */
const O={x:2220,y:720},FL={off:[38,40],base:135,cx:76};
const fire={flare:0,embers:[],smoke:[],pops:[],t:0};
function rnd(s){const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
function noise(t){return Math.sin(t)*.5+Math.sin(t*2.3+1.7)*.3+Math.sin(t*5.1+.4)*.2}
function stoke(){fire.flare=1;fire.t=0;
  for(let i=0;i<46;i++)fire.embers.push(ember(1.6));fire.pops.push({t:0,x:O.x+62+Math.random()*24,y:O.y+126})}
function ember(boost=1){return{x:O.x+FL.cx+(Math.random()-.5)*34,y:O.y+FL.base-12-Math.random()*20,vx:(Math.random()-.5)*14*boost,vy:-(28+Math.random()*40)*boost,t:0,life:1.4+Math.random()*1.8,ph:Math.random()*6.3,r:.7+Math.random()*1.1}}
function drawFlame(T,dt){
  const img=IMG.flame,w=img.width,h=img.height,ox=O.x-R0.x+FL.off[0],oy=O.y-R0.y+FL.off[1],base=FL.base-FL.off[1];
  fire.flare=Math.max(0,fire.flare-dt*.55);const F=fire.flare,Fe=F*F*(3-2*F);
  const stretch=1+.07*noise(T*3.1)+.05*Math.sin(T*9.7)+Fe*.55;   // flames grow and shrink
  const sway=2.2+Fe*3;                                            // tips lick side to side
  const sq=1-.03*noise(T*2.7+3)+Fe*.08;
  for(let dy=Math.ceil(base*stretch);dy>=0;dy--){                 // dest row, measured up from the base
    const sy=base-dy/stretch;if(sy<0)continue;const u=dy/(base*stretch);
    const off=sway*Math.pow(u,1.4)*(Math.sin(T*6.3-dy*.16)+.55*Math.sin(T*11.1-dy*.29+1.3))+Math.pow(u,2)*2*noise(T*1.7);
    const k=1+(sq-1)*u;const sx0=0,sw=w;const dw=w*k;
    o.drawImage(img,sx0,sy,sw,1.2,ox+(w-dw)/2+off,oy+base-dy,dw,1.2)}
  // a brighter heart that pulses
  const lt=.2+.8*cur.glow; // the glow reads as light only when it is dark; by day it would wash the flame out
  const hx=O.x-R0.x+FL.cx-4,hy=O.y-R0.y+FL.base-18,pr=14+4*noise(T*4)+Fe*10;
  const g=o.createRadialGradient(hx,hy,0,hx,hy,pr);g.addColorStop(0,`rgba(255,245,200,${(.55+.2*noise(T*5)+Fe*.3)*lt})`);g.addColorStop(1,'rgba(255,220,120,0)');
  o.globalCompositeOperation='lighter';o.fillStyle=g;o.fillRect(hx-pr,hy-pr,pr*2,pr*2);
  // warm light on the snow round the fire
  const gr=82+6*noise(T*3)+Fe*30,gx=O.x-R0.x+FL.cx,gy=O.y-R0.y+FL.base-6;const g2=o.createRadialGradient(gx,gy,0,gx,gy,gr);
  g2.addColorStop(0,`rgba(255,170,80,${(.13+.04*noise(T*6)+Fe*.12)*lt})`);g2.addColorStop(1,'rgba(255,150,60,0)');o.fillStyle=g2;o.fillRect(gx-gr,gy-gr,gr*2,gr*2);
  o.globalCompositeOperation='source-over'}
function drawEmbers(T,dt){
  if(Math.random()<dt*(3.2+fire.flare*30))fire.embers.push(ember());
  o.globalCompositeOperation='lighter';
  for(let i=fire.embers.length-1;i>=0;i--){const e=fire.embers[i];e.t+=dt;if(e.t>e.life){fire.embers.splice(i,1);continue}
    e.vy*=1-dt*.4;e.x+=(e.vx+Math.sin(e.t*5+e.ph)*10)*dt;e.y+=e.vy*dt;const a=Math.min(1,(1-e.t/e.life)*1.6)*(.7+.3*Math.sin(e.t*20+e.ph));
    const x=e.x-R0.x,y=e.y-R0.y;const g=o.createRadialGradient(x,y,0,x,y,e.r*3.2);g.addColorStop(0,`rgba(255,236,170,${a})`);g.addColorStop(.35,`rgba(255,160,60,${a*.8})`);g.addColorStop(1,'rgba(255,120,40,0)');
    o.fillStyle=g;o.fillRect(x-e.r*3.2,y-e.r*3.2,e.r*6.4,e.r*6.4)}
  for(let i=fire.pops.length-1;i>=0;i--){const p=fire.pops[i];p.t+=dt;if(p.t>.35){fire.pops.splice(i,1);continue}const k=p.t/.35,x=p.x-R0.x,y=p.y-R0.y;
    o.strokeStyle=`rgba(255,230,150,${1-k})`;o.lineWidth=1.4;for(let j=0;j<8;j++){const a=j/8*6.283;o.beginPath();o.moveTo(x+Math.cos(a)*4*k*3,y+Math.sin(a)*4*k*3);o.lineTo(x+Math.cos(a)*(6+14*k),y+Math.sin(a)*(6+14*k));o.stroke()}}
  o.globalCompositeOperation='source-over'}
function drawSmoke(T,dt){ // soft grey puffs rising from the flame tips and drifting with the breeze
  if(Math.random()<dt*2.2)fire.smoke.push({x:O.x+FL.cx+2+(Math.random()-.5)*8,y:O.y+FL.base-80*(1+fire.flare*.5),t:0,life:3.4,s:Math.random()*9});
  for(let i=fire.smoke.length-1;i>=0;i--){const p=fire.smoke[i];p.t+=dt;if(p.t>p.life){fire.smoke.splice(i,1);continue}const k=p.t/p.life;
    const x=p.x-R0.x+k*26+Math.sin(p.t*1.3+p.s)*4,y=p.y-R0.y-k*95,r=5+k*20,a=Math.sin(k*PI)*.22;
    const g=o.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(232,234,240,${a})`);g.addColorStop(1,'rgba(232,234,240,0)');o.fillStyle=g;o.fillRect(x-r,y-r,r*2,r*2)}}
const PI=Math.PI;

let T=0;
function update(dt){if(pending)return false;T+=dt;const cur=TODC();
  o.clearRect(0,0,R0.w,R0.h);
    o.drawImage(IMG.plate,O.x-R0.x+38,O.y-R0.y+40);
    drawSmoke(T,dt);drawFlame(T,dt);drawEmbers(T,dt);
  return true}
function tap(x,y){if(x>2240&&x<2360&&y>740&&y<880){stoke();return true}return false}
window.FIREPATCH={R0,canvas:ov,update,tap,stoke};
})();
