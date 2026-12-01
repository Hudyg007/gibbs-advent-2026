/* Door 22: Cookie Judge (Hudson's idea), built by the forest thread.
   Each baker picks a dough, cuts a shape, bakes it golden, floods it with icing and decorates it
   (piping, sprinkles, candy, faces, sparkle), then feeds it to Judge Juniper the reindeer, who
   loves one, chews one unimpressed and spits one out, in rotation. Own vector world, original art. */
(function(){
const {rnd,pick,shuffle,sfx,star5,text}=GKIT;const R=Math.random;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,TAU=PI*2;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,easeOut=t=>1-(1-t)*(1-t),back=t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const T2=(f,t,d,v,ty)=>{try{tone(f,t,d,v,ty)}catch(e){}};
const noise=(dur,v,type,freq)=>{try{const a=typeof audio==='function'&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const k=1-i/n;d[i]=(R()*2-1)*k*k}const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=v;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}};
function rr(ctx,x,y,w,h,r){w=Math.max(0,w);h=Math.max(0,h);r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const FONT='Fredoka, "Trebuchet MS", sans-serif';
const hex2=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{const A=hex2(a),B=hex2(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],clamp(t,0,1)))).join(',')})`};
const shade=(h,f)=>f<0?mix(h,'#000000',-f):mix(h,'#ffffff',f);
function bubble(ctx,x,y,t,fs,a=1,side=1,maxW=9999){if(a<=0||!t)return;ctx.save();ctx.globalAlpha=a;ctx.font=`600 ${fs}px ${FONT}`;
  const words=t.split(' '),lines=[];let cur='';words.forEach(w=>{const tryL=cur?cur+' '+w:w;if(ctx.measureText(tryL).width>maxW&&cur){lines.push(cur);cur=w}else cur=tryL});lines.push(cur);
  const tw=Math.max(...lines.map(l=>ctx.measureText(l).width)),pw=tw+fs*1.3,ph=fs*(1.25*lines.length+.75);
  const bx=side>0?x-fs*.9:x-pw+fs*.9,by=y-ph-fs*.7;ctx.fillStyle='rgba(255,252,242,.98)';ctx.strokeStyle='#5a3a22';ctx.lineWidth=Math.max(2,fs*.1);rr(ctx,bx,by,pw,ph,Math.min(ph/2,fs*1.1));ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-fs*.35*side,by+ph-1);ctx.lineTo(x,y);ctx.lineTo(x+fs*.45*side,by+ph-1);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillRect(Math.min(x-fs*.3*side,x+fs*.4*side)+1,by+ph-ctx.lineWidth*1.3,fs*.7,ctx.lineWidth*1.8);
  ctx.fillStyle='#4a2a14';ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((l,i)=>ctx.fillText(l,bx+pw/2,by+fs*(.95+i*1.25)));ctx.restore()}
function fitter(C){const o={W:1000,H:640,u:1,ox:0,oy:0,tall:false};o.fit=()=>{const w=C.w,h=C.h;o.tall=h>w*1.08;o.W=o.tall?640:1000;o.H=o.tall?Math.round(clamp(640*h/Math.max(1,w),960,1240)):640;o.u=Math.min(w/o.W,h/o.H);o.ox=(w-o.W*o.u)/2;o.oy=(h-o.H*o.u)/2};
  o.toW=(sx,sy)=>[(sx-o.ox)/o.u,(sy-o.oy)/o.u];return o}
function roundPoly(P,pts,r){const n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const s=m(pts[n-1],pts[0]);P.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],mm=m(a,b);P.arcTo(a[0],a[1],mm[0],mm[1],r)}P.closePath()}

/* ---------------- data ---------------- */
const NAMES=['Kevin','Cali','Jasper','Hudson','Sterling','Mattia','Bowen'];
const FLAV=[{name:'Sugar cookie',short:'sugar cookie',c:['#f7e4ba','#e6b36a','#8c5624']},{name:'Gingerbread',short:'gingerbread',c:['#d49b5e','#a6642c','#552f12']},
  {name:'Chocolate',short:'chocolate',c:['#8e5d42','#5e3622','#26140a']},{name:'Strawberry',short:'strawberry',c:['#f9cdca','#eba596','#97523f']}];
const doughCol=(f,b)=>b<.6?mix(f.c[0],f.c[1],b/.6):mix(f.c[1],f.c[2],(b-.6)/.6);
const COLS=[{id:'white',name:'snow white',c:'#fbf7ee'},{id:'red',name:'cherry red',c:'#d8313f'},{id:'green',name:'holly green',c:'#2f9a57'},{id:'blue',name:'ice blue',c:'#7cc3ec'},
  {id:'pink',name:'bubblegum pink',c:'#f6a6c6'},{id:'yellow',name:'lemon',c:'#f7cf45'},{id:'purple',name:'plum',c:'#a678d8'},{id:'choc',name:'chocolate',c:'#6b3f26'}];
const colOf=id=>(COLS.find(c=>c.id===id)||COLS[0]).c;
const SHAPES=(()=>{const S=[];const add=(id,name,f)=>{const P=new Path2D();f(P);S.push({id,name,P})};
  add('star','star',P=>{const pts=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.47:1.02;pts.push([Math.cos(a)*r,Math.sin(a)*r+.07])}roundPoly(P,pts,.09)});
  add('tree','tree',P=>roundPoly(P,[[0,-1],[.44,-.44],[.26,-.44],[.68,.08],[.44,.08],[.88,.62],[.17,.62],[.17,.96],[-.17,.96],[-.17,.62],[-.88,.62],[-.44,.08],[-.68,.08],[-.26,-.44],[-.44,-.44]],.08));
  add('person','gingerbread person',P=>{P.arc(0,-.64,.32,0,TAU);P.closePath();roundPoly(P,[[-.2,-.42],[.2,-.42],[.8,-.3],[.84,-.04],[.32,0],[.38,.2],[.64,.84],[.3,.96],[0,.46],[-.3,.96],[-.64,.84],[-.38,.2],[-.32,0],[-.84,-.04],[-.8,-.3]],.13)});
  add('heart','heart',P=>{P.moveTo(0,.9);P.bezierCurveTo(-1.3,.05,-.8,-1.02,0,-.48);P.bezierCurveTo(.8,-1.02,1.3,.05,0,.9);P.closePath()});
  add('snowman','snowman',P=>{P.arc(0,.42,.54,0,TAU);P.closePath();P.moveTo(.4,-.24);P.arc(0,-.24,.4,0,TAU);P.closePath();P.moveTo(.28,-.74);P.arc(0,-.74,.28,0,TAU);P.closePath()});
  add('mitten','mitten',P=>{P.ellipse(.08,-.2,.54,.72,0,0,TAU);P.closePath();P.ellipse(-.5,.06,.2,.36,-.55,0,TAU);P.closePath();roundPoly(P,[[-.46,.5],[.62,.5],[.62,.96],[-.46,.96]],.1)});
  add('stocking','stocking',P=>roundPoly(P,[[-.28,-.98],[.46,-.98],[.46,.42],[.2,.94],[-.66,.94],[-.86,.62],[-.66,.3],[-.28,.24]],.2));
  add('round','classic round',P=>{const n=18;for(let i=0;i<=n*4;i++){const a=i/(n*4)*TAU,r=.93+.05*Math.cos(a*n);i?P.lineTo(Math.cos(a)*r,Math.sin(a)*r):P.moveTo(r,0)}P.closePath()});
  return S})();
const shapeById=id=>SHAPES.find(s=>s.id===id);
const SPR=[{id:'jimmies',name:'rainbow sprinkles'},{id:'nonpareil',name:'hundreds and thousands'},{id:'stars',name:'star sprinkles'},{id:'flakes',name:'snowflakes'},
  {id:'hearts',name:'heart sprinkles'},{id:'pearls',name:'gold pearls'},{id:'redsugar',name:'red sparkle sugar'},{id:'greensugar',name:'green sparkle sugar'}];
const CANDY=[{id:'button',name:'candy buttons'},{id:'gumdrop',name:'gumdrops'},{id:'cane',name:'mini candy canes'},{id:'holly',name:'holly'},
  {id:'mint',name:'peppermints'},{id:'cherry',name:'cherries'},{id:'mallow',name:'marshmallows'},{id:'goldstar',name:'gold stars'}];
const FACE=[{id:'googly',name:'googly eyes'},{id:'dot',name:'dot eyes'},{id:'smile',name:'a smile'},{id:'cheek',name:'rosy cheeks'},
  {id:'carrot',name:'a carrot nose'},{id:'nose',name:'a cherry nose'},{id:'bowtie',name:'a bow tie'},{id:'hat',name:'a Santa hat'}];
const GLIT=[{id:'gold',name:'gold glitter',c:['#ffe58a','#e0a92a']},{id:'silver',name:'silver glitter',c:['#ffffff','#b9c6d6']},{id:'rainbow',name:'rainbow glitter',c:['#ff8fb1','#8fd8ff']}];
const TABS=[{id:'pipe',name:'Piping'},{id:'spr',name:'Sprinkles'},{id:'candy',name:'Candy'},{id:'face',name:'Faces'},{id:'glit',name:'Sparkle'}];
const TIPS=[{id:'thin',name:'Thin',w:.032},{id:'thick',name:'Thick',w:.062},{id:'dots',name:'Dots',w:.04}];
const SPRC=['#e8404a','#f6c945','#5aa8e0','#fffaf0','#3a9a5a','#f49ab8','#a678d8','#ff9a3c'];
const STEPS=[['dough','Dough'],['cut','Cut'],['bake','Bake'],['ice','Ice'],['deco','Decorate'],['judge','Judge']];

/* ---------------- decoration painters (cookie unit space) ---------------- */
function heartPath(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.4,y-r*.1,x-r*.6,y-r*1.15,x,y-r*.4);ctx.bezierCurveTo(x+r*.6,y-r*1.15,x+r*1.4,y-r*.1,x,y+r*.9);ctx.closePath()}
function flakeAt(ctx,x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();for(let i=0;i<6;i++){const a=i*PI/3,c=Math.cos(a),s=Math.sin(a);ctx.moveTo(0,0);ctx.lineTo(c*r,s*r);ctx.moveTo(c*r*.55,s*r*.55);ctx.lineTo(c*r*.55+Math.cos(a+.8)*r*.3,s*r*.55+Math.sin(a+.8)*r*.3);ctx.moveTo(c*r*.55,s*r*.55);ctx.lineTo(c*r*.55+Math.cos(a-.8)*r*.3,s*r*.55+Math.sin(a-.8)*r*.3)}ctx.strokeStyle='#5d86b0';ctx.lineWidth=r*.42;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=r*.22;ctx.stroke();ctx.restore()}
function sprinkle(ctx,type,x,y,rot,col,t){
  if(type==='jimmies'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle='rgba(0,0,0,.18)';rr(ctx,-.034,-.006,.068,.024,.012);ctx.fill();ctx.fillStyle=col;rr(ctx,-.035,-.011,.07,.022,.011);ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';rr(ctx,-.026,-.008,.04,.006,.003);ctx.fill();ctx.restore()}
  else if(type==='nonpareil'){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,.013,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(x-.004,y-.004,.004,0,TAU);ctx.fill()}
  else if(type==='stars'){ctx.fillStyle=col;star5(ctx,x,y,.03,rot);ctx.fill();ctx.strokeStyle='rgba(120,80,10,.5)';ctx.lineWidth=.005;ctx.stroke()}
  else if(type==='flakes'){flakeAt(ctx,x,y,.034,rot)}
  else if(type==='hearts'){heartPath(ctx,x,y,.028);ctx.fillStyle=col;ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(x-.01,y-.01,.006,0,TAU);ctx.fill()}
  else if(type==='pearls'){const g=ctx.createRadialGradient(x-.007,y-.008,.002,x,y,.024);g.addColorStop(0,'#fff6c8');g.addColorStop(.5,'#e8b84a');g.addColorStop(1,'#946414');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,.022,0,TAU);ctx.fill()}
  else{const red=type==='redsugar';ctx.fillStyle=col;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillRect(-.006,-.006,.012,.012);ctx.restore();if(Math.sin(t*4+rot*9)>.85){ctx.fillStyle='rgba(255,255,255,.95)';star5(ctx,x,y,.012,0);ctx.fill()}}}
const sprCol=(type)=>type==='jimmies'||type==='nonpareil'?pick(SPRC):type==='stars'?pick(['#ffd84a','#fff6d0','#ffe9a0']):type==='hearts'?pick(['#e8404a','#f49ab8','#ff6f8e']):type==='redsugar'?pick(['#d8313f','#ff5a64','#b81f2c']):type==='greensugar'?pick(['#2f9a57','#5cc77f','#1f7a40']):'#fff';
const sprPer={jimmies:4,nonpareil:9,stars:3,flakes:2,hearts:2,pearls:2,redsugar:16,greensugar:16};
function item(ctx,type,x,y,s,rot,col,t,ph){ctx.save();ctx.translate(x,y);ctx.rotate(rot||0);const ink='#3b2414';ctx.lineJoin='round';ctx.lineCap='round';
  const sph=(r,c0,c1,c2)=>{const g=ctx.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r);g.addColorStop(0,c0);g.addColorStop(.5,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill()};
  if(type==='button'){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(s*.08,s*.12,s,s*.9,0,0,TAU);ctx.fill();sph(s,shade(col,.55),col,shade(col,-.35));ctx.strokeStyle=shade(col,-.4);ctx.lineWidth=s*.08;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.ellipse(-s*.35,-s*.4,s*.3,s*.16,-.6,0,TAU);ctx.fill()}
  else if(type==='gumdrop'){ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(s*.06,s*.55,s*.95,s*.3,0,0,TAU);ctx.fill();const g=ctx.createLinearGradient(-s,0,s,0);g.addColorStop(0,shade(col,-.25));g.addColorStop(.4,shade(col,.3));g.addColorStop(1,shade(col,-.35));ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-s*.9,s*.5);ctx.bezierCurveTo(-s*.95,-s*1.1,s*.95,-s*1.1,s*.9,s*.5);ctx.quadraticCurveTo(0,s*.75,-s*.9,s*.5);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.75)';const rn=seeded(7);for(let i=0;i<12;i++){ctx.fillRect((rn()-.5)*s*1.4,(rn()-.7)*s*1.2,s*.09,s*.09)}}
  else if(type==='cane'){const p=new Path2D();p.moveTo(s*.25,s*1.05);p.lineTo(s*.25,-s*.3);p.arc(-s*.15,-s*.3,s*.4,0,PI,true);ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=s*.38;ctx.save();ctx.translate(s*.06,s*.08);ctx.stroke(p);ctx.restore();ctx.strokeStyle='#fffaf2';ctx.lineWidth=s*.32;ctx.stroke(p);ctx.setLineDash([s*.16,s*.16]);ctx.strokeStyle='#d8283a';ctx.stroke(p);ctx.setLineDash([])}
  else if(type==='holly'){for(const sd of[-1,1]){ctx.save();ctx.rotate(sd*.55);ctx.translate(sd*s*.55,0);const g=ctx.createLinearGradient(0,-s*.4,0,s*.4);g.addColorStop(0,'#3fae67');g.addColorStop(1,'#1d6b3c');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-s*.75,0);for(let i=0;i<=6;i++){const k=i/6;ctx.lineTo(-s*.75+k*s*1.5,-Math.sin(k*PI)*s*.36+(i%2?s*.08:0))}for(let i=6;i>=0;i--){const k=i/6;ctx.lineTo(-s*.75+k*s*1.5,Math.sin(k*PI)*s*.36-(i%2?s*.08:0))}ctx.fill();ctx.strokeStyle='#bfe8c9';ctx.lineWidth=s*.05;ctx.beginPath();ctx.moveTo(-s*.6,0);ctx.lineTo(s*.6,0);ctx.stroke();ctx.restore()}
    [[-.16,-.12],[.16,-.12],[0,.12]].forEach(([a,b])=>{ctx.save();ctx.translate(a*s,b*s);sph(s*.2,'#ff9a9a','#d8283a','#7a1018');ctx.restore()})}
  else if(type==='mint'){ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.arc(s*.08,s*.1,s,0,TAU);ctx.fill();ctx.fillStyle='#fffaf4';ctx.beginPath();ctx.arc(0,0,s,0,TAU);ctx.fill();ctx.fillStyle='#d8283a';for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(0,0);const a=i*TAU/6+(t||0)*0;ctx.arc(0,0,s*.94,a,a+.5);ctx.quadraticCurveTo(Math.cos(a+.2)*s*.4,Math.sin(a+.2)*s*.4,0,0);ctx.fill()}ctx.strokeStyle='rgba(120,30,30,.5)';ctx.lineWidth=s*.06;ctx.beginPath();ctx.arc(0,0,s,0,TAU);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(-s*.35,-s*.4,s*.28,s*.13,-.6,0,TAU);ctx.fill()}
  else if(type==='cherry'){ctx.strokeStyle='#4f7a2a';ctx.lineWidth=s*.12;ctx.beginPath();ctx.moveTo(0,-s*.5);ctx.quadraticCurveTo(s*.2,-s*1.1,s*.65,-s*1.2);ctx.stroke();ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.arc(s*.08,s*.1,s*.75,0,TAU);ctx.fill();sph(s*.75,'#ff8a8a','#d0182a','#5e0612');ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(-s*.25,-s*.28,s*.18,s*.1,-.6,0,TAU);ctx.fill()}
  else if(type==='mallow'){ctx.fillStyle='rgba(0,0,0,.18)';rr(ctx,-s*.75+s*.08,-s*.75+s*.12,s*1.5,s*1.5,s*.45);ctx.fill();const g=ctx.createRadialGradient(-s*.3,-s*.3,0,0,0,s*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e9e1d6');ctx.fillStyle=g;rr(ctx,-s*.75,-s*.75,s*1.5,s*1.5,s*.45);ctx.fill();ctx.strokeStyle='rgba(150,130,110,.5)';ctx.lineWidth=s*.06;ctx.stroke()}
  else if(type==='goldstar'){const r=s*1.05;ctx.fillStyle='rgba(0,0,0,.22)';star5(ctx,s*.08,s*.1,r);ctx.fill();const g=ctx.createRadialGradient(-r*.3,-r*.3,0,0,0,r);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#c7820e');ctx.fillStyle=g;star5(ctx,0,0,r);ctx.fill();ctx.strokeStyle='#8a5a08';ctx.lineWidth=s*.07;ctx.stroke()}
  else if(type==='googly'){const r=s*.9;ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.arc(s*.06,s*.08,r,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.1;ctx.stroke();const a=(t||0)*2.3+(ph||0),k=r*.38;ctx.fillStyle='#16100c';ctx.beginPath();ctx.arc(Math.sin(a)*k*.5,k*.55+Math.cos(a*1.7)*k*.25,r*.45,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-r*.32,-r*.32,r*.16,0,TAU);ctx.fill()}
  else if(type==='dot'){ctx.fillStyle='#22140c';ctx.beginPath();ctx.arc(0,0,s*.38,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-s*.12,-s*.12,s*.11,0,TAU);ctx.fill()}
  else if(type==='smile'){ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=s*.24;ctx.beginPath();ctx.arc(s*.04,-s*.4+s*.06,s*.9,.35,PI-.35);ctx.stroke();ctx.strokeStyle='#3a1a10';ctx.lineWidth=s*.2;ctx.beginPath();ctx.arc(0,-s*.4,s*.9,.35,PI-.35);ctx.stroke()}
  else if(type==='cheek'){const g=ctx.createRadialGradient(0,0,0,0,0,s*.7);g.addColorStop(0,'rgba(255,110,140,.75)');g.addColorStop(1,'rgba(255,110,140,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,s*.7,0,TAU);ctx.fill()}
  else if(type==='carrot'){ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.moveTo(-s*.3+s*.06,-s*.25+s*.08);ctx.lineTo(s*1.1+s*.06,s*.08);ctx.lineTo(-s*.3+s*.06,s*.25+s*.08);ctx.fill();const g=ctx.createLinearGradient(0,-s*.3,0,s*.3);g.addColorStop(0,'#ffb04a');g.addColorStop(1,'#e06a12');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-s*.3,-s*.28);ctx.quadraticCurveTo(s*.5,-s*.12,s*1.1,0);ctx.quadraticCurveTo(s*.5,s*.12,-s*.3,s*.28);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(150,60,10,.6)';ctx.lineWidth=s*.05;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*(.05+i*.28),-s*.16+i*s*.04);ctx.lineTo(s*(.12+i*.28),s*.04);ctx.stroke()}}
  else if(type==='nose'){ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.arc(s*.08,s*.1,s*.6,0,TAU);ctx.fill();sph(s*.6,'#ff9a9a','#d8283a','#6e0a14');ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.ellipse(-s*.2,-s*.22,s*.16,s*.09,-.6,0,TAU);ctx.fill()}
  else if(type==='bowtie'){const c=col||'#d8283a';ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.moveTo(s*.06,s*.08);ctx.lineTo(-s+s*.06,-s*.55+s*.08);ctx.lineTo(-s+s*.06,s*.55+s*.08);ctx.closePath();ctx.moveTo(s*.06,s*.08);ctx.lineTo(s+s*.06,-s*.55+s*.08);ctx.lineTo(s+s*.06,s*.55+s*.08);ctx.closePath();ctx.fill();
    ctx.fillStyle=c;ctx.strokeStyle=shade(c,-.45);ctx.lineWidth=s*.08;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-s*.5,-s*.75,-s,-s*.55);ctx.lineTo(-s,s*.55);ctx.quadraticCurveTo(-s*.5,s*.75,0,0);ctx.moveTo(0,0);ctx.quadraticCurveTo(s*.5,-s*.75,s,-s*.55);ctx.lineTo(s,s*.55);ctx.quadraticCurveTo(s*.5,s*.75,0,0);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,s*.22,s*.3,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.85)';[[-.55,-.1],[.55,.12],[-.7,.3],[.7,-.28]].forEach(([a,b])=>{ctx.beginPath();ctx.arc(a*s,b*s,s*.08,0,TAU);ctx.fill()})}
  else if(type==='hat'){ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.moveTo(-s*.9+s*.06,s*.4+s*.08);ctx.lineTo(s*.9+s*.06,s*.4+s*.08);ctx.lineTo(s*.6,-s);ctx.fill();const g=ctx.createLinearGradient(-s,0,s,0);g.addColorStop(0,'#b81c2a');g.addColorStop(.5,'#e8404a');g.addColorStop(1,'#a01422');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-s*.8,s*.4);ctx.quadraticCurveTo(-s*.2,-s*.9,s*.75,-s*.95);ctx.quadraticCurveTo(s*.3,-s*.4,s*.8,s*.4);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fffaf2';rr(ctx,-s*.95,s*.28,s*1.9,s*.38,s*.19);ctx.fill();ctx.beginPath();ctx.arc(s*.78,-s*.95,s*.24,0,TAU);ctx.fill();ctx.strokeStyle='rgba(120,100,90,.45)';ctx.lineWidth=s*.05;ctx.stroke()}
  ctx.restore()}
function drawDec(ctx,d,t){
  if(d.k==='pipe'||d.k==='dots'){const c=colOf(d.col),w=d.w;
    if(d.k==='dots'){d.pts.forEach(([x,y])=>{ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.arc(x+w*.12,y+w*.22,w,0,TAU);ctx.fill();const g=ctx.createRadialGradient(x-w*.35,y-w*.35,w*.05,x,y,w);g.addColorStop(0,shade(c,.5));g.addColorStop(.6,c);g.addColorStop(1,shade(c,-.25));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,w,0,TAU);ctx.fill()});return}
    const p=d.pts;const path=()=>{ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);if(p.length===1)ctx.lineTo(p[0][0]+.001,p[0][1]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}ctx.lineTo(p[p.length-1][0],p[p.length-1][1])};
    ctx.save();ctx.translate(w*.15,w*.3);path();ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=w;ctx.stroke();ctx.restore();
    path();ctx.strokeStyle=shade(c,-.18);ctx.lineWidth=w;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w*.78;ctx.stroke();
    ctx.save();ctx.translate(-w*.14,-w*.18);path();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=w*.24;ctx.stroke();ctx.restore();return}
  if(d.k==='spr'){d.items.forEach(s=>sprinkle(ctx,d.type,s[0],s[1],s[2],s[3],t));return}
  if(d.k==='glit'){const g=GLIT.find(o=>o.id===d.type);d.items.forEach(s=>{const k=.45+.55*Math.max(0,Math.sin(t*3+s[2]*7));const c=d.type==='rainbow'?`hsl(${(s[2]*300+t*60)%360},90%,75%)`:g.c[s[3]];ctx.fillStyle=c;ctx.globalAlpha=.55+.45*k;const r=.008+.014*k;ctx.beginPath();ctx.moveTo(s[0],s[1]-r*1.6);ctx.lineTo(s[0]+r*.35,s[1]);ctx.lineTo(s[0],s[1]+r*1.6);ctx.lineTo(s[0]-r*.35,s[1]);ctx.closePath();ctx.moveTo(s[0]-r*1.6,s[1]);ctx.lineTo(s[0],s[1]-r*.35);ctx.lineTo(s[0]+r*1.6,s[1]);ctx.lineTo(s[0],s[1]+r*.35);ctx.closePath();ctx.fill();ctx.globalAlpha=1});return}
  if(d.k==='item')item(ctx,d.type,d.x,d.y,d.s,d.rot,d.col,t,d.ph)}
/* the cookie itself, centred at x,y with radius R (world units) */
function drawCookie(ctx,ck,x,y,R,t,o={}){const S=shapeById(ck.shape),P=S.P,f=FLAV[ck.flav],b=ck.bake;ctx.save();ctx.translate(x,y);ctx.scale(R,R);ctx.lineJoin='round';ctx.lineCap='round';
  if(!o.flat){ctx.save();ctx.translate(.04,.09);ctx.fillStyle='rgba(50,24,8,.3)';ctx.fill(P);ctx.restore()}
  ctx.save();ctx.translate(0,.05);ctx.fillStyle=doughCol(f,b+.22);ctx.fill(P);ctx.restore();
  const g=ctx.createRadialGradient(-.3,-.4,.05,0,0,1.25);g.addColorStop(0,doughCol(f,Math.max(0,b-.14)));g.addColorStop(1,doughCol(f,b+.1));ctx.fillStyle=g;ctx.fill(P);
  ctx.save();ctx.clip(P);
  const rn=seeded(ck.seed+3);for(let i=0;i<90;i++){const px=rn()*2.2-1.1,py=rn()*2.2-1.1,r=.006+rn()*.016;ctx.fillStyle=rn()<.5?doughCol(f,b+.35):doughCol(f,Math.max(0,b-.3));ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  if(ck.flav===2)for(let i=0;i<10;i++){ctx.fillStyle='#2a140a';ctx.beginPath();ctx.arc(rn()*1.8-.9,rn()*1.8-.9,.025,0,TAU);ctx.fill()}
  if(b>.45){ctx.globalAlpha=clamp((b-.45)*1.4,0,.7);ctx.lineWidth=.16;ctx.strokeStyle=doughCol(f,b+.35);ctx.stroke(P);ctx.globalAlpha=1}
  // flood icing
  const ice=(col,k,ix,iy)=>{ctx.save();if(k<1){ctx.beginPath();ctx.arc(ix,iy,.02+easeOut(k)*2.4,0,TAU);ctx.clip()}const c=colOf(col),ig=ctx.createRadialGradient(-.35,-.45,.05,0,0,1.3);ig.addColorStop(0,shade(c,.35));ig.addColorStop(.55,c);ig.addColorStop(1,shade(c,-.12));ctx.fillStyle=ig;ctx.fillRect(-1.3,-1.3,2.6,2.6);
    ctx.globalAlpha=.32;ctx.strokeStyle='#fff';ctx.lineWidth=.05;ctx.beginPath();ctx.arc(-.05,-.05,.62,PI*1.05,PI*1.45);ctx.stroke();ctx.globalAlpha=1;ctx.restore()};
  if(ck.icePrev)ice(ck.icePrev,1,0,0);
  if(ck.ice){ice(ck.ice.col,ck.ice.k,ck.ice.x,ck.ice.y)}
  if(ck.ice||ck.icePrev){ctx.lineWidth=.2;ctx.strokeStyle='rgba(60,30,10,.16)';ctx.stroke(P);ctx.lineWidth=.13;ctx.strokeStyle=g;ctx.stroke(P);ctx.lineWidth=.13;ctx.globalAlpha=.25;ctx.strokeStyle=doughCol(f,b+.3);ctx.stroke(P);ctx.globalAlpha=1}
  ck.dec.forEach(d=>drawDec(ctx,d,t));
  ctx.restore();
  ctx.lineWidth=.024;ctx.strokeStyle=doughCol(f,b+.55);ctx.stroke(P);
  if(o.cursor){const [cx2,cy2,on,pen]=o.cursor;ctx.strokeStyle=pen?'#ff5a64':'#fff6c8';ctx.lineWidth=.022;ctx.setLineDash([.04,.03]);ctx.beginPath();ctx.arc(cx2,cy2,.09+.01*Math.sin(t*6),0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='rgba(60,30,10,.7)';ctx.lineWidth=.01;ctx.beginPath();ctx.arc(cx2,cy2,.105+.01*Math.sin(t*6),0,TAU);ctx.stroke()}
  ctx.restore()}
function cutterOutline(ctx,shape,x,y,R,a){const P=shapeById(shape).P;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.scale(R,R);ctx.lineJoin='round';ctx.save();ctx.translate(.03,.06);ctx.lineWidth=.09;ctx.strokeStyle='rgba(40,30,30,.3)';ctx.stroke(P);ctx.restore();
  const g=ctx.createLinearGradient(-1,-1,1,1);g.addColorStop(0,'#f4f6fa');g.addColorStop(.45,'#9aa3b1');g.addColorStop(.55,'#d9dee6');g.addColorStop(1,'#7c8594');ctx.lineWidth=.085;ctx.strokeStyle='#4a505c';ctx.stroke(P);ctx.lineWidth=.06;ctx.strokeStyle=g;ctx.stroke(P);ctx.restore()}

/* ---------------- Judge Juniper the reindeer ---------------- */
function reindeer(ctx,x,y,s,e,t){ctx.save();ctx.translate(x,y);ctx.rotate(e.tilt||0);ctx.translate(0,(e.bob||0)*s);const ink='#3b2414';ctx.lineJoin='round';ctx.lineCap='round';
  // antlers
  for(const sd of[-1,1]){ctx.save();ctx.scale(sd,1);ctx.rotate((e.ear||0)*.15);const A=new Path2D();A.moveTo(s*.38,-s*.72);A.quadraticCurveTo(s*.62,-s*1.25,s*.5,-s*1.72);A.moveTo(s*.52,-s*1.12);A.quadraticCurveTo(s*.9,-s*1.2,s*1.02,-s*1.5);A.moveTo(s*.56,-s*1.42);A.quadraticCurveTo(s*.82,-s*1.58,s*.84,-s*1.86);A.moveTo(s*.47,-s*.95);A.quadraticCurveTo(s*.2,-s*1.2,s*.22,-s*1.42);
    ctx.strokeStyle=ink;ctx.lineWidth=s*.2;ctx.stroke(A);ctx.strokeStyle='#d9b07a';ctx.lineWidth=s*.14;ctx.stroke(A);ctx.strokeStyle='rgba(255,240,210,.6)';ctx.lineWidth=s*.04;ctx.stroke(A);ctx.restore()}
  // ears
  for(const sd of[-1,1]){ctx.save();ctx.translate(sd*s*.86,-s*.42);ctx.rotate(sd*(.5+(sd<0?(e.earL||0):0)+(e.ear||0)));ctx.fillStyle='#8a5530';ctx.strokeStyle=ink;ctx.lineWidth=s*.05;ctx.beginPath();ctx.ellipse(sd*s*.22,0,s*.36,s*.16,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#e6a58f';ctx.beginPath();ctx.ellipse(sd*s*.24,0,s*.22,s*.08,0,0,TAU);ctx.fill();ctx.restore()}
  // head
  const hg=ctx.createRadialGradient(-s*.3,-s*.4,s*.1,0,0,s*1.1);hg.addColorStop(0,'#b97a4a');hg.addColorStop(1,'#80502c');ctx.fillStyle=hg;ctx.strokeStyle=ink;ctx.lineWidth=s*.05;
  ctx.beginPath();ctx.ellipse(0,0,s*.86,s*.92,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.fillStyle='#f3e2c6';ctx.beginPath();ctx.ellipse(0,-s*.62,s*.16,s*.1,0,0,TAU);ctx.fill();
  // muzzle (puffs when about to spit)
  const pf=e.puff||0;ctx.fillStyle='#e9c79c';ctx.beginPath();ctx.ellipse(0,s*.42,s*(.6+pf*.12),s*(.42+pf*.04),0,0,TAU);ctx.fill();ctx.stroke();
  if(e.blush){ctx.fillStyle='rgba(255,110,130,.45)';[-1,1].forEach(sd=>{ctx.beginPath();ctx.ellipse(sd*s*.55,s*.2,s*.17,s*.1,0,0,TAU);ctx.fill()})}
  // eyes
  const eye=(sd)=>{const ex=sd*s*.34,ey=-s*.16;ctx.save();ctx.translate(ex,ey);const ty=e.eyes||'open';
    if(ty==='closed'){ctx.strokeStyle=ink;ctx.lineWidth=s*.06;ctx.beginPath();ctx.arc(0,-s*.02,s*.12,.2,PI-.2);ctx.stroke()}
    else if(ty==='heart'){const k=1+.12*Math.sin(t*12);heartPath(ctx,0,0,s*.16*k);ctx.fillStyle='#e0303f';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=s*.035;ctx.stroke()}
    else if(ty==='squeeze'){ctx.strokeStyle=ink;ctx.lineWidth=s*.07;ctx.beginPath();ctx.moveTo(-sd*s*.13,-s*.1);ctx.lineTo(sd*s*.1,0);ctx.lineTo(-sd*s*.13,s*.1);ctx.stroke()}
    else{const big=ty==='wide'?1.18:1;ctx.fillStyle='#fff';ctx.strokeStyle=ink;ctx.lineWidth=s*.04;ctx.beginPath();ctx.ellipse(0,0,s*.15*big,s*.18*big,0,0,TAU);ctx.fill();ctx.stroke();
      const lx=(e.look||0)*s*.05;ctx.fillStyle='#24150c';ctx.beginPath();ctx.arc(lx,s*.03,s*.09*big,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx-s*.03,0,s*.03,0,TAU);ctx.fill();
      if(ty==='half'){ctx.fillStyle='#9a6638';ctx.beginPath();ctx.ellipse(0,0,s*.16,s*.19,0,PI,TAU);ctx.fill();ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(-s*.16,0);ctx.lineTo(s*.16,0);ctx.stroke()}
      if(e.blink){ctx.fillStyle='#9a6638';ctx.beginPath();ctx.ellipse(0,0,s*.17,s*.2,0,0,TAU);ctx.fill();ctx.strokeStyle=ink;ctx.beginPath();ctx.arc(0,0,s*.12,.2,PI-.2);ctx.stroke()}}
    ctx.restore();
    if(e.brow!=null){ctx.strokeStyle=ink;ctx.lineWidth=s*.06;ctx.beginPath();ctx.moveTo(ex-s*.15,ey-s*.3+(e.brow>0?-sd*s*.06:sd*s*.03)*sd);ctx.lineTo(ex+s*.15,ey-s*.3+(e.brow>0?sd*s*.06:-sd*s*.03)*sd);ctx.stroke()}};
  eye(-1);eye(1);
  // nose
  const ng=ctx.createRadialGradient(-s*.06,s*.07,s*.02,0,s*.12,s*.26);ng.addColorStop(0,'#8a5a44');ng.addColorStop(1,'#2a160c');ctx.fillStyle=ng;ctx.beginPath();ctx.ellipse(0,s*.13,s*.25,s*.17,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-s*.08,s*.07,s*.07,s*.04,-.4,0,TAU);ctx.fill();
  // mouth
  const my=s*.55,m=e.mouth||'smile';ctx.strokeStyle=ink;ctx.lineWidth=s*.055;
  if(m==='smile'){ctx.beginPath();ctx.arc(0,my-s*.12,s*.2,.4,PI-.4);ctx.stroke()}
  else if(m==='open'){ctx.fillStyle='#5a1c18';ctx.beginPath();ctx.ellipse(0,my,s*.16,s*.13,0,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#e8707a';ctx.beginPath();ctx.ellipse(0,my+s*.06,s*.09,s*.05,0,0,TAU);ctx.fill()}
  else if(m==='munch'){const c=e.chew||0;ctx.fillStyle='#5a1c18';ctx.beginPath();ctx.ellipse(0,my,s*.2,s*(.03+.08*c),0,0,TAU);ctx.fill();ctx.stroke()}
  else if(m==='grin'){ctx.fillStyle='#5a1c18';ctx.beginPath();ctx.moveTo(-s*.3,my-s*.08);ctx.quadraticCurveTo(0,my+s*.36,s*.3,my-s*.08);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(-s*.2,my-s*.07,s*.4,s*.07);ctx.fillStyle='#e8707a';ctx.beginPath();ctx.ellipse(0,my+s*.1,s*.12,s*.05,0,0,TAU);ctx.fill()}
  else if(m==='flat'){ctx.beginPath();ctx.moveTo(-s*.16,my);ctx.lineTo(s*.16,my+s*.02);ctx.stroke()}
  else if(m==='pucker'){ctx.fillStyle='#5a1c18';ctx.beginPath();ctx.arc(s*.04,my,s*.06,0,TAU);ctx.fill();ctx.stroke()}
  else if(m==='bleh'){ctx.beginPath();ctx.moveTo(-s*.2,my-s*.02);ctx.quadraticCurveTo(0,my-s*.1,s*.2,my-s*.02);ctx.stroke();ctx.fillStyle='#e8707a';ctx.beginPath();ctx.moveTo(-s*.08,my-s*.04);ctx.quadraticCurveTo(-s*.1,my+s*.22,s*.02,my+s*.22);ctx.quadraticCurveTo(s*.12,my+s*.2,s*.08,my-s*.04);ctx.fill();ctx.stroke()}
  ctx.restore()}

/* ======================================================================
   GAME
   ====================================================================== */
GAMES[22]={title:'Cookie Judge',type:'Baking',icon:'cookie',startLabel:'Start baking',againLabel:'Bake again',
 how:'Take turns, one cookie each! Pick who’s baking and your dough, cut out a shape and bake it golden. Then flood it with icing and go wild: piping, sprinkles, candy, faces and sparkle. When it’s perfect, feed it to <b>Judge Juniper</b> the reindeer. He is VERY picky: one cookie he loves, one he just chews, and one he spits right out! (On a remote: arrows move, OK picks or places.)',
 start(api){const C=api.canvas(),ctx=C.ctx,L=fitter(C);
  let T=0,st=0,step='dough',ck=null,baker=-1,n=1,tab='pipe',pipeCol='white',tip='thin',sel={spr:'jimmies',candy:'button',face:'googly',glit:'gold'},iceSel='white';
  let focus=-1,cursor={x:0,y:0},pen=null,drag=null,last=null,anim=null,bakeV=0,bakeT=-1,cutT=-1,cutShape=null,fed=-1,react=null,line='',parts=[],bag=[],lastR=null,hint='',hintT=0,fin=false;
  const done=[],MAX=8;
  const say=(t,d=2.4)=>{hint=t;hintT=d};
  const go=s=>{step=s;st=0;focus=-1;pen=null;drag=null};
  const nextReact=()=>{if(!bag.length){bag=shuffle(['love','meh','spit']);if(bag[0]===lastR)bag.push(bag.shift())}return lastR=bag.shift()};
  /* ---------- geometry (world units) ---------- */
  const PH=()=>L.H>=1100?440:400;
  const panel=()=>L.tall?{x:14,y:L.H-PH(),w:612,h:PH()-14}:{x:612,y:76,w:374,h:552};
  const CG=()=>{if(L.tall){const top=96,bot=panel().y-18,R=Math.min(262,(bot-top)/2.2);return{cx:320,cy:(top+bot)/2+8,R}}return{cx:305,cy:362,R:218}};
  const toCk=(x,y)=>{const g=CG();return[(x-g.cx)/g.R,(y-g.cy)/g.R]};
  const grid=(n,area,cols,gap=10)=>{const rows=Math.ceil(n/cols),cw=(area.w-gap*(cols-1))/cols,chh=Math.min((area.h-gap*(rows-1))/rows,cw*1.05);return Array.from({length:n},(_,i)=>({x:area.x+(i%cols)*(cw+gap),y:area.y+Math.floor(i/cols)*(chh+gap),w:cw,h:chh}))};
  /* ---------- buttons for the current step ---------- */
  function buttons(){const P=panel(),B=[],pad=16,tall=L.tall;const inner={x:P.x+pad,w:P.w-pad*2};
    const bottomRow=(list)=>{const h=tall?66:62,y=P.y+P.h-h-pad;let tot=list.reduce((a,b)=>a+b.w,0)+(list.length-1)*12,x=P.x+(P.w-tot)/2;list.forEach(b=>{B.push({...b,x,y,h});x+=b.w+12})};
    if(step==='dough'){const ny=P.y+(tall?56:58),cols=tall?4:3,cw=(inner.w-(cols-1)*8)/cols,ch=tall?50:46;NAMES.forEach((nm,i)=>B.push({id:'name'+i,kind:'name',i,x:inner.x+(i%cols)*(cw+8),y:ny+Math.floor(i/cols)*(ch+8),w:cw,h:ch}));
      const rows=Math.ceil(NAMES.length/cols),fy=ny+rows*(ch+8)+(tall?44:42);const area={x:inner.x,y:fy,w:inner.w,h:P.y+P.h-pad-fy};grid(4,area,tall?4:2,12).forEach((r,i)=>B.push({id:'flav'+i,kind:'flav',i,...r}))}
    else if(step==='cut'&&cutT<0&&st>1.2){const area={x:inner.x,y:P.y+58,w:inner.w,h:P.h-58-pad};grid(SHAPES.length,area,tall?4:3,12).forEach((r,i)=>B.push({id:'cut'+i,kind:'cut',i,...r}))}
    else if(step==='bake'&&bakeT<0&&st>.9){bottomRow([{id:'takeout',kind:'go',w:tall?340:300,label:'Take it out!'}])}
    else if(step==='ice'){const area={x:inner.x,y:P.y+58,w:inner.w,h:P.h-58-pad-(tall?66:62)-14};grid(COLS.length+1,area,tall?5:3,12).forEach((r,i)=>B.push({id:'ice'+i,kind:'ice',col:i?COLS[i-1].id:null,...r}));bottomRow([{id:'todeco',kind:'go',w:tall?320:290,label:'Next: decorate ›'}])}
    else if(step==='deco'){const ty=P.y+(tall?50:52),th=tall?72:66,tw=(inner.w-4*6)/5;TABS.forEach((tb,i)=>B.push({id:'tab'+tb.id,kind:'tab',tab:tb.id,x:inner.x+i*(tw+6),y:ty,w:tw,h:th}));
      const bh=tall?66:62,top=ty+th+14,bot=P.y+P.h-pad-bh-14;
      if(tab==='pipe'){const tipH=tall?52:48,area={x:inner.x,y:top,w:inner.w,h:bot-top-tipH-12};grid(8,area,tall?8:4,tall?8:10).forEach((r,i)=>B.push({id:'pc'+i,kind:'pcol',col:COLS[i].id,...r}));
        const tw2=(inner.w-2*10)/3;TIPS.forEach((tp,i)=>B.push({id:'tip'+tp.id,kind:'tip',tip:tp.id,x:inner.x+i*(tw2+10),y:bot-tipH,w:tw2,h:tipH}))}
      else{const list=tab==='spr'?SPR:tab==='candy'?CANDY:tab==='face'?FACE:GLIT;const area={x:inner.x,y:top,w:inner.w,h:bot-top};grid(list.length,area,tall?(list.length>4?4:3):(list.length>4?4:3),10).forEach((r,i)=>B.push({id:tab+i,kind:'tool',tool:list[i].id,...r}))}
      bottomRow([{id:'undo',kind:'ghost',w:tall?150:120,label:'Undo'},{id:'serve',kind:'go',w:tall?320:220,label:'Serve to the judge ›'}])}
    else if(step==='judge'){const w=tall?300:260,h=tall?70:62,y=tall?L.H-h-30:L.H-h-22;if(fed<0)B.push({id:'feed',kind:'go',x:L.W/2-w/2,y,w,h,label:'Feed the judge!'});
      else if(react&&fed>3.6){if(done.length<MAX){B.push({id:'next',kind:'go',x:L.W/2-w-10,y,w,h,label:'Next baker'});B.push({id:'end',kind:'ghost',x:L.W/2+10,y,w,h,label:'All done'})}else B.push({id:'end',kind:'go',x:L.W/2-w/2,y,w,h,label:'See all the cookies'})}}
    return B}
  let btns=[];
  /* ---------- actions ---------- */
  function press(b){if(!b)return;sfx.tick();
    if(b.kind==='name'){baker=baker===b.i?-1:b.i;say(baker>=0?`${NAMES[baker]} is baking!`:'',1.8)}
    else if(b.kind==='flav'){ck={flav:b.i,seed:Math.floor(R()*9999),shape:null,bake:0,ice:null,icePrev:null,dec:[],baker};go('cut');if(!(window.SFXB&&SFXB.play('14A')))noise(.5,.05,'lowpass',500);say(`${FLAV[b.i].name} dough!`,1.6)}
    else if(b.kind==='cut'){cutShape=SHAPES[b.i].id;cutT=0}
    else if(b.id==='takeout')takeOut();
    else if(b.kind==='ice'){iceSel=b.col;if(!b.col){ck.icePrev=null;ck.ice=null;say('Plain and simple!',1.4)}else flood(0,0)}
    else if(b.id==='todeco'){go('deco');say('Drag on the cookie to decorate!',2.6)}
    else if(b.kind==='tab'){tab=b.tab;pen=null}
    else if(b.kind==='pcol'){pipeCol=b.col;tab='pipe'}
    else if(b.kind==='tip'){tip=b.tip}
    else if(b.kind==='tool'){sel[tab]=b.tool}
    else if(b.id==='undo'){if(ck.dec.length){ck.dec.pop();T2(420,0,.1,.05,'triangle')}else say('Nothing to undo!',1.2)}
    else if(b.id==='serve'){go('judge');fed=-1;react=null;line=''}
    else if(b.id==='feed'){fed=0;T2(700,0,.12,.05)}
    else if(b.id==='next'){n++;ck=null;go('dough');react=null;fed=-1;baker=baker>=0?(baker+1)%NAMES.length:-1}
    else if(b.id==='end')finish()}
  function flood(x,y){if(!iceSel)return;if(ck.ice&&ck.ice.k>=1)ck.icePrev=ck.ice.col;else if(ck.ice)ck.icePrev=ck.icePrev;ck.ice={col:iceSel,k:0,x,y};if(!(window.SFXB&&SFXB.play('14C'))){noise(.6,.04,'lowpass',900);T2(330,0,.5,.03,'sine');T2(392,.1,.5,.03,'sine')}}
  function takeOut(){if(bakeT>=0)return;bakeT=0;ck.bake=clamp(bakeV,0,1)*1.2;const v=bakeV;if(!(window.SFXB&&SFXB.play('14F')))sfx.note(1568,.4);
    say(v<.42?'A little pale… but soft!':v<=.64?'Perfectly golden!':v<=.85?'Extra crunchy!':'Ooh, a bit toasty!',2.2);if(v>=.42&&v<=.64)sfx.win()}
  /* ---------- decorating on the cookie ---------- */
  const onCookie=(nx,ny,pad=1.12)=>Math.hypot(nx,ny)<pad*1.15;
  function sprBurst(entry,nx,ny){const k=sprPer[entry.type]||3;for(let i=0;i<k;i++){const a=R()*TAU,r=Math.sqrt(R())*.12;entry.items.push([nx+Math.cos(a)*r,ny+Math.sin(a)*r,R()*TAU,sprCol(entry.type)])}}
  function glitBurst(entry,nx,ny){for(let i=0;i<5;i++){const a=R()*TAU,r=Math.sqrt(R())*.1;entry.items.push([nx+Math.cos(a)*r,ny+Math.sin(a)*r,R(),R()<.5?0:1])}}
  function placeItem(type,nx,ny){const s=(tab==='face'?(type==='smile'?.17:type==='cheek'?.14:type==='hat'?.2:type==='bowtie'?.13:.1):(type==='holly'?.14:type==='cane'?.12:type==='mallow'?.09:type==='goldstar'?.1:.085))*rnd(.92,1.08);
    const col=type==='button'||type==='gumdrop'?pick(['#e8404a','#f6c945','#3a9a5a','#5aa8e0','#f49ab8','#ff9a3c','#a678d8']):type==='bowtie'?pick(['#d8283a','#2f9a57','#3e6fd0']):null;
    const rot=type==='smile'||type==='hat'||type==='bowtie'||type==='carrot'?rnd(-.12,.12):type==='cane'||type==='holly'||type==='mallow'?rnd(-.6,.6):0;
    ck.dec.push({k:'item',type,x:nx,y:ny,s,rot,col,ph:R()*6});sfx.pop()}
  function startStroke(nx,ny){if(tab==='pipe'){if(tip==='dots'){const e={k:'dots',col:pipeCol,w:.04,pts:[[nx,ny]]};ck.dec.push(e);T2(660,0,.08,.04);return e}const e={k:'pipe',col:pipeCol,w:TIPS.find(t=>t.id===tip).w,pts:[[nx,ny]]};ck.dec.push(e);return e}
    if(tab==='spr'){const e={k:'spr',type:sel.spr,items:[]};sprBurst(e,nx,ny);ck.dec.push(e);if(!(window.SFXB&&SFXB.play('14D')))noise(.12,.05,'highpass',3000);return e}
    if(tab==='glit'){const e={k:'glit',type:sel.glit,items:[]};glitBurst(e,nx,ny);ck.dec.push(e);if(!(window.SFXB&&SFXB.play('14E'))){T2(1760,0,.15,.03);T2(2349,.05,.15,.025);}return e}
    placeItem(tab==='candy'?sel.candy:sel.face,nx,ny);return{k:'tap',type:tab==='candy'?sel.candy:sel.face}}
  function extendStroke(e,nx,ny){if(!e)return;const l=e.last||(e.pts?e.pts[e.pts.length-1]:null);
    if(e.k==='pipe'){const p=e.pts[e.pts.length-1];if(Math.hypot(nx-p[0],ny-p[1])>.012){e.pts.push([nx,ny]);if(R()<.15)T2(500+R()*200,0,.05,.012)}}
    else if(e.k==='dots'){const p=e.pts[e.pts.length-1];if(Math.hypot(nx-p[0],ny-p[1])>.085){e.pts.push([nx,ny]);T2(600+e.pts.length%5*60,0,.07,.035)}}
    else if(e.k==='spr'||e.k==='glit'){e.acc=(e.acc||0);const p=e.lp||[nx,ny];const d=Math.hypot(nx-p[0],ny-p[1]);if(d>.045||!e.lp){(e.k==='spr'?sprBurst:glitBurst)(e,nx,ny);e.lp=[nx,ny];if(e.k==='spr'&&R()<.4)noise(.06,.03,'highpass',3500)}}
    else if(e.k==='tap'&&tab==='candy'){const p=e.lp||[nx,ny];if(Math.hypot(nx-p[0],ny-p[1])>.22){placeItem(e.type,nx,ny);e.lp=[nx,ny]}else if(!e.lp)e.lp=[nx,ny]}}
  function tapCookie(nx,ny,viaKey){if(step==='ice'){if(onCookie(nx,ny))flood(nx,ny);return}
    if(step!=='deco')return;
    if(viaKey&&tab==='pipe'&&tip!=='dots'){if(pen){pen=null;T2(440,0,.08,.04)}else pen=startStroke(nx,ny);return}
    const e=startStroke(nx,ny);if(viaKey&&(e.k==='spr'||e.k==='glit')){(e.k==='spr'?sprBurst:glitBurst)(e,nx,ny)}}
  /* ---------- input ---------- */
  let keyMode=false;
  const hit=(x,y)=>btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  api.on(C.c,'pointerdown',e=>{const [x,y]=L.toW(...C.pos(e));keyMode=false;focus=-1;const b=hit(x,y);if(b){press(b);return}
    if(step==='judge'&&fed<0){const g=judgeGeo();if(Math.hypot(x-g.px,y-g.py)<g.pr*1.3){press({id:'feed'})}return}
    if(step==='ice'||step==='deco'){const [nx,ny]=toCk(x,y);if(!onCookie(nx,ny))return;if(step==='ice'){flood(nx,ny);return}drag=startStroke(nx,ny);C.c.setPointerCapture&&C.c.setPointerCapture(e.pointerId)}});
  api.on(C.c,'pointermove',e=>{if(!drag)return;const [x,y]=L.toW(...C.pos(e));const [nx,ny]=toCk(x,y);extendStroke(drag,nx,ny)});
  const up=()=>{drag=null};api.on(C.c,'pointerup',up);api.on(C.c,'pointercancel',up);
  // remote: spatial focus between buttons; a cursor when the focus is on the cookie
  const cookieTarget=()=>step==='ice'||step==='deco';
  function nav(dx,dy){const list=btns;if(focus===-2){// on the cookie
      const nx=cursor.x+dx*.08,ny=cursor.y+dy*.08;if(Math.hypot(nx,ny)<1.12){cursor.x=nx;cursor.y=ny;if(pen)extendStroke(pen,nx,ny);return}
      pen=null;const g=CG();const from=[g.cx+cursor.x*g.R,g.cy+cursor.y*g.R];focus=best(list,from,dx,dy);if(focus<0)focus=-2;return}
    if(focus<0){focus=list.length?0:-1;if(cookieTarget()&&focus>=0&&list[focus].kind!=='tab'){} return}
    const b=list[focus],from=[b.x+b.w/2,b.y+b.h/2];const nb=best(list,from,dx,dy,focus);
    if(nb<0&&cookieTarget()){const g=CG();const tgt=[g.cx,g.cy];const v=[tgt[0]-from[0],tgt[1]-from[1]];if(v[0]*dx+v[1]*dy>0){focus=-2;cursor.x=clamp(cursor.x,-.8,.8);cursor.y=clamp(cursor.y,-.8,.8);return}}
    if(nb>=0)focus=nb}
  function best(list,from,dx,dy,skip){let bi=-1,bs=1e9;list.forEach((o,i)=>{if(i===skip)return;const c=[o.x+o.w/2,o.y+o.h/2],vx=c[0]-from[0],vy=c[1]-from[1];const along=vx*dx+vy*dy;if(along<=4)return;const perp=Math.abs(vx*dy-vy*dx);const sc=along+perp*2.2;if(sc<bs){bs=sc;bi=i}});
    if(cookieTarget()&&skip!==undefined){const g=CG();const vx=g.cx-from[0],vy=g.cy-from[1];const along=vx*dx+vy*dy;if(along>4){const sc=along-g.R*.6+Math.abs(vx*dy-vy*dx)*2.2;if(sc<bs)return -3}}return bi}
  api.key((e,down)=>{const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(k))return false;if(!down)return true;keyMode=true;
    if(k==='Enter'||k===' '){if(focus===-2){tapCookie(cursor.x,cursor.y,true);return true}if(focus>=0&&btns[focus]){press(btns[focus]);return true}if(step==='bake'){takeOut();return true}if(btns.length){focus=0}return true}
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];nav(d[0],d[1]);if(focus===-3){focus=-2}sfx.tick();return true});
  /* ---------- results ---------- */
  function finish(){if(fin)return;fin=true;const words={love:'Loved it!',meh:'Meh…',spit:'Spat it out!'};
    const cards=done.map((d,i)=>{const cv=document.createElement('canvas');cv.width=cv.height=200;const c2=cv.getContext('2d');drawCookie(c2,d.ck,98,94,86,T);const who=d.ck.baker>=0?NAMES[d.ck.baker]:`Cookie ${i+1}`;
      return`<div style="text-align:center;width:108px"><img alt="" src="${cv.toDataURL()}" style="width:100px;height:100px;display:block;margin:0 auto"><div style="font-size:13px;line-height:1.25"><b>${who}</b><br>${words[d.r]}</div></div>`}).join('');
    const best=done.filter(d=>d.r==='love').map(d=>d.ck.baker>=0?NAMES[d.ck.baker]:'cookie '+(done.indexOf(d)+1));
    api.end({stars:3,title:best.length?'Judge Juniper has spoken!':'Tough crowd!',text:`${best.length?`His favourite${best.length>1?'s':''}: <b>${best.join(' and ')}</b>!`:'He didn’t love any of them… bake another!'}<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:10px">${cards}</div>`})}
  /* ---------- judge lines ---------- */
  function feats(){const f=[];f.push(FLAV[ck.flav].short);if(ck.ice)f.push((COLS.find(c=>c.id===ck.ice.col)||{}).name+' icing');
    const used=new Set();ck.dec.forEach(d=>{if(d.k==='spr')used.add((SPR.find(o=>o.id===d.type)||{}).name);else if(d.k==='glit')used.add((GLIT.find(o=>o.id===d.type)||{}).name);else if(d.k==='item')used.add(([...CANDY,...FACE].find(o=>o.id===d.type)||{}).name);else if(d.k==='pipe')used.add('piping');else if(d.k==='dots')used.add('icing dots')});
    used.forEach(u=>u&&f.push(u));return f}
  function makeLine(r){const sh=shapeById(ck.shape).name,f=feats(),x=pick(f.length>1?f.slice(1):f),cnt=ck.dec.length;
    if(r==='love')return pick([`A ${sh} with ${x}?! MAGNIFICENT!`,`Ten out of ten! That ${x} is genius!`,`Best ${FLAV[ck.flav].short} in the North Pole!`,cnt>25?`So much going on and I LOVE ALL OF IT!`:`Simple, elegant… PERFECT!`]);
    if(r==='meh')return pick([`Hmm. A ${sh}. With ${x}. It’s… fine.`,`*chew chew*… I’ve had better ${x}.`,`Meh. My grandma’s ${sh} was crunchier.`]);
    return pick([`PTOOEY! Who puts ${x} on a ${sh}?!`,`BLEH! Too much ${x}!`,cnt===0?`PTOOEY! It’s naked!`:`Yuck! I wanted MORE ${x}!`])}
  /* ---------- painters ---------- */
  function kitchen(){const w=C.w,h=C.h,u=L.u;const cy=L.oy+(L.tall?CG().cy-CG().R*.55:300)*u;
    const wg=ctx.createLinearGradient(0,0,0,cy);wg.addColorStop(0,'#f3e6cf');wg.addColorStop(1,'#ead8b8');ctx.fillStyle=wg;ctx.fillRect(0,0,w,cy);
    const ts=46*u;ctx.strokeStyle='rgba(170,140,100,.35)';ctx.lineWidth=Math.max(1,1.5*u);for(let y=L.oy%ts;y<cy;y+=ts){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();const off=(Math.round((y-L.oy)/ts)%2)*ts/2;for(let x=(L.ox%ts)-ts+off;x<w;x+=ts){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+ts);ctx.stroke()}}
    ctx.fillStyle='rgba(90,140,190,.16)';for(let y=L.oy%ts+ts*.5;y<cy;y+=ts*2)for(let x=(L.ox%(ts*2))-ts*2+ts*.5;x<w;x+=ts*2){ctx.beginPath();ctx.moveTo(x,y-7*u);ctx.lineTo(x+7*u,y);ctx.lineTo(x,y+7*u);ctx.lineTo(x-7*u,y);ctx.fill()}
    // counter
    const cg=ctx.createLinearGradient(0,cy,0,h);cg.addColorStop(0,'#c98f58');cg.addColorStop(1,'#8a5a32');ctx.fillStyle=cg;ctx.fillRect(0,cy,w,h-cy);ctx.fillStyle='#e0aa70';ctx.fillRect(0,cy,w,6*u);ctx.fillStyle='rgba(60,30,10,.35)';ctx.fillRect(0,cy+6*u,w,3*u);
    ctx.strokeStyle='rgba(90,50,20,.18)';ctx.lineWidth=2*u;for(let i=0;i<14;i++){const y=cy+20*u+i*40*u;ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(w*.3,y+8*u,w*.6,y-8*u,w,y+4*u);ctx.stroke()}
    // string lights across the top
    ctx.strokeStyle='#2f4a2c';ctx.lineWidth=2*u;ctx.beginPath();const ly=L.oy+6*u;for(let x=0;x<=w;x+=8)ctx.lineTo(x,ly+Math.abs(Math.sin(x/(120*u)*PI))*18*u);ctx.stroke();
    for(let i=0,x=30*u;x<w;x+=60*u,i++){const y=ly+Math.abs(Math.sin(x/(120*u)*PI))*18*u+6*u,c=['#ff5a64','#ffd23f','#5ad1ff','#7dff8a'][i%4],tw=.6+.4*Math.sin(T*3+i);const g=ctx.createRadialGradient(x,y,0,x,y,16*u);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,255,255,0)');ctx.globalAlpha=.5*tw;ctx.fillStyle=g;ctx.fillRect(x-16*u,y-16*u,32*u,32*u);ctx.globalAlpha=1;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,4*u,6*u,0,0,TAU);ctx.fill()}
    // warm vignette
    const v=ctx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.3,w/2,h*.45,Math.max(w,h)*.8);v.addColorStop(0,'rgba(60,30,10,0)');v.addColorStop(1,'rgba(60,30,10,.25)');ctx.fillStyle=v;ctx.fillRect(0,0,w,h)}
  function shelfBits(){if(L.tall)return;const g=CG();ctx.save();
    // a little window with snow behind the cookie board (left)
    const wx=36,wy=92,ww=120,wh=150;ctx.save();rr(ctx,wx,wy,ww,wh,10);ctx.clip();const sg=ctx.createLinearGradient(0,wy,0,wy+wh);sg.addColorStop(0,'#203a72');sg.addColorStop(1,'#6a8cc6');ctx.fillStyle=sg;ctx.fillRect(wx,wy,ww,wh);ctx.fillStyle='#eef4fb';ctx.beginPath();ctx.ellipse(wx+ww/2,wy+wh,ww*.8,wh*.2,0,PI,0);ctx.fill();
    for(let i=0;i<18;i++){ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(wx+((i*37+T*10*(1+i%3))%ww),wy+((i*53+T*26*(1+(i%4)*.3))%wh),1.4+(i%3)*.6,0,TAU);ctx.fill()}ctx.restore();
    ctx.strokeStyle='#fffaf0';ctx.lineWidth=9;rr(ctx,wx,wy,ww,wh,10);ctx.stroke();ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.stroke();ctx.strokeStyle='rgba(90,60,30,.5)';ctx.lineWidth=2;rr(ctx,wx-5,wy-5,ww+10,wh+10,13);ctx.stroke();
    // shelf with jars on the right of the window
    ctx.fillStyle='#8a5a32';rr(ctx,430,150,170,12,4);ctx.fill();[['#f7e4ba','FLOUR',448,60],['#ffd6dc','',500,44],['#e8404a','',540,50]].forEach(([c,lab,x,hh],i)=>{ctx.fillStyle='rgba(220,235,245,.55)';rr(ctx,x,150-hh,i?34:44,hh,8);ctx.fill();ctx.strokeStyle='rgba(90,110,130,.5)';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=c;rr(ctx,x+4,150-hh*.75,(i?34:44)-8,hh*.7,6);ctx.fill();ctx.fillStyle='#8a5a32';rr(ctx,x-2,150-hh-8,(i?34:44)+4,10,4);ctx.fill();if(lab){ctx.fillStyle='#5a3a22';ctx.font=`600 10px ${FONT}`;ctx.textAlign='center';ctx.fillText(lab,x+22,150-hh*.4)}});
    ctx.restore()}
  function board(){const g=CG(),R=g.R;ctx.save();// parchment on a baking tray
    ctx.translate(g.cx,g.cy);ctx.rotate(-.03);ctx.fillStyle='rgba(50,25,8,.3)';rr(ctx,-R*1.18+8,-R*1.1+12,R*2.36,R*2.2,R*.12);ctx.fill();
    const tg=ctx.createLinearGradient(0,-R,0,R);tg.addColorStop(0,'#9aa1ab');tg.addColorStop(1,'#646b76');ctx.fillStyle=tg;rr(ctx,-R*1.18,-R*1.1,R*2.36,R*2.2,R*.12);ctx.fill();ctx.strokeStyle='#3e434c';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#f6ecd8';ctx.rotate(.05);rr(ctx,-R*1.06,-R*1.0,R*2.12,R*2.0,R*.04);ctx.fill();ctx.strokeStyle='rgba(160,130,90,.35)';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
  function doughSheet(a,k){const g=CG(),R=g.R,f=FLAV[ck.flav];ctx.save();ctx.globalAlpha=a;ctx.translate(g.cx,g.cy);const sw=R*2.05*k,sh=R*1.95*k;ctx.fillStyle=doughCol(f,.22);rr(ctx,-sw/2,-sh/2+6,sw,sh,R*.35);ctx.fill();const dg=ctx.createRadialGradient(-sw*.2,-sh*.25,0,0,0,sw*.7);dg.addColorStop(0,doughCol(f,0));dg.addColorStop(1,doughCol(f,.1));ctx.fillStyle=dg;rr(ctx,-sw/2,-sh/2,sw,sh,R*.35);ctx.fill();
    const rn=seeded(ck.seed);ctx.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<60;i++){ctx.beginPath();ctx.arc((rn()-.5)*sw*.9,(rn()-.5)*sh*.9,1+rn()*2,0,TAU);ctx.fill()}ctx.restore()}
  function rollingPin(x,y,R,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);const L2=R*1.5,r=R*.12;ctx.fillStyle='rgba(40,20,8,.3)';rr(ctx,-L2/2+6,-r+10,L2,r*2,r);ctx.fill();const g=ctx.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#f0c890');g.addColorStop(.5,'#d9a465');g.addColorStop(1,'#a8723c');ctx.fillStyle=g;rr(ctx,-L2/2,-r,L2,r*2,r*.4);ctx.fill();ctx.strokeStyle='#5a3418';ctx.lineWidth=2.5;ctx.stroke();
    for(const sd of[-1,1]){ctx.fillStyle='#a8723c';rr(ctx,sd>0?L2/2:-L2/2-R*.3,-r*.45,R*.3,r*.9,r*.45);ctx.fill();ctx.stroke()}ctx.restore()}
  function oven(){const g=CG(),R=g.R;const ow=L.tall?R*2.3:R*2.4,oh=ow*.86,ox=g.cx-ow/2,oy=g.cy-oh/2;ctx.save();
    ctx.fillStyle='rgba(50,25,8,.3)';rr(ctx,ox+10,oy+14,ow,oh,ow*.06);ctx.fill();const og=ctx.createLinearGradient(0,oy,0,oy+oh);og.addColorStop(0,'#e0574c');og.addColorStop(1,'#a82e2a');ctx.fillStyle=og;rr(ctx,ox,oy,ow,oh,ow*.06);ctx.fill();ctx.strokeStyle='#5a1814';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#f6ebd6';rr(ctx,ox+ow*.05,oy+ow*.04,ow*.9,oh*.16,ow*.03);ctx.fill();
    const v=bakeT>=0?ck.bake/1.2:bakeV;for(let i=0;i<3;i++){const kx=ox+ow*(.16+i*.13),ky=oy+ow*.04+oh*.08;ctx.fillStyle='#3b2414';ctx.beginPath();ctx.arc(kx,ky,oh*.045,0,TAU);ctx.fill();ctx.strokeStyle='#f6ebd6';ctx.lineWidth=2;ctx.beginPath();const a=i===0?v*5:i*1.3;ctx.moveTo(kx,ky);ctx.lineTo(kx+Math.cos(a)*oh*.035,ky+Math.sin(a)*oh*.035);ctx.stroke()}
    ctx.fillStyle='#2a1a12';rr(ctx,ox+ow*.56,oy+ow*.04+oh*.035,ow*.3,oh*.09,6);ctx.fill();ctx.fillStyle=bakeT<0&&st>.9?'#7dff8a':'#ffd23f';ctx.font=`600 ${oh*.06}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bakeT>=0?'DING!':st<.9?'PREHEAT':'350°',ox+ow*.71,oy+ow*.04+oh*.08);
    const gx=ox+ow*.1,gy=oy+oh*.3,gw=ow*.8,gh=oh*.58;ctx.fillStyle='#4a1c14';rr(ctx,gx-8,gy-8,gw+16,gh+16,ow*.04);ctx.fill();
    const heat=bakeT>=0?Math.max(0,1-bakeT*2):st<.9?0:.65+.25*Math.sin(T*6);const ig=ctx.createRadialGradient(gx+gw/2,gy+gh*.85,gw*.05,gx+gw/2,gy+gh*.6,gw*.7);ig.addColorStop(0,`rgba(255,${180-heat*50},70,${.3+heat*.6})`);ig.addColorStop(1,'rgba(40,14,8,.96)');ctx.fillStyle=ig;rr(ctx,gx,gy,gw,gh,ow*.03);ctx.fill();
    // cookie inside on a rack
    const slide=clamp(st/.8,0,1),out=bakeT>=0?easeOut(clamp(bakeT/.9,0,1)):0;const cr=gh*.36;const cx=gx+gw/2,cyI=lerp(gy-gh*1.1,gy+gh*.62-cr*.5,easeOut(slide));
    ctx.save();ctx.beginPath();ctx.rect(gx,st<.8?0:gy,gw,st<.8?gy+gh:gh);ctx.clip();if(out<.02){ck.bake=bakeT>=0?ck.bake:clamp(bakeV,0,1)*1.2;drawCookie(ctx,ck,cx,cyI,cr,T)}ctx.restore();
    ctx.strokeStyle='rgba(200,200,210,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy+gh*.78);ctx.lineTo(gx+gw,gy+gh*.78);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.1)';ctx.beginPath();ctx.moveTo(gx+gw*.1,gy);ctx.lineTo(gx+gw*.32,gy);ctx.lineTo(gx+gw*.16,gy+gh);ctx.lineTo(gx,gy+gh);ctx.fill();
    ctx.fillStyle='#e8e0d0';rr(ctx,gx+gw*.1,gy-oh*.06,gw*.8,oh*.035,oh*.02);ctx.fill();
    if(heat>.3)for(let i=0;i<3;i++){const tt=(T*.5+i/3)%1;ctx.strokeStyle=`rgba(255,240,220,${(1-tt)*.35})`;ctx.lineWidth=5;ctx.beginPath();const sx=gx+gw*(.35+i*.15);ctx.moveTo(sx,oy-tt*40);ctx.quadraticCurveTo(sx+10*Math.sin(tt*6),oy-tt*40-14,sx,oy-tt*40-28);ctx.stroke()}
    ctx.restore();
    if(out>=.02){const k=out;drawCookie(ctx,ck,lerp(cx,g.cx,k),lerp(cyI,g.cy,k),lerp(cr,g.R,k),T);if(k<1)for(let i=0;i<3;i++){const tt=(T*.8+i/3)%1;ctx.strokeStyle=`rgba(255,255,255,${(1-tt)*.5})`;ctx.lineWidth=6;ctx.beginPath();const sx=g.cx+(i-1)*g.R*.4;ctx.moveTo(sx,g.cy-g.R*.5-tt*60);ctx.quadraticCurveTo(sx+14*Math.sin(tt*6),g.cy-g.R*.5-tt*60-20,sx,g.cy-g.R*.5-tt*60-40);ctx.stroke()}}}
  function gauge(){const P=panel(),tall=L.tall,x=P.x+28,w=P.w-56,y=P.y+(tall?130:170),h=tall?46:42;ctx.save();
    const zones=[[0,.42,'#f6e2b8','Pale'],[.42,.64,'#f2b847','Golden!'],[.64,.85,'#c9783a','Crunchy'],[.85,1,'#6a3a1c','Toasty']];
    rr(ctx,x-4,y-4,w+8,h+8,h/2+4);ctx.fillStyle='#5a3a22';ctx.fill();ctx.save();rr(ctx,x,y,w,h,h/2);ctx.clip();zones.forEach(([a,b,c])=>{ctx.fillStyle=c;ctx.fillRect(x+a*w,y,(b-a)*w,h)});ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x,y,w,h*.35);ctx.restore();
    ctx.font=`600 ${tall?19:16}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='top';zones.forEach(([a,b,c,lab])=>{ctx.fillStyle=lab==='Golden!'?'#a8232f':'#5a3a22';ctx.fillText(lab,x+(a+b)/2*w,y+h+10)});
    const v=bakeT>=0?ck.bake/1.2:bakeV,nx=x+clamp(v,0,1)*w;ctx.fillStyle='#fff';ctx.strokeStyle='#3b2414';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(nx,y-6);ctx.lineTo(nx-12,y-26);ctx.lineTo(nx+12,y-26);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(nx,y-2);ctx.lineTo(nx,y+h+2);ctx.stroke();
    // star marker on golden
    ctx.fillStyle='#ffd23f';star5(ctx,x+.53*w,y-40,10);ctx.fill();ctx.strokeStyle='#8a5a08';ctx.lineWidth=1.5;ctx.stroke();
    ctx.restore();text(ctx,bakeT>=0?'':st<.9?'Into the oven…':'Watch the arrow…',P.x+P.w/2,y+h+(tall?70:66),tall?24:20,'#fff8e6','#5a3a22')}
  function panelCard(title){const P=panel();ctx.save();ctx.fillStyle='rgba(50,25,8,.28)';rr(ctx,P.x+6,P.y+10,P.w,P.h,22);ctx.fill();const g=ctx.createLinearGradient(0,P.y,0,P.y+P.h);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#f1e2c4');ctx.fillStyle=g;rr(ctx,P.x,P.y,P.w,P.h,22);ctx.fill();ctx.strokeStyle='#a8723c';ctx.lineWidth=3;ctx.stroke();
    ctx.setLineDash([8,7]);ctx.strokeStyle='rgba(168,35,47,.35)';ctx.lineWidth=2;rr(ctx,P.x+8,P.y+8,P.w-16,P.h-16,16);ctx.stroke();ctx.setLineDash([]);
    if(title){ctx.font=`600 ${L.tall?26:22}px ${FONT}`;ctx.fillStyle='#a8232f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,P.x+P.w/2,P.y+(L.tall?30:32))}ctx.restore()}
  function subTitle(t,y){const P=panel();ctx.font=`600 ${L.tall?22:18}px ${FONT}`;ctx.fillStyle='#5a3a22';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,P.x+P.w/2,y)}
  function tile(b,on,foc){ctx.save();ctx.fillStyle='rgba(90,50,20,.18)';rr(ctx,b.x+2,b.y+4,b.w,b.h,14);ctx.fill();ctx.fillStyle=on?'#fff3c8':'#fffdf7';rr(ctx,b.x,b.y,b.w,b.h,14);ctx.fill();ctx.lineWidth=on?4:2;ctx.strokeStyle=on?'#d8283a':'rgba(120,80,40,.4)';ctx.stroke();
    if(foc){ctx.lineWidth=4;ctx.strokeStyle='#2f6fd0';rr(ctx,b.x-5,b.y-5,b.w+10,b.h+10,18);ctx.stroke()}ctx.restore()}
  function pillBtn(b,foc){const go=b.kind==='go';ctx.save();ctx.fillStyle='rgba(60,25,8,.3)';rr(ctx,b.x+2,b.y+5,b.w,b.h,b.h/2);ctx.fill();const g=ctx.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,go?'#3fae67':'#fffaf0');g.addColorStop(1,go?'#217a44':'#e7d3a6');ctx.fillStyle=g;rr(ctx,b.x,b.y,b.w,b.h,b.h/2);ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=go?'#14512c':'rgba(90,50,20,.5)';ctx.stroke();
    if(foc){ctx.lineWidth=4;ctx.strokeStyle='#2f6fd0';rr(ctx,b.x-5,b.y-5,b.w+10,b.h+10,b.h/2+5);ctx.stroke()}ctx.font=`600 ${Math.min(b.h*.4,L.tall?27:22)}px ${FONT}`;ctx.fillStyle=go?'#fff':'#5a2a0c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.label,b.x+b.w/2,b.y+b.h/2+1,b.w-16);ctx.restore()}
  function iconIn(b,fn,scale=1){const s=Math.min(b.w,b.h)*.62*scale;ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2-(b.lab?8:0));ctx.scale(s,s);fn();ctx.restore()}
  function label(b,t,fs){ctx.font=`600 ${fs||(L.tall?15:13)}px ${FONT}`;ctx.fillStyle='#5a3a22';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,b.x+b.w/2,b.y+b.h-12,b.w-6)}
  function drawButtons(){btns.forEach((b,i)=>{const foc=keyMode&&focus===i;
    if(b.kind==='go'||b.kind==='ghost'){pillBtn(b,foc);return}
    if(b.kind==='name'){const on=baker===b.i;ctx.save();rr(ctx,b.x,b.y,b.w,b.h,b.h/2);ctx.fillStyle=on?'#a8232f':'#fffdf7';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=on?'#6d141c':'rgba(120,80,40,.45)';ctx.stroke();if(foc){ctx.lineWidth=4;ctx.strokeStyle='#2f6fd0';rr(ctx,b.x-4,b.y-4,b.w+8,b.h+8,b.h/2+4);ctx.stroke()}ctx.font=`600 ${L.tall?21:18}px ${FONT}`;ctx.fillStyle=on?'#fff':'#5a2a0c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(NAMES[b.i],b.x+b.w/2,b.y+b.h/2+1);ctx.restore();return}
    if(b.kind==='flav'){tile(b,false,foc);const f=FLAV[b.i];ctx.save();const cx=b.x+b.w/2,cy=b.y+b.h*.44,r=Math.min(b.w,b.h)*.32;
      ctx.fillStyle='#e8eef5';ctx.beginPath();ctx.ellipse(cx,cy+r*.35,r*1.15,r*.7,0,0,PI);ctx.fill();ctx.strokeStyle='#6a7a8c';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#c9d6e3';ctx.beginPath();ctx.ellipse(cx,cy+r*.35,r*1.15,r*.28,0,0,TAU);ctx.fill();ctx.stroke();
      const dg=ctx.createRadialGradient(cx-r*.3,cy-r*.1,0,cx,cy+r*.2,r);dg.addColorStop(0,doughCol(f,0));dg.addColorStop(1,doughCol(f,.25));ctx.fillStyle=dg;ctx.beginPath();ctx.ellipse(cx,cy+r*.18,r*.85,r*.55,0,PI,TAU);ctx.ellipse(cx,cy+r*.3,r*.9,r*.2,0,0,TAU);ctx.fill();if(b.i===2){ctx.fillStyle='#2a140a';[[-.3,0],[.2,-.15],[.4,.15],[-.05,.2]].forEach(([a,c])=>{ctx.beginPath();ctx.arc(cx+a*r,cy+c*r,r*.07,0,TAU);ctx.fill()})}
      ctx.restore();label(b,f.name,L.tall?17:15);return}
    if(b.kind==='cut'){tile(b,false,foc);const s=SHAPES[b.i],r=Math.min(b.w,b.h)*.32;cutterOutline(ctx,s.id,b.x+b.w/2,b.y+b.h*.44,r,1);label(b,s.name.replace('gingerbread ','').replace('classic ',''),L.tall?16:14);return}
    if(b.kind==='ice'){const on=b.col===iceSel&&(b.col?(ck.ice&&ck.ice.col===b.col):!ck.ice);tile(b,on,foc);const cx=b.x+b.w/2,cy=b.y+b.h*.43,r=Math.min(b.w,b.h)*.27;ctx.save();
      if(!b.col){ctx.fillStyle=doughCol(FLAV[ck.flav],ck.bake);ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.fill();ctx.strokeStyle='#8a5a32';ctx.lineWidth=2;ctx.stroke();label(b,'No icing')}
      else{const c=colOf(b.col);ctx.fillStyle=shade(c,-.25);ctx.beginPath();ctx.moveTo(cx-r*.8,cy-r);ctx.lineTo(cx+r*.8,cy-r);ctx.lineTo(cx+r*.95,cy+r*.9);ctx.lineTo(cx-r*.95,cy+r*.9);ctx.closePath();ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(cx,cy-r,r*.8,r*.3,0,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(cx-r*.6,cy-r*.6,r*.18,r*1.2);
        ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(cx+r*.5,cy-r*1.05);ctx.quadraticCurveTo(cx+r*.7,cy-r*.2,cx+r*.55,cy+r*.1);ctx.quadraticCurveTo(cx+r*.4,cy-r*.3,cx+r*.3,cy-r);ctx.fill();label(b,COLS.find(o=>o.id===b.col).name.split(' ').slice(-1)[0])}ctx.restore();return}
    if(b.kind==='tab'){const on=tab===b.tab;ctx.save();ctx.fillStyle=on?'#a8232f':'#fffdf7';rr(ctx,b.x,b.y,b.w,b.h,14);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=on?'#6d141c':'rgba(120,80,40,.4)';ctx.stroke();if(foc){ctx.lineWidth=4;ctx.strokeStyle='#2f6fd0';rr(ctx,b.x-4,b.y-4,b.w+8,b.h+8,18);ctx.stroke()}
      const ix=b.x+b.w/2,iy=b.y+b.h*.4,s=b.h*.28;ctx.translate(ix,iy);ctx.scale(s,s);
      if(b.tab==='pipe'){ctx.fillStyle=on?'#fff':'#f6a6c6';ctx.strokeStyle='#5a2a0c';ctx.lineWidth=.12;ctx.beginPath();ctx.moveTo(-.8,-.8);ctx.lineTo(.5,-.3);ctx.lineTo(.2,.3);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#c9ccd3';ctx.beginPath();ctx.moveTo(.35,0);ctx.lineTo(.9,.75);ctx.lineTo(.6,.05);ctx.fill()}
      else if(b.tab==='spr'){[[-.5,-.3,.6,'#e8404a'],[.1,-.5,-.4,'#f6c945'],[.5,.1,1,'#5aa8e0'],[-.2,.35,.2,'#3a9a5a'],[.3,.6,-.9,'#fffaf0']].forEach(([x,y,r,c])=>{ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.fillStyle=c;rr(ctx,-.28,-.09,.56,.18,.09);ctx.fill();ctx.restore()})}
      else if(b.tab==='candy')item(ctx,'mint',0,0,.75,0,null,T);
      else if(b.tab==='face')item(ctx,'googly',0,0,.85,0,null,T,1);
      else{ctx.fillStyle='#ffd23f';ctx.strokeStyle='#8a5a08';ctx.lineWidth=.08;ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(.2,-.2);ctx.lineTo(1,0);ctx.lineTo(.2,.2);ctx.lineTo(0,1);ctx.lineTo(-.2,.2);ctx.lineTo(-1,0);ctx.lineTo(-.2,-.2);ctx.closePath();ctx.fill();ctx.stroke()}
      ctx.restore();ctx.font=`600 ${L.tall?15:13}px ${FONT}`;ctx.fillStyle=on?'#fff':'#5a2a0c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(TABS.find(t=>t.id===b.tab).name,b.x+b.w/2,b.y+b.h-13,b.w-4);return}
    if(b.kind==='pcol'){const on=pipeCol===b.col;tile(b,on,foc);const c=colOf(b.col),cx=b.x+b.w/2,cy=b.y+b.h/2,r=Math.min(b.w,b.h)*.3;ctx.save();ctx.translate(cx,cy);ctx.rotate(-.5);
      ctx.fillStyle=c;ctx.strokeStyle=shade(c,-.45);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r*.7,-r*1.1);ctx.quadraticCurveTo(0,-r*1.35,r*.7,-r*1.1);ctx.lineTo(r*.16,r*.75);ctx.lineTo(-r*.16,r*.75);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#c9ccd3';ctx.beginPath();ctx.moveTo(-r*.16,r*.72);ctx.lineTo(r*.16,r*.72);ctx.lineTo(0,r*1.15);ctx.fill();ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(-r*.4,-r*.9,r*.15,r*1.1);ctx.restore();return}
    if(b.kind==='tip'){const on=tip===b.tip;ctx.save();rr(ctx,b.x,b.y,b.w,b.h,b.h/2);ctx.fillStyle=on?'#a8232f':'#fffdf7';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=on?'#6d141c':'rgba(120,80,40,.4)';ctx.stroke();if(foc){ctx.lineWidth=4;ctx.strokeStyle='#2f6fd0';rr(ctx,b.x-4,b.y-4,b.w+8,b.h+8,b.h/2+4);ctx.stroke()}
      const c=on?'#fff':colOf(pipeCol==='white'?'choc':pipeCol),lx=b.x+b.h*.45,ly=b.y+b.h/2;ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineCap='round';if(b.tip==='dots'){[0,1,2].forEach(i=>{ctx.beginPath();ctx.arc(lx+i*9-6,ly,4,0,TAU);ctx.fill()})}else{ctx.lineWidth=b.tip==='thin'?4:9;ctx.beginPath();ctx.moveTo(lx-12,ly+5);ctx.quadraticCurveTo(lx,ly-10,lx+12,ly+2);ctx.stroke()}
      ctx.font=`600 ${L.tall?19:16}px ${FONT}`;ctx.fillStyle=on?'#fff':'#5a2a0c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(TIPS.find(t=>t.id===b.tip).name,b.x+b.w/2+12,b.y+b.h/2+1);ctx.restore();return}
    if(b.kind==='tool'){const on=sel[tab]===b.tool;tile(b,on,foc);const list=tab==='spr'?SPR:tab==='candy'?CANDY:tab==='face'?FACE:GLIT;const it=list.find(o=>o.id===b.tool);ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h*.42);const Q=Math.min(b.w,b.h)*1.25;ctx.scale(Q,Q);
      if(tab==='spr'){const rn=seeded(b.tool.length*31+7);const k=b.tool.includes('sugar')?26:b.tool==='nonpareil'?16:b.tool==='jimmies'?9:6;for(let i=0;i<k;i++){const a=rn()*TAU,r=Math.sqrt(rn())*.2;sprinkle(ctx,b.tool,Math.cos(a)*r,Math.sin(a)*r*.8,rn()*6,b.tool==='jimmies'||b.tool==='nonpareil'?SPRC[i%SPRC.length]:b.tool==='stars'?['#ffd84a','#fff6d0'][i%2]:b.tool==='hearts'?['#e8404a','#f49ab8'][i%2]:b.tool==='redsugar'?['#d8313f','#ff5a64'][i%2]:['#2f9a57','#5cc77f'][i%2],T)}}
      else if(tab==='glit'){const g=GLIT.find(o=>o.id===b.tool);drawDec(ctx,{k:'glit',type:b.tool,items:Array.from({length:12},(_,i)=>{const rn=seeded(i*13+b.tool.length);return[(rn()-.5)*.36,(rn()-.5)*.3,rn(),i%2]})},T);ctx.fillStyle=g.c[0];ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(0,0,.16,0,TAU);ctx.fill();ctx.globalAlpha=1}
      else{const big={smile:.15,cheek:.18,hat:.16,bowtie:.15,holly:.14,cane:.12}[b.tool]||.13;item(ctx,b.tool,0,0,big,0,b.tool==='button'?'#e8404a':b.tool==='gumdrop'?'#3a9a5a':null,T,0);if(b.tool==='dot'){item(ctx,'dot',-.1,0,.12,0);item(ctx,'dot',.1,0,.12,0)}}
      ctx.restore();label(b,it.name.replace('a ','').replace('rainbow sprinkles','rainbow').replace('hundreds and thousands','tiny dots').replace(' sprinkles','').replace('sparkle sugar','sugar'));return}});}
  function stepper(){const n6=STEPS.length,cur=STEPS.findIndex(s=>s[0]===step),W=L.W,y=L.tall?44:40,sp=Math.min(130,(W-60)/n6),x0=W/2-sp*(n6-1)/2;ctx.save();
    ctx.strokeStyle='rgba(90,50,20,.35)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+sp*(n6-1),y);ctx.stroke();ctx.strokeStyle='#a8232f';ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+sp*Math.max(0,cur),y);ctx.stroke();
    STEPS.forEach(([id,name],i)=>{const x=x0+i*sp,on=i===cur,dn=i<cur,r=on?17:13;ctx.fillStyle=on?'#a8232f':dn?'#d9a465':'#fffaf0';ctx.strokeStyle='#5a2a0c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();
      ctx.fillStyle=on||dn?'#fff':'#5a2a0c';ctx.font=`600 ${on?17:13}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(dn?'✓':String(i+1),x,y+1);
      ctx.font=`600 ${L.tall?14:13}px ${FONT}`;ctx.fillStyle=on?'#a8232f':'#6a4a2a';ctx.fillText(name,x,y+(L.tall?30:28))});
    ctx.restore()}
  function bakerTag(){const who=ck&&ck.baker>=0?NAMES[ck.baker]+'’s cookie':`Cookie ${n}`;const g=CG();ctx.save();ctx.font=`600 ${L.tall?22:18}px ${FONT}`;const w=ctx.measureText(who).width+30,x=L.tall?g.cx-w/2:24,y=L.tall?g.cy-g.R*1.12-10:L.H-46;
    ctx.translate(x+w/2,y+16);ctx.rotate(-.04);ctx.fillStyle='#fffaf0';rr(ctx,-w/2,-16,w,32,6);ctx.fill();ctx.strokeStyle='#a8723c';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#a8232f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(who,0,1);ctx.restore()}
  /* judge scene */
  const judgeGeo=()=>L.tall?{dx:320,dy:L.H*.36,s:150,ty:L.H*.56,px:320,py:L.H*.56+(L.H-L.H*.56-110)*.42,pr:118}:{dx:500,dy:250,s:112,ty:410,px:500,py:452,pr:92};
  function judgeRoom(){const w=C.w,h=C.h,u=L.u,g=judgeGeo();const ty=L.oy+g.ty*u;
    const wg=ctx.createLinearGradient(0,0,0,ty);wg.addColorStop(0,'#4a1a26');wg.addColorStop(1,'#7a2a36');ctx.fillStyle=wg;ctx.fillRect(0,0,w,ty);
    ctx.fillStyle='rgba(255,210,140,.07)';for(let x=(L.ox%(60*u))-60*u;x<w;x+=60*u)ctx.fillRect(x,0,26*u,ty);
    const sp=ctx.createRadialGradient(L.ox+g.dx*u,L.oy+(g.dy-40)*u,0,L.ox+g.dx*u,L.oy+(g.dy-40)*u,420*u);sp.addColorStop(0,'rgba(255,230,170,.42)');sp.addColorStop(1,'rgba(255,230,170,0)');ctx.fillStyle=sp;ctx.fillRect(0,0,w,h);
    // curtains
    for(const sd of[-1,1]){const cx=sd<0?0:w;const cw=Math.min(w*.16,170*u);const g2=ctx.createLinearGradient(cx,0,cx-sd*cw,0);g2.addColorStop(0,'#5e0e18');g2.addColorStop(1,'#b8202e');ctx.fillStyle=g2;ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx-sd*cw,0);ctx.quadraticCurveTo(cx-sd*cw*.6,ty*.5,cx-sd*cw*.9,ty);ctx.lineTo(cx,ty);ctx.fill();ctx.strokeStyle='rgba(40,0,6,.35)';ctx.lineWidth=3*u;for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo(cx-sd*cw*k/4,0);ctx.quadraticCurveTo(cx-sd*cw*k/4*.7,ty*.5,cx-sd*cw*k/4*.95,ty);ctx.stroke()}}
    // table
    const tg=ctx.createLinearGradient(0,ty,0,h);tg.addColorStop(0,'#fffaf0');tg.addColorStop(1,'#e6d6b8');ctx.fillStyle=tg;ctx.fillRect(0,ty,w,h-ty);ctx.fillStyle='#a8232f';ctx.fillRect(0,ty,w,10*u);ctx.fillStyle='#f2c14e';ctx.fillRect(0,ty+10*u,w,4*u);
    ctx.strokeStyle='rgba(150,120,80,.25)';ctx.lineWidth=2*u;for(let x=(L.ox%(80*u));x<w;x+=80*u){ctx.beginPath();ctx.moveTo(x,ty+14*u);ctx.quadraticCurveTo(x+20*u,(ty+h)/2,x,h);ctx.stroke()}}
  function judgeScene(dt){const g=judgeGeo(),s=g.s;
    // banner sign
    ctx.save();const bw=L.tall?440:250,bx=L.tall?g.dx-bw/2:g.dx-s*1.6-bw-30,by=L.tall?g.dy-s*2.35:120;ctx.fillStyle='rgba(0,0,0,.25)';rr(ctx,bx+4,by+6,bw,54,12);ctx.fill();const sg=ctx.createLinearGradient(0,by,0,by+54);sg.addColorStop(0,'#ffe08a');sg.addColorStop(1,'#d9a032');ctx.fillStyle=sg;rr(ctx,bx,by,bw,54,12);ctx.fill();ctx.strokeStyle='#6d4a10';ctx.lineWidth=3;ctx.stroke();
    ctx.font=`600 ${L.tall?30:24}px ${FONT}`;ctx.fillStyle='#6d141c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★ Judge Juniper ★',bx+bw/2,by+28);ctx.restore();
    // body behind table
    ctx.save();ctx.fillStyle='#80502c';ctx.strokeStyle='#3b2414';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(g.dx-s*1.15,g.ty+6);ctx.quadraticCurveTo(g.dx-s*1.2,g.dy+s*.75,g.dx-s*.4,g.dy+s*.7);ctx.lineTo(g.dx+s*.4,g.dy+s*.7);ctx.quadraticCurveTo(g.dx+s*1.2,g.dy+s*.75,g.dx+s*1.15,g.ty+6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#e9c79c';ctx.beginPath();ctx.ellipse(g.dx,g.ty-s*.05,s*.45,s*.5,0,PI,TAU);ctx.fill();
    // napkin + bow tie
    ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.moveTo(g.dx-s*.42,g.dy+s*.85);ctx.lineTo(g.dx+s*.42,g.dy+s*.85);ctx.lineTo(g.dx,g.ty+4);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(120,100,80,.5)';ctx.lineWidth=2;ctx.stroke();item(ctx,'bowtie',g.dx,g.dy+s*.86,s*.3,0,'#d8283a',T);ctx.restore();
    // reaction state
    let e={eyes:'open',mouth:'smile',blink:(T%3.6)<.12,look:0};let kx=g.px,ky=g.py,kr=g.pr,show=true;
    if(fed<0){e.eyes='wide';e.mouth=Math.sin(T*3)>.5?'open':'smile';e.bob=Math.sin(T*2)*.02;e.look=Math.sin(T*1.3)}
    else{fed+=dt;const f=fed;
      if(f<.8){const k=ease(f/.8);ky=lerp(g.py,g.dy+s*.45,k);kr=lerp(g.pr,s*.3,k);kx=g.px;e.mouth='open';e.eyes='wide';e.bob=-.04*k}
      else if(f<2.2){show=false;if(f-dt<.8){if(!(window.SFXB&&SFXB.play('14G')))T2(180,0,.1,.06,'square');crumbs(g.dx,g.dy+s*.55,14)}e.mouth='munch';e.chew=Math.abs(Math.sin(f*9));e.eyes=f<1.5?'closed':'open';e.look=f<1.5?0:Math.sin(f*5);if(Math.floor(f*4.5)!==Math.floor((f-dt)*4.5))T2(200+R()*60,0,.06,.04,'square')}
      else{show=false;if(!react){react=nextReact();line=makeLine(react);done.push({ck,r:react});
          if(react==='love'){if(!(window.SFXB&&SFXB.play('14H')))sfx.win()}else if(react==='meh'){if(!(window.SFXB&&SFXB.play('14I'))){T2(330,0,.3,.05,'triangle');T2(294,.28,.4,.05,'triangle')}}}
        const r=f-2.2;
        if(react==='love'){e.eyes='heart';e.mouth='grin';e.blush=1;e.bob=-Math.abs(Math.sin(r*7))*.1;e.ear=Math.sin(r*14)*.25;if(Math.floor(r*5)!==Math.floor((r-dt)*5))parts.push({x:g.dx+rnd(-s*.9,s*.9),y:g.dy-s*.3,vx:rnd(-20,20),vy:-rnd(40,90),life:2,kind:'heart',r:rnd(.8,1.3)})}
        else if(react==='meh'){e.eyes='half';e.mouth=r<1.6?'munch':'flat';e.chew=Math.abs(Math.sin(r*3));e.earL=.6;e.brow=-1;e.tilt=Math.sin(r*1.2)*.05}
        else{if(r<.45){e.puff=r/.45;e.eyes='squeeze';e.mouth='pucker'}else{if(r-dt<.45){if(!(window.SFXB&&SFXB.play('14J'))){sfx.bad();T2(150,0,.25,.06,'sawtooth');noise(.3,.08,'bandpass',900);}for(let i=0;i<12;i++){const sd=i%2?1:-1;parts.push({x:g.dx+sd*s*.1,y:g.dy+s*.55,vx:sd*rnd(120,320),vy:-rnd(60,220),life:1.8,kind:'chunk',col:doughCol(FLAV[ck.flav],ck.bake),r:rnd(.7,1.4),rot:R()*6,vr:rnd(-8,8)})}}e.eyes='squeeze';e.mouth='bleh';e.tilt=r<1.6?Math.sin(r*22)*.1*(1.6-r):0;e.brow=1}}}}
    reindeer(ctx,g.dx,g.dy,s,e,T);
    // plate + cookie on the table
    ctx.save();ctx.fillStyle='rgba(60,30,10,.2)';ctx.beginPath();ctx.ellipse(g.px+6,g.py+g.pr*.55,g.pr*1.35,g.pr*.42,0,0,TAU);ctx.fill();const pg=ctx.createRadialGradient(g.px,g.py+g.pr*.4,0,g.px,g.py+g.pr*.4,g.pr*1.4);pg.addColorStop(0,'#ffffff');pg.addColorStop(1,'#d9dee6');ctx.fillStyle=pg;ctx.beginPath();ctx.ellipse(g.px,g.py+g.pr*.42,g.pr*1.35,g.pr*.42,0,0,TAU);ctx.fill();ctx.strokeStyle='#8a96a8';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle='#d8283a';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(g.px,g.py+g.pr*.42,g.pr*1.18,g.pr*.34,0,0,TAU);ctx.stroke();ctx.restore();
    if(show)drawCookie(ctx,ck,kx,ky,kr,T);
    // name card
    if(ck.baker>=0){ctx.save();ctx.translate(g.px+g.pr*1.75,g.py+g.pr*.25);ctx.rotate(.06);ctx.fillStyle='#fffaf0';rr(ctx,-60,-22,120,44,6);ctx.fill();ctx.strokeStyle='#a8723c';ctx.lineWidth=2;ctx.stroke();ctx.font=`600 20px ${FONT}`;ctx.fillStyle='#a8232f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(NAMES[ck.baker],0,1);ctx.restore()}
    if(react&&fed>2.4){const r=fed-2.4,a=Math.min(1,r*3);bubble(ctx,L.tall?g.dx-s*.95:g.dx+s*.75,g.dy-s*(L.tall?.95:.6),line,L.tall?25:22,a,1,L.tall?370:300);
      const big={love:['LOVED IT!','#ffe27a'],meh:['Meh…','#fff3c4'],spit:['PTOOEY!','#ffd0c8']}[react];const k=Math.min(1,r*4);ctx.save();ctx.translate(g.dx,L.tall?g.ty-24:g.ty-20);ctx.rotate(-.05);ctx.scale(.5+.5*k,.5+.5*k);text(ctx,big[0],0,0,L.tall?54:46,big[1],'#4a1a10');ctx.restore()}}
  function crumbs(x,y,k){for(let i=0;i<k;i++)parts.push({x,y,vx:rnd(-120,120),vy:-rnd(30,160),life:1.1,kind:'chunk',col:doughCol(FLAV[ck.flav],ck.bake),r:rnd(.4,.8),rot:R()*6,vr:rnd(-8,8)})}
  function drawParts(dt){parts=parts.filter(p=>(p.life-=dt)>0);parts.forEach(p=>{if(p.kind==='heart'){p.vy-=10*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.save();ctx.globalAlpha=Math.min(1,p.life);heartPath(ctx,p.x,p.y,12*p.r);ctx.fillStyle='#e0303f';ctx.fill();ctx.strokeStyle='#7a1018';ctx.lineWidth=2;ctx.stroke();ctx.restore();return}
    p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const cs=9*p.r;ctx.save();ctx.globalAlpha=Math.min(1,p.life*1.5);ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.strokeStyle='rgba(90,45,15,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-cs,-cs*.6);ctx.lineTo(cs*.8,-cs);ctx.lineTo(cs,cs*.7);ctx.lineTo(-cs*.5,cs);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()})}
  /* ---------- frame ---------- */
  L.fit();C.onfit=()=>{L.fit()};
  window.__d22={get:()=>({step,st,n,ck,tab,btns:btns.map(b=>({id:b.id,x:b.x,y:b.y,w:b.w,h:b.h})),cg:CG(),S:(()=>{const r=C.c.getBoundingClientRect(),k=r.width/C.w;return[r.left,r.top,k,L.ox,L.oy,L.u]})(),react,fed,done:done.length})};
  api.loop(dt=>{T+=dt;st+=dt;const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);btns=buttons();
    // timers
    if(step==='cut'&&cutT>=0){cutT+=dt;if(cutT-dt<.36&&cutT>=.36){if(!(window.SFXB&&SFXB.play('14B'))){T2(180,0,.12,.08,'square');noise(.15,.07,'lowpass',400);}ck.shape=cutShape}if(cutT>1.2){cutT=-1;go('bake');bakeV=0;bakeT=-1}}
    if(step==='bake'){if(bakeT<0&&st>.9){bakeV+=dt/5.2;if(Math.floor(bakeV*10)!==Math.floor((bakeV-dt/5.2)*10))sfx.tick();if(bakeV>=1){bakeV=1;takeOut()}}if(bakeT>=0){bakeT+=dt;if(bakeT>1.3){go('ice');say('Pick an icing colour!',2)}}}
    if(ck&&ck.ice&&ck.ice.k<1){ck.ice.k=Math.min(1,ck.ice.k+dt/.75)}
    if(step==='judge'){judgeRoom()}else{kitchen()}
    ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.u,L.u);
    const g=CG();
    if(step!=='judge'){board();
      if(step==='dough'){rollingPin(g.cx+g.R*.05,g.cy+g.R*.15,g.R,-.25);ctx.save();ctx.fillStyle='rgba(255,255,255,.7)';const rn=seeded(5);for(let i=0;i<80;i++){ctx.beginPath();ctx.arc(g.cx+(rn()-.5)*g.R*1.6,g.cy+(rn()-.5)*g.R*1.5,1+rn()*2.5,0,TAU);ctx.fill()}ctx.restore();
        text(ctx,n===1?'Take turns: one cookie each!':`Baker number ${n}!`,g.cx,g.cy-g.R*.55,L.tall?32:28,'#fff8e6','#5a3a22')}
      else if(step==='cut'){const k=clamp(st/1.1,0,1);if(cutT<0||cutT<.9)doughSheet(cutT>=.55?clamp(1-(cutT-.55)/.35,0,1):1,lerp(.35,1,easeOut(k)));
        if(st<1.1){const px=lerp(g.cx-g.R*.9,g.cx+g.R*.9,(Math.sin(st/1.1*PI*2.5-PI/2)+1)/2);rollingPin(px,g.cy,g.R*1.2,PI/2+.08);if(Math.floor(st*6)!==Math.floor((st-dt)*6))noise(.12,.03,'lowpass',300)}
        if(ck.shape){ck.bake=0;drawCookie(ctx,ck,g.cx,g.cy,g.R*.9,T,{flat:cutT>=0&&cutT<.9})}
        if(cutT>=0){const a=cutT<.36?easeOut(cutT/.36):cutT<.6?1:clamp(1-(cutT-.6)/.4,0,1),sc=cutT<.36?lerp(1.35,1,easeOut(cutT/.36)):cutT<.6?1:lerp(1,1.15,(cutT-.6)/.4),dy=cutT<.6?0:-(cutT-.6)*g.R*.9;cutterOutline(ctx,cutShape,g.cx,g.cy+dy,g.R*.9*sc,a)}}
      else if(step==='bake'){oven()}
      else if(step==='ice'||step==='deco'){const pop=clamp(st*3,0,1);drawCookie(ctx,ck,g.cx,g.cy,g.R*(step==='ice'?lerp(.9,1,easeOut(pop)):1),T,{cursor:keyMode&&focus===-2?[cursor.x,cursor.y,true,!!pen]:null});
        if(step==='deco'&&st<4&&!ck.dec.length){const a=clamp(4-st,0,1)*Math.max(0,Math.sin(st*3));ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.strokeStyle='#3b2414';ctx.lineWidth=2;const hx=g.cx-g.R*.4+((st*.7)%1)*g.R*.8,hy=g.cy+Math.sin(st*4)*g.R*.1;ctx.beginPath();ctx.arc(hx,hy,14,0,TAU);ctx.fill();ctx.stroke();ctx.restore()}}
      if(step!=='dough')bakerTag();
      // the panel
      const titles={dough:'Who’s baking?',cut:'Pick a cookie cutter',bake:'Take it out when it’s golden!',ice:'Flood it with icing',deco:''};
      panelCard(titles[step]);
      if(step==='dough'){const P=panel();const cols=L.tall?4:3,rows=Math.ceil(NAMES.length/cols);subTitle('Pick your dough',P.y+(L.tall?56:58)+rows*((L.tall?50:46)+8)+(L.tall?20:18))}
      if(step==='cut'&&(cutT>=0||st<=1.2)){subTitle(cutT>=0?'Press!':'Rolling it out…',panel().y+panel().h/2)}
      if(step==='bake')gauge();
      if(step==='ice'&&!ck.ice&&st<3){}
      if(step==='deco'){const P=panel();const ttl={pipe:'Drag to pipe icing',spr:'Drag to shake sprinkles',candy:'Tap to place candy',face:'Tap to give it a face',glit:'Drag to add sparkle'}[tab];ctx.font=`600 ${L.tall?22:19}px ${FONT}`;ctx.fillStyle='#a8232f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ttl,P.x+P.w/2,P.y+(L.tall?28:30))}
      drawButtons();stepper()}
    else{judgeScene(dt);drawButtons()}
    drawParts(dt);
    if(hintT>0&&hint){hintT-=dt;const a=Math.min(1,hintT*2);ctx.save();ctx.globalAlpha=a;const y=step==='judge'?0:L.tall?panel().y-22:L.H-22;if(step!=='judge')text(ctx,hint,L.tall?320:g.cx,y,L.tall?26:22,'#fff8e6','#5a3a22');ctx.restore()}
    ctx.restore();
    api.score(step==='judge'?(react?{love:'He loved it!',meh:'Meh…',spit:'PTOOEY!'}[react]:'Judging time'):ck&&ck.baker>=0?`${NAMES[ck.baker]} is baking`:`Cookie ${n}`)});
 }};
})();
