/* The guy in black having a hot cocoa outside the bakery (asked for by Hudson Dec 6), drawn live on top of the village videos so tapping works.
   Same interface as the other live scenes:
   window.COCOALIVE = { frame(ctx, toScreen, sc, dt), tap(sx, sy) -> bool, cheers(), CUE, SPOT }
     toScreen(u, y) -> [px, py] for village painting coords (0..1 of 2752x1536); sc = the village figure scale.
   He stands in the snow in front of the bakery window, between the sandwich board and the lamp post, with a red mug of cocoa
   that steams; every few seconds he takes a little sip. Tap him: he raises the mug ("Cheers!"), takes a big gulp, lowers it
   with a whipped cream mustache ("Mmm!"), then wipes it off with the back of his hand. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ez=k=>k*k*(3-2*k);
const K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const INK='#2a1d14';
const ID='guy';                                // family.js id
const SPOT=[.416,.578];                        // his feet, village painting units (in front of the bakery window)
const sizeAt=y=>20+(y-.57)*37.7;               // same person scale as Meme, Papa and Joy
const GAG=5.2;                                 // seconds the tap gag lasts
const CUE={raise:.25,gulp:1.05,cream:2.15,mmm:2.35,wipe:3.9}; // index.html plays sounds on these
const C={T:0,gag:-1,sip:-1,nextSip:3,box:null,said:{},msgs:[],drops:[],steam:[],head:null};
const BL=[[-.11,.01,.85],[-.05,-.01,1],[.01,-.015,1.05],[.07,-.01,1],[.13,.01,.85]]; // the cream mustache puffs, left to right
function guy(){return window.FAMILY&&FAMILY.byId[ID]}
function cheers(){if(C.gag>=0)return;C.gag=0;C.said={};C.sip=-1}

/* hand targets in H units from his feet (body frame, x to his left = negative). REST = mug held at the chest. */
const REST=[.15,.44];
function mouth(){const h=C.head;return h?[h[0],h[1]]:[.06,.79]}

/* the mug: red enamel with a white rim, cocoa inside, a dollop of whipped cream on top. (x,y) = where his fingers grip it,
   tilt = radians (positive tips the rim toward his face), s = height in px */
function mug(ctx,x,y,tilt,s,cream){ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.lineJoin=ctx.lineCap='round';const w=s*.78,lw=Math.max(.8,s*.07);
  ctx.strokeStyle=INK;ctx.lineWidth=lw;
  // handle (on the side away from his face, under his fingers)
  ctx.beginPath();ctx.arc(-w*.62,-s*.05,s*.24,Math.PI*.5,Math.PI*1.5);ctx.lineWidth=lw*2.6;ctx.strokeStyle=INK;ctx.stroke();ctx.lineWidth=lw*1.3;ctx.strokeStyle='#c8322f';ctx.stroke();
  // body
  ctx.lineWidth=lw;ctx.strokeStyle=INK;ctx.fillStyle='#c8322f';ctx.beginPath();ctx.moveTo(-w*.5,-s*.5);ctx.lineTo(w*.5,-s*.5);ctx.lineTo(w*.46,s*.42);ctx.quadraticCurveTo(0,s*.52,-w*.46,s*.42);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(-w*.34,-s*.38,w*.12,s*.66); // shine
  ctx.fillStyle='#f6f0e6';ctx.beginPath();ctx.ellipse(-w*.05,-s*.02,w*.16,s*.14,0,0,6.283);ctx.fill(); // a little white star on the side
  ctx.fillStyle='#c8322f';ctx.beginPath();ctx.ellipse(-w*.05,-s*.02,w*.07,s*.06,0,0,6.283);ctx.fill();
  // rim + cocoa
  ctx.fillStyle='#fbf8f2';ctx.beginPath();ctx.ellipse(0,-s*.5,w*.5,s*.11,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#6a3b22';ctx.beginPath();ctx.ellipse(0,-s*.5,w*.4,s*.07,0,0,6.283);ctx.fill();
  if(cream>0){ctx.fillStyle='#fffdf8';ctx.strokeStyle='rgba(42,29,20,.75)';ctx.lineWidth=lw*.8;const r=w*.22*cream;
    for(const[a,b,k]of[[-.18,-.56,1],[.16,-.57,1],[0,-.66,1.1]]){ctx.beginPath();ctx.arc(w*a,s*b-r*.3,r*k,0,6.283);ctx.fill();ctx.stroke()}}
  ctx.restore()}

function bubble(ctx,text,x,y,fs,a){ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${fs}px Fredoka, ui-rounded, system-ui, sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=fs*.28;ctx.strokeStyle=INK;ctx.strokeText(text,x,y);ctx.fillStyle='#fff';ctx.fillText(text,x,y);ctx.restore()}

function frame(ctx,toScreen,sc,dt){const S=guy();if(!S)return;C.T+=dt;const T=C.T;
  const [fx,fy]=toScreen(SPOT[0],SPOT[1]);const H=sc*sizeAt(SPOT[1])*1.05/.93*S.ht;
  let g=C.gag;if(g>=0){C.gag+=dt;if(C.gag>GAG)C.gag=-1}
  const gag=g>=0;
  // idle sip every few seconds
  if(!gag){C.nextSip-=dt;if(C.nextSip<=0&&C.sip<0){C.sip=0;C.nextSip=5+Math.random()*3}}
  if(C.sip>=0){C.sip+=dt;if(C.sip>1.8)C.sip=-1}
  const M=mouth(),UP=[.2,1.08];
  let hand=REST,tilt=0,expr=null,toMouth=0,wipe=0,cream=1;
  if(gag){
    if(g<CUE.raise+.35){const k=ez(K(g,0,.45));hand=[lerp(REST[0],UP[0],k),lerp(REST[1],UP[1],k)];tilt=-.12*k;expr='happy'}           // up: cheers!
    else if(g<CUE.gulp){const k=ez(K(g,.75,CUE.gulp));hand=[lerp(UP[0],M[0]+.05,k),lerp(UP[1],M[1]-.02,k)];tilt=lerp(-.12,-.9,k);expr='happy';toMouth=k} // down to his mouth
    else if(g<CUE.cream){const k=g-CUE.gulp;hand=[M[0]+.05,M[1]-.02+Math.sin(k*9)*.004];tilt=-.9-Math.min(.5,k*.6);toMouth=1;cream=0} // big gulp, the cream goes too
    else if(g<CUE.cream+.35){const k=ez(K(g,CUE.cream,CUE.cream+.35));hand=[lerp(M[0]+.05,REST[0],k),lerp(M[1]-.02,REST[1],k)];tilt=lerp(-1.4,0,k);cream=0}
    else{hand=REST;cream=0;expr='happy'}
  }else if(C.sip>=0){const s=C.sip,k=s<.5?ez(s/.5):s<1.2?1:1-ez((s-1.2)/.6);hand=[lerp(REST[0],M[0]+.05,k),lerp(REST[1],M[1]-.02,k)];tilt=-.85*k;toMouth=k}
  // whipped cream mustache from the gulp until he wipes it off with his left hand
  const stache=gag&&g>=CUE.cream&&g<CUE.wipe+.5;
  let handL=null;
  if(gag&&g>=CUE.wipe-.35&&g<CUE.wipe+.9){const k=K(g,CUE.wipe-.35,CUE.wipe+.9);const up=Math.sin(k*Math.PI);const sw=K(g,CUE.wipe-.1,CUE.wipe+.45);
    handL=[lerp(-.15,M[0]+lerp(-.1,.1,sw),up),lerp(.42,M[1]-.04,up),1];wipe=up}
  FAMILY.use(ctx);
  const out=FAMILY.drawPerson(S,fx,fy,H,T,{face:1,expr,hands:[handL,[hand[0],hand[1],-1]],frontL:!!handL&&wipe>.5});
  if(stache&&out&&out.head){const hh=H*.33,[hx,hy]=out.head,my2=hy+hh*.2,r=hh*.075,a=1,gone=K(g,CUE.wipe-.1,CUE.wipe+.45)*5.5;
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fffdf8';ctx.strokeStyle='rgba(42,29,20,.8)';ctx.lineWidth=Math.max(.7,H*.006);
    BL.forEach(([dx,dy,k],i)=>{if(i<gone)return;ctx.beginPath();ctx.arc(hx+dx*hh,my2+dy*hh,r*k,0,6.283);ctx.fill();ctx.stroke()});
    ctx.fillStyle='#fffdf8';BL.forEach(([dx,dy,k],i)=>{if(i<gone)return;ctx.beginPath();ctx.arc(hx+dx*hh,my2+dy*hh,r*k*.78,0,6.283);ctx.fill()});
    ctx.restore()}
  // where his mouth is, for the next frame (H units from his feet)
  if(out&&out.head){const hh=H*.27;C.head=[(out.head[0]-fx)/H+.01,(fy-(out.head[1]+hh*.27))/H]}
  // the mug in his right hand (drawn over his face when it is at his lips)
  const mh=H*.105,mx=out.hand[0]+mh*.28,my=out.hand[1]-mh*.06;
  mug(ctx,mx,my,tilt,mh,gag?cream:1);
  // steam curls off the cocoa when it's not at his lips
  if(toMouth<.3){if(Math.random()<dt*5)C.steam.push({x:mx+(Math.random()-.5)*mh*.4,y:my-mh*.6,t:0,ph:Math.random()*6})}
  ctx.lineCap='round';
  for(let i=C.steam.length-1;i>=0;i--){const p=C.steam[i];p.t+=dt;if(p.t>1.6){C.steam.splice(i,1);continue}const a=Math.min(1,p.t*3,(1.6-p.t))*.45*(1-toMouth);
    ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=Math.max(.8,H*.012);ctx.beginPath();const yy=p.y-p.t*H*.16;ctx.moveTo(p.x+Math.sin(p.ph+p.t*4)*H*.02,yy);ctx.quadraticCurveTo(p.x+Math.sin(p.ph+p.t*4+1.4)*H*.03,yy-H*.03,p.x+Math.sin(p.ph+p.t*4+2.6)*H*.02,yy-H*.055);ctx.stroke()}
  // cocoa drops slosh out of the mug on "Cheers!"
  if(gag&&g>=CUE.raise+.2&&!C.said.slosh){C.said.slosh=1;for(let i=0;i<5;i++)C.drops.push({x:mx,y:my-mh*.55,vx:(Math.random()-.3)*H*.5,vy:-(.3+Math.random()*.4)*H,t:0,gy:fy+(Math.random()*.06-.01)*H})}
  for(let i=C.drops.length-1;i>=0;i--){const d=C.drops[i];d.t+=dt;if(!d.down){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=H*3.2*dt;if(d.y>=d.gy){d.y=d.gy;d.down=1}}if(d.t>3){C.drops.splice(i,1);continue}
    ctx.fillStyle='#6a3b22';ctx.beginPath();if(d.down)ctx.ellipse(d.x,d.y,H*.014,H*.005,0,0,6.283);else ctx.arc(d.x,d.y,Math.max(.8,H*.008),0,6.283);ctx.fill()}
  // speech
  if(gag&&g>=CUE.raise&&!C.said.cheers){C.said.cheers=1;C.msgs.push({text:'Cheers!',t:0})}
  if(gag&&g>=CUE.mmm&&!C.said.mmm){C.said.mmm=1;C.msgs.push({text:'Mmm!',t:0})}
  const top=out.top;
  for(let i=C.msgs.length-1;i>=0;i--){const m=C.msgs[i];m.t+=dt/1.3;if(m.t>1){C.msgs.splice(i,1);continue}
    bubble(ctx,m.text,fx,top-H*.08-m.t*H*.15,Math.max(11,H*.17),Math.min(1,m.t*8,(1-m.t)*3))}
  C.box=[fx-H*.28,top-H*.05,fx+H*.32,fy+H*.04]}
function tap(sx,sy){const b=C.box;if(!b)return false;const pad=Math.max(12,(b[2]-b[0])*.15);if(sx<b[0]-pad||sx>b[2]+pad||sy<b[1]-pad||sy>b[3]+pad)return false;cheers();return true}
window.COCOALIVE={frame,tap,cheers,CUE,_c:C,SPOT};
})();
