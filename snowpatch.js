/* The snowman comes alive: the painted snowman cut into parts (cut_snowman.py) for the night, day and dusk paintings.
   One canvas holds all three versions side by side; village.html composites each onto its own painting before the grade. */
(function(){
const C={x:660,y:1090,w:200,h:300},GAP=204;
const META={"night":{"hat":[67,113],"head":[76,143],"nose":[105,160],"mid":[68,177],"armR":[127,160],"armL":[37,172]},"day":{"hat":[67,113],"head":[76,143],"nose":[105,160],"mid":[68,177],"armR":[127,159],"armL":[37,171]},"dusk":{"hat":[67,113],"head":[76,143],"nose":[105,160],"mid":[68,177],"armR":[127,161],"armL":[37,174]}};
const VERS=['night','day','dusk'],PARTS=['plate','hat','head','nose','mid','armR','armL'];
const cv=document.createElement('canvas');cv.width=GAP*2+C.w;cv.height=C.h;const o=cv.getContext('2d');
const IMG={};let pending=0;
VERS.forEach(v=>PARTS.forEach(p=>{pending++;const im=new Image();im.onload=()=>{IMG[v+'_'+p]=im;if(--pending===0)sampleCols()};im.src='snow/'+v+'_'+p+'.png'}));
// pivots and features (crop px)
const PIV={mid:[101,238],neck:[102,192],hat:[100,157],hatTip:[118,154],armR:[131,194],armL:[77,201],nose:[108,169]};
const EYES=[[102,164],[115,159.5]];const COL={};
function sampleCols(){VERS.forEach(v=>{try{const im=IMG[v+'_head'],c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const off=META[v].head;
  const px=(X,Y)=>x.getImageData(X-off[0],Y-off[1],1,1).data;const s=px(108,158),e=px(102,164);COL[v]={snow:`rgb(${s[0]},${s[1]},${s[2]})`,snowA:`rgba(${s[0]},${s[1]},${s[2]},0)`,eye:`rgb(${Math.min(e[0],60)},${Math.min(e[1],55)},${Math.min(e[2],60)})`}}catch(err){COL[v]={snow:'#f4f6fa',snowA:'rgba(244,246,250,0)',eye:'#26222a'}}})}
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),K=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const E={l:t=>t,io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,b:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
function tr(Kf,t){if(t<=Kf[0][0])return Kf[0][1];for(let i=1;i<Kf.length;i++)if(t<=Kf[i][0]){const a=Kf[i-1],b=Kf[i];return a[1]+(b[1]-a[1])*E[b[2]||'io']((t-a[0])/(b[0]-a[0]))}return Kf[Kf.length-1][1]}

/* ===== the gag (seconds) =====
   0.0 a blink      0.35 eyes dart left, right: is anyone watching?      1.25 wink, tips his hat with a stick arm
   2.5 a little wiggle dance (body sways, head bobs, arms wave, hat hops)
   3.9 one wiggle too many: the carrot nose pops off      4.25 eyes follow it up      4.75 snatches it, jams it back on crooked
   5.25 boop, straightens it      5.6 snaps back to his painted pose, as if nothing happened      6.1 one last wink */
const LEN=6.6;
function pose(t){const P={mid:0,head:0,hx:0,hy:0,hat:0,hatLift:0,armR:0,armL:0,nose:{on:true,rot:0},look:[0,0],lid:[0,0],sq:1};
  if(t<0)return P;
  const bl=(a,d=.16)=>t>a&&t<a+d?Math.sin((t-a)/d*Math.PI):0;
  P.lid[0]=P.lid[1]=Math.max(bl(0),bl(5.95,.14));
  P.look=[tr([[.3,0],[.4,-1.4,'o'],[.75,-1.4],[.85,1.4,'o'],[1.15,1.4],[1.25,0,'o'],[4.2,0],[4.3,.6,'o'],[4.5,.4],[4.75,.2],[5.3,.2],[5.45,0]],t),
          tr([[4.2,0],[4.3,-1.6,'o'],[4.7,-1.2],[4.8,.3,'o'],[5.3,.3],[5.45,0]],t)];
  if(t>1.3&&t<2.2)P.lid[1]=Math.max(P.lid[1],K(t,1.3,1.4)*(1-K(t,2.1,2.2)));
  if(t>6.1&&t<6.45)P.lid[1]=Math.max(P.lid[1],Math.sin(K(t,6.1,6.45)*Math.PI));
  // hat tip with the right arm
  P.armR=tr([[1.2,0],[1.5,-1.05,'o'],[2.05,-1.05],[2.35,0,'io']],t);
  P.hatLift=tr([[1.4,0],[1.6,9,'o'],[1.95,9],[2.2,0,'i'],[2.3,0]],t);P.hat=tr([[1.4,0],[1.6,-.32,'o'],[1.95,-.32],[2.2,0,'i']],t);
  if(t>2.2&&t<2.45)P.sq=1-.06*Math.sin(K(t,2.2,2.45)*Math.PI);
  P.head+=tr([[1.2,0],[1.45,-.08],[2.1,-.08],[2.35,0]],t);
  // wiggle dance
  if(t>2.45&&t<5.6){const w=K(t,2.45,2.8)*(1-K(t,5.45,5.6));const ph=(t-2.45)*2*Math.PI*1.6;const big=t>3.7&&t<3.95?1.8:1;
    P.mid+=Math.sin(ph)*.065*w*big;P.head+=-Math.sin(ph-.5)*.11*w*big;P.hy+=-Math.abs(Math.sin(ph))*1.6*w;
    if(t<4.7){P.armR+=Math.sin(ph)*.55*w;P.armL+=Math.sin(ph+Math.PI)*.55*w}
    P.hatLift+=Math.max(0,Math.sin(ph*2))*3*w*(t<3.9?1:0);P.hat+=Math.sin(ph+1)*.08*w}
  // the nose
  if(t>=3.9&&t<5.25){const k=K(t,3.9,4.75);if(t<4.75){const ax=112,ay=168;P.nose={on:false,x:ax+18*k,y:ay-74*Math.sin(k*Math.PI*.92)+k*k*20,rot:k*11}}
    else{P.nose={on:true,rot:.65};}}
  if(t>=4.62&&t<5.0){const k=K(t,4.62,4.78);P.armR=lerp(P.armR,-1.25,E.o(k))*(1-K(t,4.85,5.0))}
  if(t>=5.25&&t<5.6){const k=K(t,5.25,5.6);P.nose={on:true,rot:.65*(1-E.b(k))};P.armL=tr([[5.15,0],[5.3,-.5,'o'],[5.45,-.5],[5.6,0]],t)}
  if(t>=5.0&&t<5.3)P.armL=-.5*E.o(K(t,5.0,5.15));
  P.sq*=t>5.25&&t<5.4?1-.04*Math.sin(K(t,5.25,5.4)*Math.PI):1;
  return P}

function drawVersion(v,ox,P){const M=META[v],I=n=>IMG[v+'_'+n];const at=(n)=>M[n];
  o.save();o.translate(ox,0);o.clearRect(0,0,C.w,C.h);
  o.drawImage(I('plate'),0,0);
  const rotAbout=(p,a)=>{o.translate(p[0],p[1]);o.rotate(a);o.translate(-p[0],-p[1])};
  // body frame: sways from where it sits on the bottom ball
  o.save();rotAbout(PIV.mid,P.mid);o.translate(PIV.mid[0],PIV.mid[1]);o.scale(1,P.sq);o.translate(-PIV.mid[0],-PIV.mid[1]);
  o.save();rotAbout(PIV.armL,P.armL);o.drawImage(I('armL'),...at('armL'));o.restore();
  o.save();rotAbout(PIV.armR,P.armR);o.drawImage(I('armR'),...at('armR'));o.restore();
  o.drawImage(I('mid'),...at('mid'));
  // head frame
  o.save();o.translate(P.hx,P.hy);rotAbout(PIV.neck,P.head);o.drawImage(I('head'),...at('head'));
  const cl=COL[v]||{snow:'#f4f6fa',snowA:'rgba(244,246,250,0)',eye:'#26222a'};
  // eyes: paint over the painted dots, then draw them where they look (and the lids)
  if(P.look[0]||P.look[1]||P.lid[0]||P.lid[1]){EYES.forEach(([ex,ey],i)=>{const gr=o.createRadialGradient(ex,ey,1.5,ex,ey,4.2);gr.addColorStop(0,cl.snow);gr.addColorStop(.6,cl.snow);gr.addColorStop(1,cl.snowA);o.fillStyle=gr;o.beginPath();o.arc(ex,ey,4.2,0,6.283);o.fill();
    const lid=P.lid[i];if(lid>.6){o.strokeStyle=cl.eye;o.lineWidth=1.1;o.beginPath();o.moveTo(ex-2.3,ey);o.quadraticCurveTo(ex,ey+1.6,ex+2.3,ey);o.stroke()}
    else{o.fillStyle=cl.eye;o.beginPath();o.ellipse(ex+P.look[0],ey+P.look[1],2.1,2.5*(1-lid),0,0,6.283);o.fill()}})}
  if(P.nose.on){o.save();rotAbout(PIV.nose,P.nose.rot);o.drawImage(I('nose'),...at('nose'));o.restore()}
  o.save();o.translate(0,-P.hatLift);rotAbout(PIV.hatTip,P.hat);o.drawImage(I('hat'),...at('hat'));o.restore();
  o.restore();o.restore();
  if(!P.nose.on){o.save();o.translate(P.nose.x,P.nose.y);o.rotate(P.nose.rot);o.translate(-PIV.nose[0]-6,-PIV.nose[1]+4);o.drawImage(I('nose'),...at('nose'));o.restore()}
  o.restore()}

const S={t:-1,dirty:true,seen:0,next:20,hatLift:0};
function start(){if(S.t>=0)return false;S.t=0;return true}
function update(dt,visible){if(pending)return false;if(visible)S.seen+=dt;
  if(S.t<0&&visible&&S.seen>S.next){start();S.next=S.seen+70}
  if(S.t>=0){S.t+=dt;if(S.t>LEN){S.t=-1;S.dirty=true}}
  if(S.t<0&&!S.dirty){S.hatLift=0;return false}
  const P=pose(S.t);S.hatLift=P.hatLift;VERS.forEach((v,i)=>drawVersion(v,i*GAP,P));S.dirty=false;return true}
function tap(x,y){if(x>700&&x<830&&y>1195&&y<1390){return start()?'start':'busy'}return false}
window.SNOWPATCH={R0:C,GAP,canvas:cv,update,tap,start,S,get hatLift(){return S.hatLift},seek(t){S.t=t;S.dirty=true}};
})();
