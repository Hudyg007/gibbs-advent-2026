/* Hudson and Bowen skating figure-eights on the town pond (approved by Hudson Dec 1; from cast/iso/anim-pond.html).
   Drawn live on top of the village videos (the old skaters are left out of the recording), so tapping them works.
   PONDLIVE.frame(ctx,toScreen,sc,dt); PONDLIVE.tap(sx,sy) returns true when it took the tap. */
(function(){
const POND={x:.366,y:.724,rx:.066,ry:.03,tilt:0};
const INK='#2a1d14';
let g=null,toS0=null,sc=1;const toS=(u,y)=>{const p=toS0(u,y);return[p[0],p[1]]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const walkerSize=y=>15+(y-.65)*80;
function fam(id,x,y,s,o){const P=FAMILY.byId[id];return FAMILY.drawPerson(P,x,y,s*1.05*P.ht/.93,T,o)}
function softDot(px,py,r,a){const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)}
function star(x,y,r){g.fillStyle='#ffd84a';g.strokeStyle=INK;g.lineWidth=.8;g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill();g.stroke()}
/* each skater runs the same figure-eight (Bowen on a smaller loop); state: glide | slip | spin */
const SK=[{id:'hudson',r:1,ph:0,sp:.38,state:'glide',st:0,face:1,px:0,py:0,s:0},
          {id:'bowen',r:.72,ph:1.5708,sp:.38,state:'glide',st:0,face:1,px:0,py:0,s:0}];
const SLIP={WOB:.7,OUT:.25,SIT:2.2,UP:.8},SPIN=1.8;
let T=0,puffs=[],msgs=[],marks=[],autoSpin=6;
function say(text,x,y){msgs.push({t:0,text,x,y})}
function slip(sk){if(sk.state==='glide'){sk.state='slip';sk.st=0;say('Whoa!',sk.px,sk.py-sk.s*1.25)}}
function spin(sk){if(sk.state==='glide'){sk.state='spin';sk.st=0;sk.spin=0}}

function step(dt){T+=dt;
  autoSpin-=dt;if(autoSpin<0){autoSpin=9+Math.random()*6;spin(SK[1])}
  // blade marks fade on the ice
  for(let i=marks.length-1;i>=0;i--){const m=marks[i];m.a-=dt*.25;if(m.a<=0){marks.splice(i,1);continue}g.strokeStyle=`rgba(255,255,255,${m.a*.5})`;g.lineWidth=Math.max(.6,sc*.5);g.beginPath();g.moveTo(m.x0,m.y0);g.lineTo(m.x1,m.y1);g.stroke()}
  const order=[];
  for(const sk of SK){sk.st+=dt;let speed=sk.sp,o;
    if(sk.state==='slip'){const d=sk.st,W=SLIP.WOB,O=SLIP.OUT,S=SLIP.SIT,U=SLIP.UP;speed=sk.sp*Math.max(0,1-d/(W+O));
      if(d<W){o={pose:'hit',k:.2+d/W*.4,expr:'o',lean:Math.sin(d*22)*.12}}                           // windmilling arms, wobbling
      else if(d<W+O){const k=ez((d-W)/O);o={pose:'fall',drop:k,lean:-.12-.3*k,expr:'shut'}}         // feet shoot out from under him
      else if(d<W+O+S){const k=d-W-O;o={pose:'sit',k:1,expr:'dizzy',lean:-.08+Math.sin(k*20)*.05*Math.max(0,1-k*3)};
        if(!sk.oof){sk.oof=1;for(let i=0;i<7;i++)puffs.push({x:sk.px,y:sk.py,t:0,a:Math.PI+i/6*Math.PI});say('Oof!',sk.px,sk.py-sk.s*.9)}}
      else if(d<W+O+S+U){const k=ez((d-W-O-S)/U);o={pose:'fall',drop:1-k,lean:-.2*(1-k),expr:null}}  // pushes himself back up
      else{sk.state='glide';sk.oof=0}}
    if(sk.state==='spin'){speed=sk.sp*.15;const k=sk.st/SPIN;sk.spin+=dt*16*Math.min(1,k*5,(1-k)*5+.1);o={pose:'spin',spin:sk.spin,expr:'happy'};if(sk.st>SPIN){sk.state='glide';say('Ta-da!',sk.px,sk.py-sk.s*1.25)}}
    sk.ph+=dt*speed;
    const a=sk.ph,x=POND.x+Math.sin(a)*POND.rx*sk.r,y=POND.y+(Math.sin(a)*Math.cos(a)*POND.ry+Math.sin(a)*POND.tilt)*sk.r;
    const [px,py]=toS(x,y);if(sk.state==='glide')sk.face=Math.cos(a)>0?1:-1;
    if(sk.state==='glide'&&sk.px&&Math.random()<dt*8)marks.push({x0:sk.px,y0:sk.py,x1:px,y1:py,a:1});
    sk.px=px;sk.py=py;sk.s=sc*walkerSize(y);if(!o)o={pose:'skate',arms:'swing'};o.face=sk.face;o.skates=true;o.noBall=true;sk.o=o;order.push(sk)}
  order.sort((a,b)=>a.py-b.py);                       // the one nearer the front draws last
  for(const sk of order){const r=fam(sk.id,sk.px,sk.py,sk.s,sk.o);sk.head=r&&r.head;
    if(sk.state==='slip'&&sk.st>SLIP.WOB+SLIP.OUT+.3&&sk.st<SLIP.WOB+SLIP.OUT+SLIP.SIT&&r){for(let i=0;i<3;i++){const a=T*3.2+i*2.094,rr=sk.s*.17;star(r.head[0]+Math.cos(a)*rr,r.head[1]-sk.s*.16+Math.sin(a)*rr*.35,sk.s*.055)}}}
  for(let i=puffs.length-1;i>=0;i--){const b=puffs[i];b.t+=dt*1.5;const px=b.x+Math.cos(b.a)*sc*12*b.t,py=b.y+Math.sin(b.a)*sc*5*b.t;softDot(px,py,sc*(3+b.t*5),Math.max(0,.85-b.t));if(b.t>.9)puffs.splice(i,1)}
  for(let i=msgs.length-1;i>=0;i--){const m=msgs[i];m.t+=dt;const a=Math.min(1,m.t*6,(1.3-m.t)*3);if(a<=0){msgs.splice(i,1);continue}const fs=Math.max(13,sc*7.5);g.font=`600 ${fs}px Fredoka, sans-serif`;g.textAlign='center';g.globalAlpha=a;g.lineWidth=fs*.22;g.strokeStyle='#2a1d14';g.fillStyle='#fff';const y=m.y-m.t*sc*6;g.strokeText(m.text,m.x,y);g.fillText(m.text,m.x,y);g.globalAlpha=1;g.textAlign='left'}
  }
let lastSx=null;
function frame(ctx,toScreen,scale,dt){if(!window.FAMILY)return;g=ctx;toS0=toScreen;
  /* blade marks are stored in screen px: drop them when the camera moves */
  const o=toS(POND.x,POND.y);const key=o[0].toFixed(1)+','+o[1].toFixed(1)+','+scale.toFixed(4);if(key!==lastSx){marks.length=0;lastSx=key}
  sc=scale;FAMILY.use(g);FAMILY.lite&&FAMILY.lite(false);g.save();step(Math.min(.05,dt));g.restore()}
function tap(sx,sy){if(!toS0)return false;let best=null,bd=1e9;for(const sk of SK){if(!sk.s)continue;const d=Math.hypot(sx-sk.px,sy-(sk.py-sk.s*.5));if(d<bd){bd=d;best=sk}}
  if(!best||bd>Math.max(30,best.s*.8))return false;slip(best);return true}
window.PONDLIVE={frame,tap,SK,slip,spin};
})();
