/* Family character kit for the advent village.
   FAMILY.use(ctx) once per frame (or whenever the canvas changes), then:
     FAMILY.drawPerson(FAMILY.byId.jasper, x, groundY, heightPx, t, opts)   front view, storybook proportions
       opts: {walk, pose:'stand'|'skate'|'spin'|'throw'|'hit'|'cry'|'upset'|'scoop'|'fall'|'lie'|'sit'|'hang', k:0..1 progress (hang: knee tuck), face:1|-1, skates, noBall, noShadow, expr, knock:0..1 head snapped back, bend:0..1 + holdBall for scoop, ballScale, drop for fall, arms:'swing' for skate}
       returns {hand, handL, head, grip (between both hands, for 'hang' handles), top}
     FAMILY.drawDog(x, groundY, shoulderPx, t, walk)      Willow
     FAMILY.drawDragon(x, groundY, lengthPx, t)            Fiero
     FAMILY.profileHead(ctx, id, centre, u, angle, P)     side-view head for the existing side rigs (roof gag, dog chase)
     FAMILY.palette(id)                                    outfit colours mapped to those rigs' palette keys */
(function(){
let c=null;
const INK='#3b2a20';let LW=1.4,LITE=false,FORCE_LITE=false; // LITE: small on-screen figures skip the clipped wash + rim (they're invisible at that size and cost most of the frame)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return`rgb(${r|0},${g|0},${b|0})`}
/* watercolour fill: flat wash, light-to-shade gradient, pooled rim, ink line (same recipe as the village dog scene) */
function wc(p,col,o={}){c.fillStyle=col;c.fill(p);if(LITE){if(o.ink!==false){c.strokeStyle=INK;c.lineWidth=(o.lw||1)*LW;c.lineJoin='round';c.lineCap='round';c.stroke(p)}return}c.save();c.clip(p);
  if(o.g){const[x0,y0,x1,y1]=o.g;const gr=c.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,248,235,.38)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,o.dark||'rgba(40,30,70,.3)');c.fillStyle=gr;c.fill(p)} /* fill the path, not a giant rect under the clip: same pixels, ~4x cheaper */
  if(o.tex)o.tex();
  c.strokeStyle=shade(col,-.4);c.globalAlpha=.35;c.lineWidth=LW*1.8;c.stroke(p);c.globalAlpha=1;c.restore();
  if(o.ink!==false){c.strokeStyle=INK;c.lineWidth=(o.lw||1)*LW;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,6.283);return p};
const ell=(x,y,rx,ry,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,6.283);return p};
function curly(cx,cy,rx,ry,r0,n,b){const p=new Path2D();const cs=Math.cos(r0),sn=Math.sin(r0);
  for(let i=0;i<=n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,am=(a0+a1)/2;const P=a=>{const x=Math.cos(a)*rx,y=Math.sin(a)*ry;return[cx+x*cs-y*sn,cy+x*sn+y*cs]};
    const[x0,y0]=P(a0),[x1,y1]=P(a1),[xm,ym]=P(am);const nx=xm-cx,ny=ym-cy,L=Math.hypot(nx,ny)||1;
    if(i===0)p.moveTo(x0,y0);if(i<n)p.quadraticCurveTo(xm+nx/L*b*2.2,ym+ny/L*b*2.2,x1,y1)}p.closePath();return p}
function ik(ax,ay,bx,by,l1,l2,sg){const dx=bx-ax,dy=by-ay;const d=clamp(Math.hypot(dx,dy),Math.abs(l1-l2)+.01,l1+l2-.01);
  const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx)+a*sg;return[ax+Math.cos(b)*l1,ay+Math.sin(b)*l1]}
function reach(s,t,len){const dx=t[0]-s[0],dy=t[1]-s[1],d=Math.hypot(dx,dy);if(d<=len)return t;return[s[0]+dx/d*len,s[1]+dy/d*len]}
function limbPath(pts,w0,w1){const L=[],R=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const w=lerp(w0,w1,i/(pts.length-1))/2;L.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);R.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w])}
  const p=new Path2D();p.moveTo(...L[0]);for(let i=1;i<L.length;i++)p.lineTo(...L[i]);const e=pts[pts.length-1];
  p.arc(e[0],e[1],w1/2,Math.atan2(L[L.length-1][1]-e[1],L[L.length-1][0]-e[0]),Math.atan2(R[R.length-1][1]-e[1],R[R.length-1][0]-e[0]),true);
  for(let i=R.length-1;i>=0;i--)p.lineTo(...R[i]);p.arc(pts[0][0],pts[0][1],w0/2,Math.atan2(R[0][1]-pts[0][1],R[0][0]-pts[0][0]),Math.atan2(L[0][1]-pts[0][1],L[0][0]-pts[0][0]),true);p.closePath();return p}
function limb(pts,w0,w1,col,o){const p=limbPath(pts,w0,w1);wc(p,col,o||{g:[pts[0][0]-w0,pts[0][1],pts[0][0]+w0,pts[0][1]]});return p}
/* path from commands in local units through a transform */
function pth(T,cmds){const p=new Path2D();for(const k of cmds){const op=k[0],v=k.slice(1),q=[];for(let i=0;i<v.length;i+=2)q.push(...T(v[i],v[i+1]));
  if(op==='M')p.moveTo(...q);else if(op==='L')p.lineTo(...q);else if(op==='Q')p.quadraticCurveTo(...q);else if(op==='C')p.bezierCurveTo(...q);else if(op==='Z')p.closePath()}return p}
function strokes(T,list,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';for(const s of list){c.beginPath();c.moveTo(...T(s[0],s[1]));if(s.length===6)c.quadraticCurveTo(...T(s[2],s[3]),...T(s[4],s[5]));else c.lineTo(...T(s[2],s[3]));c.stroke()}}

/* ================= the family (from the beach photo) =================
   heights are relative to Dad; heads = body height in head-lengths (adults ~7, the youngest ~6) */
const FAM=[
 {id:'kevin',label:'Kevin',ht:1.00,heads:3.5,sw:.1,hw:.075,ww:.11,hem:.43,hemW:.115,skin:'#e6b48e',jaw:.86,eye:'#5b6f86',
  hair:{style:'short',col:'#8b7b6a',hi:'#c9c1b5'},mustache:'#7a6a5a',brow:'#7a6a58',coat:'#6d5f91',coatStyle:'quilt',trou:'#7c7b78',shoe:'#5a3d26',
  collar:'#ede4f2',age:'dad',turn:.25,legW:.088},
 {id:'cali',label:'Cali',ht:.92,heads:3.5,sw:.084,hw:.085,ww:.082,hem:.3,hemW:.135,skin:'#e8b590',jaw:.78,eye:'#5a4232',
  hair:{style:'shoulder',col:'#6e4b32',hi:'#b98a5e'},brow:'#5a3d28',coat:'#ece2cc',coatStyle:'long',trou:'#e3d6ba',trouWide:true,shoe:'#f1ede4',
  scarf:{col:'#f2ead8',stripe:'#6b5a48'},age:'mom',turn:.45,legW:.1,lips:'#c0645a'},
 {id:'jasper',label:'Jasper',hk:[.9,.84],ht:.97,heads:3.35,sw:.094,hw:.07,ww:.1,hem:.45,hemW:.108,skin:'#e9b48a',jaw:.84,eye:'#5c7890',
  hair:{style:'tousled',col:'#b89058',hi:'#ead09a'},brow:'#9a7646',coat:'#ecebe5',coatStyle:'puffer',print:'#55607a',trou:'#bca37a',shoe:'#e8e8e4',
  age:'teen',turn:0,legW:.085,football:true},
 {id:'hudson',label:'Hudson',hk:[.84,.6],ht:1.04,heads:3.45,sw:.092,hw:.068,ww:.095,hem:.45,hemW:.1,skin:'#ebbd98',jaw:.8,eye:'#54402e',
  hair:{style:'messy',col:'#5e4029',hi:'#a8804f'},brow:'#4a3220',coat:'#d9c7a4',coatStyle:'jacket',trou:'#4b4c55',shoe:'#3a3a40',collar:'#f6f2ea',
  age:'teen',turn:-.1,legW:.08},
 {id:'sterling',label:'Sterling',ht:.87,heads:3.2,sw:.086,hw:.066,ww:.092,hem:.46,hemW:.1,skin:'#e4ae84',jaw:.84,eye:'#4a3626',
  hair:{style:'thick',col:'#3b2717',hi:'#6e4c30'},brow:'#3b2717',coat:'#b3cfe2',coatStyle:'floral',print:'#3c5a78',trou:'#c6b088',shoe:'#4a4f5a',
  age:'teen',turn:.35,legW:.08},
 {id:'mattia',label:'Mattia',ht:.95,heads:3.3,sw:.08,hw:.075,ww:.078,hem:.47,hemW:.1,skin:'#ecbf9c',jaw:.76,eye:'#5f7c98',
  hair:{style:'long',col:'#d2ae6e',hi:'#f3dca6'},brow:'#a8844e',coat:'#93b3da',coatStyle:'smock',skirt:'#f4f1ea',trou:'#f4f1ea',shoe:'#c9b7a0',
  age:'girl',turn:.1,legW:.075,lips:'#d27a72'},
 {id:'bowen',label:'Bowen',hk:[.93,.84],ht:.79,heads:3.0,sw:.084,hw:.065,ww:.095,hem:.46,hemW:.1,skin:'#ebbd98',jaw:.88,eye:'#5b7186',
  hair:{style:'side',col:'#9a744a',hi:'#d1aa74'},brow:'#856240',coat:'#bcd4ef',coatStyle:'gingham',print:'#7f9fc9',trou:'#2b3653',shoe:'#f6f6f2',
  age:'kid',turn:-.4,legW:.085}
,
 {id:'papa',label:'Papa',ht:.97,heads:3.5,sw:.098,hw:.074,ww:.106,hem:.43,hemW:.112,skin:'#e8b392',jaw:.84,eye:'#5d6c7c',
  hair:{style:'short',col:'#a8a49e',hi:'#e6e3dd'},brow:'#8e8a84',coat:'#34405a',coatStyle:'jacket',trou:'#2f3a52',shoe:'#3a2a20',
  collar:'#fbfaf6',shirt:'#fbfaf6',glasses:'#4a4a50',age:'grand',turn:.2,legW:.086},
 {id:'meme',label:'Meme',ht:.89,heads:3.45,sw:.084,hw:.084,ww:.084,hem:.3,hemW:.13,skin:'#ebb999',jaw:.8,eye:'#5b7590',
  hair:{style:'pixie',col:'#dedbd6',hi:'#fbfaf8'},brow:'#b5b0a8',coat:'#2e2b33',coatStyle:'long',trou:'#25232b',shoe:'#3a3036',
  necklace:'#d3302b',age:'grand',grandma:true,turn:-.3,legW:.095,lips:'#c4605a'},
 /* Joy (Hudson, Dec 3): curly silver-white hair, white round sunglasses, white linen dress, orange tie-dye + floral scarf, colourful cane, white slides */
 {id:'joy',label:'Joy',hk:[1.12,1.08],ht:.87,heads:3.35,sw:.086,hw:.088,ww:.09,hem:.3,hemW:.14,skin:'#eab796',jaw:.8,eye:'#5b6f86',
  hair:{style:'curly',col:'#e2ddd6',hi:'#fdfcfa'},brow:'#b8b2aa',coat:'#f7f4ec',coatStyle:'linen',skirt:'#f4f1e8',trou:'#f4f1e8',shoe:'#fbfbf8',
  sunnies:{frame:'#fbf9f4',lens:'#4a3a3c'},drape:{col:'#ee7f2e',hi:'#f8b46a',lt:'#fbe4c6',flor:['#4f7fc4','#e2588a','#f2c440','#5aa86a']},cane:true,
  age:'grand',grandma:true,turn:.2,legW:.09,lips:'#c4605a'},
 /* the guy in black (Hudson, Dec 6): short grey hair, clean-shaven, black quilted puffer vest over a black long-sleeve mock-neck top, dark blue jeans, dark sneakers */
 {id:'guy',label:'Guy',ht:.97,heads:3.5,sw:.1,hw:.074,ww:.108,hem:.42,hemW:.114,skin:'#e9b594',jaw:.86,eye:'#5d6c7c',
  hair:{style:'crop',col:'#8e8b87',hi:'#d6d3ce'},brow:'#77736e',coat:'#26272d',coatStyle:'vest',sleeves:'#17181c',mock:'#17181c',trou:'#31446a',shoe:'#2a2d36',sole:'#e6e4de',
  age:'dad',turn:.15,legW:.088}
];
FAM.forEach((s,i)=>{s.ph=i*1.37;s.st={wave:0,hop:0,blink:2+i*.7,look:0}});

/* ---------- hair: back layer (behind the head) and front layer (after the face), head units: x ±.38 = cheeks, y -.5 top, .5 chin ---------- */
const HAIR={
 short:{front:[['M',-.4,-.02],['C',-.43,-.34,-.27,-.56,0,-.56],['C',.27,-.56,.43,-.34,.4,-.02],['L',.385,-.03],['Q',.38,-.2,.33,-.27],['Q',.27,-.3,.22,-.4],['Q',.12,-.43,0,-.44],['Q',-.12,-.43,-.22,-.4],['Q',-.27,-.3,-.33,-.27],['Q',-.38,-.2,-.385,-.03],['Z']],
   strands:[[-.2,-.5,-.28,-.4,-.32,-.25],[.05,-.55,.0,-.48,-.04,-.4],[.22,-.5,.3,-.4,.33,-.24]],hi:[[-.12,-.5,.0,-.54,.14,-.5]]},
 /* crop: the guy in black. Tight grey sides, a textured top pushed up and over to his left with a little peak at the front */
 crop:{front:[['M',-.4,-.04],['C',-.42,-.3,-.34,-.5,-.12,-.58],['Q',.0,-.63,.14,-.6],['Q',.26,-.62,.3,-.56],['Q',.42,-.42,.4,-.04],['L',.386,-.05],['Q',.38,-.2,.35,-.26],['Q',.3,-.33,.24,-.36],['Q',.16,-.4,.06,-.4],['Q',.1,-.44,.02,-.45],['Q',-.12,-.44,-.24,-.38],['Q',-.32,-.3,-.36,-.22],['Q',-.385,-.14,-.386,-.05],['Z']],
   strands:[[-.26,-.48,-.12,-.56,.04,-.55],[-.1,-.47,.04,-.53,.18,-.52],[.1,-.45,.2,-.5,.28,-.5],[-.34,-.32,-.36,-.2,-.37,-.1],[.34,-.32,.36,-.2,.37,-.1]],hi:[[-.18,-.53,-.04,-.58,.1,-.57]]},
 shoulder:{back:[['M',-.3,-.46],['C',-.6,-.42,-.64,.2,-.6,.66],['Q',-.5,.82,-.28,.74],['L',.3,.74],['Q',.52,.82,.6,.64],['C',.64,.2,.6,-.42,.3,-.46],['Z']],
   front:[['M',-.12,-.57],['C',.2,-.62,.46,-.38,.44,.04],['C',.45,.3,.5,.5,.56,.66],['Q',.42,.6,.37,.36],['C',.34,.1,.32,-.16,.17,-.27],['Q',.02,-.34,-.12,-.42],['Q',-.24,-.36,-.3,-.24],['C',-.37,-.02,-.37,.3,-.48,.66],['Q',-.56,.5,-.48,.18],['C',-.46,-.25,-.36,-.52,-.12,-.57],['Z']],
   strands:[[.0,-.52,.3,-.44,.38,-.1],[.4,.1,.42,.35,.5,.6],[-.2,-.5,-.36,-.3,-.4,.1],[-.42,.2,-.44,.4,-.5,.6]],hi:[[-.04,-.52,.18,-.52,.3,-.36],[-.24,-.45,-.32,-.3,-.34,-.1]]},
 tousled:{back:[['M',-.46,.08],['C',-.54,-.3,-.32,-.6,0,-.6],['C',.32,-.6,.54,-.3,.46,.08],['Q',.44,.22,.34,.2],['Q',.2,.28,0,.24],['Q',-.2,.28,-.34,.2],['Q',-.44,.22,-.46,.08],['Z']],
   front:[['M',-.47,.04],['Q',-.54,-.2,-.46,-.36],['Q',-.46,-.52,-.32,-.58],['Q',-.24,-.68,-.1,-.64],['Q',-.0,-.7,.1,-.64],['Q',.22,-.7,.3,-.6],['Q',.46,-.58,.47,-.42],['Q',.56,-.24,.47,-.04],['Q',.46,.06,.44,.08],['Q',.42,-.06,.38,-.12],['Q',.36,-.22,.28,-.2],['Q',.22,-.32,.14,-.22],['Q',.06,-.34,-.02,-.24],['Q',-.1,-.36,-.18,-.24],['Q',-.26,-.32,-.32,-.2],['Q',-.42,-.2,-.42,-.04],['Q',-.44,.04,-.48,.04],['Z']],
   strands:[[-.3,-.5,-.26,-.34,-.2,-.22],[-.05,-.62,-.04,-.44,.0,-.28],[.2,-.6,.24,-.4,.26,-.22],[.38,-.4,.4,-.2,.4,0]],hi:[[-.16,-.6,.02,-.62,.18,-.56],[-.36,-.36,-.3,-.46,-.22,-.52]]},
 curly:{back:null,front:null,strands:[],hi:[]},
 messy:{back:[['M',-.47,.02],['Q',-.6,-.24,-.5,-.48],['Q',-.44,-.7,-.2,-.76],['Q',.06,-.82,.28,-.7],['Q',.48,-.6,.48,-.38],['Q',.52,-.16,.44,.04],['Q',.36,.16,.26,.14],['L',-.3,.16],['Q',-.42,.16,-.47,.02],['Z']],
   front:[['M',-.47,0],['Q',-.58,-.1,-.52,-.22],['Q',-.66,-.34,-.56,-.46],['Q',-.62,-.62,-.44,-.66],['Q',-.42,-.84,-.22,-.8],['Q',-.12,-.92,.04,-.82],['Q',.2,-.86,.28,-.74],['Q',.44,-.72,.46,-.56],['Q',.56,-.46,.47,-.32],['Q',.5,-.18,.44,-.06],['Q',.43,.02,.41,.04],
     ['Q',.4,-.08,.37,-.14],['Q',.34,-.22,.27,-.24],['Q',.24,-.32,.16,-.3],['Q',.12,-.22,.06,-.2],['Q',.02,-.3,-.06,-.3],['Q',-.12,-.2,-.2,-.12],['Q',-.24,-.24,-.3,-.24],['Q',-.36,-.14,-.36,-.04],['Q',-.4,.02,-.47,0],['Z']],
   strands:[[-.44,-.58,-.36,-.44,-.4,-.28],[-.22,-.72,-.08,-.56,-.16,-.36],[-.02,-.74,.12,-.6,.04,-.38],[.22,-.68,.32,-.52,.26,-.3],[.4,-.48,.44,-.32,.38,-.16],[-.52,-.38,-.44,-.26,-.46,-.1],[-.34,-.66,-.22,-.6,-.1,-.7],[.1,-.72,.2,-.64,.3,-.68]],
   hi:[[-.34,-.7,-.18,-.78,-.02,-.74],[.1,-.76,.22,-.74,.32,-.66],[-.54,-.46,-.52,-.58,-.42,-.64]],},
 thick:{back:[['M',-.46,.1],['C',-.52,-.3,-.32,-.62,0,-.62],['C',.32,-.62,.52,-.3,.46,.1],['Q',.42,.3,.3,.32],['Q',.15,.25,0,.3],['Q',-.15,.25,-.3,.32],['Q',-.42,.3,-.46,.1],['Z']],
   front:[['M',-.47,.08],['Q',-.53,-.12,-.47,-.32],['Q',-.44,-.5,-.3,-.6],['Q',-.24,-.7,-.1,-.66],['Q',.0,-.72,.12,-.66],['Q',.26,-.68,.34,-.58],['Q',.48,-.5,.5,-.3],['Q',.52,-.12,.47,.06],['Q',.44,-.06,.42,-.14],['Q',.4,-.22,.33,-.22],['Q',.3,-.3,.22,-.24],['Q',.14,-.3,.08,-.2],['Q',-.02,-.3,-.08,-.22],['Q',-.16,-.3,-.22,-.2],['Q',-.3,-.26,-.36,-.16],['Q',-.42,-.08,-.43,.06],['Z']],
   strands:[[-.34,-.5,-.2,-.38,-.16,-.22],[-.05,-.62,.05,-.44,.1,-.24],[.24,-.58,.34,-.42,.4,-.14],[-.44,-.2,-.44,0,-.43,.12]],hi:[[-.2,-.58,0,-.64,.2,-.6]]},
 long:{back:[['M',-.32,-.46],['C',-.6,-.42,-.66,-.1,-.6,.12],['Q',-.7,.3,-.6,.46],['Q',-.72,.64,-.62,.8],['Q',-.74,.98,-.6,1.16],['Q',-.42,1.3,-.24,1.06],['L',.24,1.06],['Q',.42,1.3,.6,1.16],['Q',.74,.98,.62,.8],['Q',.72,.64,.6,.46],['Q',.7,.3,.6,.12],['C',.66,-.1,.6,-.42,.32,-.46],['Z']],
   front:[['M',.1,-.58],['C',-.22,-.62,-.46,-.4,-.44,-.02],['Q',-.54,.16,-.44,.32],['Q',-.56,.5,-.46,.68],['Q',-.58,.86,-.5,1.0],['Q',-.56,1.08,-.54,1.14],['Q',-.4,1.04,-.4,.9],['Q',-.32,.76,-.4,.6],['Q',-.3,.44,-.38,.28],['Q',-.3,.12,-.36,-.04],['C',-.34,-.16,-.3,-.2,-.2,-.26],['Q',-.04,-.34,.1,-.42],['Q',.22,-.34,.3,-.2],['Q',.4,-.04,.34,.12],['Q',.44,.28,.36,.44],['Q',.46,.6,.38,.76],['Q',.46,.92,.44,1.1],['Q',.58,1.0,.54,.86],['Q',.62,.7,.52,.54],['Q',.6,.36,.5,.2],['Q',.56,.04,.48,-.1],['C',.46,-.34,.38,-.54,.1,-.58],['Z']],
   strands:[[-.02,-.52,-.3,-.44,-.38,-.1],[-.42,.1,-.5,.3,-.42,.5],[-.44,.55,-.52,.75,-.46,.95],[.2,-.5,.36,-.3,.4,-.02],[.42,.15,.5,.32,.42,.5],[.44,.6,.52,.78,.46,.98]],
   hi:[[.04,-.54,-.18,-.54,-.3,-.38],[.22,-.46,.32,-.3,.36,-.12],[-.4,.3,-.46,.45,-.42,.6],[.4,.35,.46,.5,.42,.66]]},
 pixie:{back:[['M',-.43,.1],['C',-.5,-.3,-.32,-.64,0,-.64],['C',.33,-.64,.5,-.3,.43,.1],['Q',.3,.16,0,.14],['Q',-.3,.16,-.43,.1],['Z']],
   front:[['M',-.43,.04],['Q',-.5,-.2,-.44,-.36],['Q',-.4,-.56,-.2,-.63],['Q',.02,-.7,.22,-.62],['Q',.44,-.54,.47,-.32],['Q',.5,-.12,.43,.04],['Q',.41,.08,.39,.03],['Q',.39,-.12,.34,-.22],['Q',.3,-.3,.2,-.32],['Q',.08,-.36,-.04,-.42],['Q',-.12,-.4,-.2,-.36],['Q',-.3,-.32,-.35,-.2],['Q',-.38,-.08,-.39,.03],['Q',-.41,.08,-.43,.04],['Z']],
   strands:[[-.32,-.52,-.16,-.5,.02,-.42],[-.06,-.62,.14,-.56,.3,-.3],[-.41,-.32,-.4,-.14,-.41,.02],[.38,-.44,.43,-.22,.42,0],[.12,-.6,.3,-.52,.4,-.36]],hi:[[-.26,-.56,-.04,-.64,.2,-.58],[.24,-.5,.36,-.42,.42,-.26]]},
 side:{back:[['M',-.44,.1],['C',-.5,-.3,-.3,-.6,0,-.6],['C',.3,-.6,.5,-.3,.44,.1],['Q',.36,.22,.2,.22],['L',-.2,.22],['Q',-.36,.22,-.44,.1],['Z']],
   front:[['M',-.46,.06],['Q',-.52,-.3,-.36,-.52],['Q',-.2,-.66,.04,-.64],['Q',.3,-.64,.44,-.48],['Q',.52,-.3,.45,.06],['Q',.42,-.06,.4,-.12],['Q',.38,-.2,.32,-.2],['Q',.22,-.2,.12,-.24],['Q',0,-.26,-.12,-.24],['Q',-.24,-.22,-.32,-.14],['Q',-.38,-.06,-.4,.06],['Z']],
   strands:[[.3,-.52,.1,-.4,-.2,-.22],[.36,-.36,.2,-.28,0,-.26],[-.1,-.58,-.3,-.46,-.38,-.2]],hi:[[.16,-.56,-.04,-.56,-.2,-.46]]}
};

function drawPerson(S,x,gy,H,t,opts){
  if(typeof opts!=='object'||!opts)opts={walk:!!opts};
  const walk=opts.walk,pose=opts.pose||'stand',K=opts.k||0,face=opts.face||1;H_cur=H;
  let lean=opts.lean||0,spinX=1;
  if(pose==='throw')lean+=K<.15?-.03*K/.15:K<.38?lerp(-.03,-.11,(K-.15)/.23):K<.5?lerp(-.11,.13,(K-.38)/.12):K<.75?lerp(.13,.17,(K-.5)/.25):lerp(.17,0,(K-.75)/.25); // wind up, rock back, whip forward, follow through
  if(pose==='cry')lean+=Math.sin(t*7)*.012;
  if(pose==='scoop')lean+=.28*clamp(opts.bend||0,0,1);
  if(pose==='upset')lean+=Math.sin(K*40)*.02*Math.max(0,1-K*3)+(K>.2&&K<.36?Math.sin((K-.2)/.16*Math.PI)*.04:0);
  if(pose==='hit')lean+=Math.sin(K*18)*.16*(1-K)-.08*(1-K);
  if(pose==='skate')lean+=.07+Math.sin(t*2.4+S.ph)*.02;
  if(pose==='spin'){const a=opts.spin||0;spinX=Math.cos(a);if(Math.abs(spinX)<.25)spinX=.25*Math.sign(spinX||1)}
  c.save();c.translate(x,gy);if(face<0)c.scale(-1,1);c.scale(spinX,1);c.rotate(lean);c.translate(-x,-gy);
  const out=drawBody(S,x,gy,H,t,walk,pose,K,opts);c.restore();
  const W=p=>{let dx=p[0]-x,dy=p[1]-gy;const cs=Math.cos(lean),sn=Math.sin(lean);let rx=dx*cs-dy*sn,ry=dx*sn+dy*cs;rx*=spinX*face;return[x+rx,gy+ry]};
  return{hand:W(out.hand),handL:W(out.handL),head:W(out.head),grip:W(out.grip),top:W([x,out.top])[1],x}}
function drawBody(S,x,gy,H,t,walk,pose,K,opts){
  const st=S.st,h=H/S.heads;LW=Math.max(.4,H*.0072);LITE=FORCE_LITE||H*(c.getTransform?Math.hypot(c.getTransform().a,c.getTransform().b):1)<140;
  const br=Math.sin(t*1.6+S.ph)*.003,hop=st.hop>0?Math.sin(st.hop*Math.PI)*H*.07:0;
  /* storybook proportions: big head, short body. The body is designed in 'realistic' units (hip .5, shoulder .815)
     and squashed into the space under the head, so arms, knees and hands all still work. */
  const NS=1-.97/S.heads-.02,NH=NS*.56;
  const M=y=>y<=.5?y*NH/.5:y<=.815?NH+(y-.5)/.315*(NS-NH):NS+(y-.815);
  const bend=pose==='scoop'||pose==='fall'?clamp(pose==='fall'?opts.drop||0:opts.bend||0,0,1):clamp(opts.crouch||0,0,1);const sitDrop=pose==='sit'?M(.47):bend*M(.3); // scoop: crouch down to grab snow
  const P=(fx,fy)=>[x+fx*H,gy-(M(fy)-sitDrop)*H-hop];
  // ground shadow
  if(pose!=='hang'&&!opts.noShadow){c.fillStyle='rgba(40,50,80,.2)';c.beginPath();c.ellipse(x,gy,H*.16*(1-hop/H*3),H*.022,0,0,6.283);c.fill()}
  const walkPh=t*5.2+S.ph;const wk=walk?1:0;
  const hipY=.5,shY=.815+br;
  const hipL=P(-S.hw*.62,hipY),hipR=P(S.hw*.62,hipY);
  const lift=k=>wk*Math.max(0,Math.sin(walkPh+k))*.05;
  let ftL=P(-.055+wk*Math.sin(walkPh)*.015,.035+lift(0)),ftR=P(.055-wk*Math.sin(walkPh)*.015,.035+lift(Math.PI));
  if(pose==='skate'){const ph=t*2.4+S.ph,pR=Math.max(0,Math.sin(ph)),pL=Math.max(0,-Math.sin(ph));ftR=P(.06+pR*.12,.035+pR*.05);ftL=P(-.06-pL*.12,.035+pL*.05)}
  if(pose==='spin'){ftR=P(.035,.3);ftL=P(-.01,.035)}
  if(pose==='sit'){ftL=P(-.13,.4);ftR=P(.13,.4)}
  let hgL=0,hgR=0;if(pose==='hang'){const kk=clamp(K,0,1),kick=1-kk,ph=t*4.2+S.ph,sw3=Math.sin(t*2.2+S.ph)*.012*kick;hgL=Math.max(0,Math.sin(ph))*.06*kick;hgR=Math.max(0,-Math.sin(ph))*.06*kick;ftL=P(-.035+sw3,lerp(.035+hgL,.25,kk));ftR=P(.035+sw3,lerp(.035+hgR,.25,kk))} // hang: dangling legs kick in turn; k=1 is a frog tuck (knees out, feet together)
  if(pose==='throw'){const st2=K<.15?0:K<.38?(K-.15)/.23:1,up=K>.15&&K<.38?Math.sin((K-.15)/.23*Math.PI)*.07:0;ftR=P(lerp(.055,.15,st2),.035+up); // lead foot steps toward the target
    const drag=K<.5?0:K<.75?(K-.5)/.25:1-(K-.75)/.25;ftL=P(lerp(-.055,.0,drag),.035+(K>.5&&K<.75?Math.sin((K-.5)/.25*Math.PI)*.05:0))} // back foot swings through
  if(pose==='scoop'){const fy=.035+sitDrop*.5/NH;ftL=P(-.085,fy);ftR=P(.085,fy)}
  if(pose==='fall'){const fy=.035+sitDrop*.5/NH;ftL=P(-.1,fy);ftR=P(.11,fy+bend*.06)} // knees buckle, one foot kicks up
  if(pose==='lie'){const br2=Math.sin(t*1.8)*.004;ftL=P(-.075,.035);ftR=P(.085,.06+br2)} // flat on his back, legs loose
  if(pose==='upset'){const sp=K>.2&&K<.36?Math.sin((K-.2)/.16*Math.PI):0;ftR=P(.07,.035+sp*.09);ftL=P(-.07,.035)} // one big stomp
  if(pose==='hit'){const w=Math.sin(K*14)*(1-K);ftL=P(-.07-w*.03,.035+Math.max(0,w)*.06);ftR=P(.07-w*.03,.035+Math.max(0,-w)*.06)}
  if(opts.feet){ftL=P(...opts.feet[0]);ftR=P(...opts.feet[1])} // scene-driven feet (body units)
  const TH=(M(.5)-M(.035))/2*1.004,SH=TH;
  const knL=ik(...hipL,...ftL,TH*H,SH*H,1),knR=ik(...hipR,...ftR,TH*H,SH*H,-1);
  if(pose==='sit'){for(const[k2,hp,ft]of[[knL,hipL,ftL],[knR,hipR,ftR]]){k2[0]=(hp[0]+ft[0])/2;k2[1]=Math.min(hp[1],ft[1])-H*.035}}
  if(pose==='sit'&&opts.feet){for(const[k2,hp,ft,s]of[[knL,hipL,ftL,-1],[knR,hipR,ftR,1]]){k2[0]=ft[0]+s*H*.012;k2[1]=hp[1]+H*.035}} // on a bench: thighs come towards us, shins hang straight down
  if(pose!=='hang'&&!(pose==='sit'&&opts.feet))for(const[k,hp,ft]of[[knL,hipL,ftL],[knR,hipR,ftR]]){const mx=(hp[0]+ft[0])/2;k[0]=mx+(k[0]-mx)*.15}
  if(pose==='hang'){const kk=clamp(K,0,1);for(const[k2,hp,ft,sd,hg]of[[knL,hipL,ftL,-1,hgL],[knR,hipR,ftR,1,hgR]]){const mx=(hp[0]+ft[0])/2,my=(hp[1]+ft[1])/2;k2[0]=lerp(mx+sd*H*hg*.5,hp[0]+sd*H*.15,kk);k2[1]=lerp(my,hp[1]+H*.07,kk)}} // front view: a bent knee comes towards us, not sideways
  const shL=P(-S.sw+.008,shY-.03),shR=P(S.sw-.008,shY-.03);
  let AL=(M(.785)-M(.47))*1.02*H,UA=AL*.53,FA=AL*.47;
  const sway=Math.sin(t*1.6+S.ph+1)*.006+wk*Math.sin(walkPh)*.03;
  // hands
  let wL=P(-S.sw-.016-sway*.4,.47+(S.football?0:sway)),wR=P(S.sw+.016-sway*.4,.47-sway),sgL=1,sgR=-1;
  if(S.football&&pose==='stand'&&!opts.noBall){wL=P(-.035,.6);sgL=1}
  if(pose==='skate'&&opts.arms!=='swing'){const sw2=Math.sin(t*2.4+S.ph)*.04;wL=P(-S.sw-.15,.64-sw2);wR=P(S.sw+.15,.64+sw2);sgL=-1;sgR=1}
  if(pose==='skate'&&opts.arms==='swing'){const ph=Math.sin(t*2.4+S.ph);wL=P(-S.sw-.022+ph*.012,.475+Math.max(0,ph)*.035);wR=P(S.sw+.022+ph*.012,.475+Math.max(0,-ph)*.035);sgL=1;sgR=-1} // confident skater: relaxed arms swing with each push
  if(pose==='spin'){wL=P(-S.sw-.13,.96);wR=P(S.sw+.13,.96);sgL=-1;sgR=1}
  if(pose==='throw'){ // side-on overhand throw with the far (left) arm; the near arm points at the target
    const q=(a,b,c2,k)=>[lerp(lerp(a[0],b[0],k),lerp(b[0],c2[0],k),k),lerp(lerp(a[1],b[1],k),lerp(b[1],c2[1],k),k)];
    const rest=wL,chest=P(-S.sw-.1,.56),cock=P(-S.sw-.17,.98),over=P(-S.sw+.02,1.13),rel=P(S.sw+.22,.98),fin=P(S.sw+.1,.42);
    if(K<.15)wL=[lerp(rest[0],chest[0],K/.15),lerp(rest[1],chest[1],K/.15)];
    else if(K<.38){const k=(K-.15)/.23,e=k*k*(3-2*k);wL=q(chest,P(-S.sw-.24,.72),cock,e)}
    else if(K<.5){const k=(K-.38)/.12;wL=q(cock,over,rel,k)}
    else if(K<.75){const k=(K-.5)/.25;wL=q(rel,P(S.sw+.27,.7),fin,k)}
    else{const k=(K-.75)/.25,e=k*k*(3-2*k);wL=[lerp(fin[0],rest[0],e),lerp(fin[1],rest[1],e)]}
    sgL=K<.5?-1:1;
    const aim=K<.15?K/.15:K<.42?1:K<.6?1-(K-.42)/.18:0,tuck=K>.42&&K<.85?Math.min(1,(K-.42)/.1,(.85-K)/.15):0;
    wR=[lerp(lerp(wR[0],P(S.sw+.24,.88)[0],aim),P(.04,.66)[0],tuck),lerp(lerp(wR[1],P(0,.88)[1],aim),P(0,.66)[1],tuck)];sgR=1}
  if(pose==='scoop'){const fy=.035+sitDrop*.5/NH,gy2=lerp(.47,fy+.0,bend),pk=Math.sin(t*16)*.01*(bend>.8?1:0);wL=P(-.035+pk,gy2);wR=P(.045-pk,gy2+.01);sgL=1;sgR=-1} // both hands down packing snow
  if(pose==='fall'){const fl=Math.sin(t*20)*.03;wL=P(-S.sw-.15,.98+fl);wR=P(S.sw+.13,.9-fl);sgL=-1;sgR=1} // arms fly up as he goes over
  if(pose==='lie'){wL=P(-S.sw-.17,.66);wR=P(S.sw+.16,.6);sgL=-1;sgR=1} // arms flopped out
  if(pose==='cry'){const r=Math.abs(Math.sin(t*7))*.012;wL=P(-S.sw-.05,.44+r);wR=P(S.sw+.05,.44+r);sgL=1;sgR=-1} // stiff arms, fists clenched, wailing
  if(pose==='upset'){wL=P(-S.hw-.02,.53);wR=P(S.hw+.02,.53);sgL=1;sgR=-1;const d=Math.hypot(wL[0]-shL[0],wL[1]-shL[1]);UA=FA=Math.max(UA*.85,d*.62)} // fists on hips, elbows out
  if(pose==='hang'){const yT=.815+(1.06-NS);wL=P(-.024,yT);wR=P(.024,yT);sgL=-1;sgR=1;const dd=Math.hypot(wR[0]-shR[0],wR[1]-shR[1]);UA=dd*.62;FA=dd*.62}
  if(pose==='sit'){wL=P(-S.sw-.09,.47);wR=P(S.sw+.09,.47);sgL=-1;sgR=1}
  if(pose==='hit'){const fl=Math.sin(K*22)*.06*(1-K);wL=P(-S.sw-.1,.9+fl);wR=P(S.sw+.1,.9-fl);sgL=-1;sgR=1}
  if(st.wave>0){const w=st.wave,up=Math.min(1,w*4,(3-w)*3);const wv=Math.sin(t*11)*.035;
    wR=[lerp(wR[0],P(S.sw+.12+wv,.99)[0],up),lerp(wR[1],P(0,.99)[1],up)];sgR=up>.3?1:-1}
  let caneTip=null;if(S.cane&&!opts.noCane&&(pose==='stand'||pose==='sit')&&!(opts.hands&&opts.hands[1])&&!(st.wave>0)){const cp=wk?Math.sin(walkPh+Math.PI):0;caneTip=P(S.sw+.1+cp*.03,pose==='sit'?.035:.03+Math.max(0,cp)*.02);wR=P(S.sw+.075+cp*.018,.5);sgR=-1} // she leans on her cane; it plants with her step
  if(opts.hands){const[a,b]=opts.hands;if(a){wL=[x+a[0]*H,gy-a[1]*H];if(a[2])sgL=a[2]}if(b){wR=[x+b[0]*H,gy-b[1]*H];if(b[2])sgR=b[2]}} // scene-driven hands (H units from the feet, body frame), e.g. holding a shovel
  wL=reach(shL,wL,(UA+FA)*.995);wR=reach(shR,wR,(UA+FA)*.995);
  const elL=ik(...shL,...wL,UA,FA,sgL),elR=ik(...shR,...wR,UA,FA,sgR);
  const hd=S.hair,coat=S.coat;
  // head frame
  const kn=(opts.knock||0)+(pose==='lie'?-.35:0),sob=pose==='cry'?Math.abs(Math.sin(t*7))*.02:0;const tilt=Math.sin(t*.9+S.ph)*.03+(st.wave>0?.06:0)+st.look-kn*.5-(pose==='cry'?.1:0); // knock: head snapped back by a hit
  const neckTop=P(-kn*.03,shY+.022-sob),hc=[neckTop[0]+Math.sin(tilt)*h*.45,neckTop[1]-h*.44];
  const HT=(lx,ly)=>{const[a,b]=rot(lx*h,ly*h,tilt);return[hc[0]+a,hc[1]+b]};
  const hk=S.hk||[1,1];const HH=(lx,ly)=>HT(lx*hk[0],-.25+(ly+.25)*hk[1]); // per-person hair volume
  /* --- back hair --- */
  if(hd.style==='curly'){wc(curly(...HT(0,-.2),h*.55,h*.48,tilt,15,h*.022),hd.col,{g:[...HT(0,-.6),...HT(0,.2)],dark:'rgba(20,10,0,.35)',lw:1.1})}
  else if(HAIR[hd.style].back)wc(pth(HH,HAIR[hd.style].back),shade(hd.col,-.18),{g:[...HT(0,-.5),...HT(0,1)],lw:1.1});
  /* --- legs --- */
  const tw=S.legW*H;
  const legCol=S.skirt?shade(S.skin,-.05):S.trou;
  if(S.skirt){limb([knL,ftL],tw*.4,tw*.4,shade('#e8d3c0',-.1));limb([knR,ftR],tw*.4,tw*.4,'#e8d3c0')}
  else{const wide=S.trouWide;
    limb([hipL,knL,ftL],tw,wide?tw*1.05:tw*.72,shade(legCol,-.12));limb([hipR,knR,ftR],tw,wide?tw*1.05:tw*.72,legCol);
    c.strokeStyle=shade(legCol,-.35);c.lineWidth=LW*.7;for(const[a,b]of[[hipR,knR],[knR,ftR]]){c.beginPath();c.moveTo(lerp(a[0],b[0],.15)+tw*.12,lerp(a[1],b[1],.15));c.lineTo(lerp(a[0],b[0],.85)+tw*.1,lerp(a[1],b[1],.85));c.stroke()}}
  // shoes
  for(const[f,s]of[[ftL,-1],[ftR,1]]){const sw=H*.042,sh2=H*.03;const cx=f[0]+s*sw*.25,cy=f[1]+sh2*.55;const p=new Path2D();
    p.moveTo(cx-sw,cy+sh2*.55);p.quadraticCurveTo(cx-sw*1.05,cy-sh2*.9,cx-sw*.35,cy-sh2*1.05);p.lineTo(cx+sw*.35,cy-sh2*1.05);p.quadraticCurveTo(cx+sw*1.05,cy-sh2*.9,cx+sw,cy+sh2*.55);p.closePath();
    wc(p,S.shoe,{g:[cx,cy-sh2,cx,cy+sh2]});c.strokeStyle=shade(S.shoe,-.35);c.lineWidth=LW*.8;c.beginPath();c.moveTo(cx-sw*.98,cy+sh2*.2);c.lineTo(cx+sw*.98,cy+sh2*.2);c.stroke();
    if(S.sole&&!opts.skates){c.strokeStyle=S.sole;c.lineWidth=LW*1.3;c.beginPath();c.moveTo(cx-sw*.92,cy+sh2*.42);c.lineTo(cx+sw*.92,cy+sh2*.42);c.stroke()}
    if(opts.skates){c.strokeStyle=INK;c.lineWidth=LW*1.1;c.beginPath();c.moveTo(cx-sw*.4,cy+sh2*.55);c.lineTo(cx-sw*.4,cy+sh2*1.1);c.moveTo(cx+sw*.4,cy+sh2*.55);c.lineTo(cx+sw*.4,cy+sh2*1.1);c.stroke();
      c.strokeStyle='#c9d3e0';c.lineWidth=LW*1.6;c.beginPath();c.moveTo(cx-sw*1.1,cy+sh2*1.15);c.lineTo(cx+sw*1.05,cy+sh2*1.15);c.stroke();c.strokeStyle=INK;c.lineWidth=LW*.7;c.beginPath();c.moveTo(cx-sw*1.1,cy+sh2*1.3);c.lineTo(cx+sw*1.05,cy+sh2*1.3);c.quadraticCurveTo(cx+sw*1.3,cy+sh2*1.25,cx+sw*1.2,cy+sh2*.95);c.stroke()}}
  /* --- skirt (sister) --- */
  if(S.skirt&&pose==='sit'){ // seated: the dress drapes over her lap and hangs from the knees
    const wl=P(-S.ww*.95,.585),wr=P(S.ww*.95,.585),dn=Math.max(H*.09,(ftL[1]-knL[1])*.5);const sk=new Path2D();sk.moveTo(...wl);sk.lineTo(knL[0]-H*.03,knL[1]-H*.01);sk.lineTo(knL[0]-H*.045,knL[1]+dn);
    sk.quadraticCurveTo((knL[0]+knR[0])/2,knL[1]+dn*1.12,knR[0]+H*.045,knR[1]+dn);sk.lineTo(knR[0]+H*.03,knR[1]-H*.01);sk.lineTo(...wr);sk.closePath();
    wc(sk,S.skirt,{g:[...wl,knR[0],knR[1]+dn],dark:'rgba(70,80,120,.22)'})}
  else if(S.skirt){const sk=pth(P,[['M',-S.ww*.95,.585],['C',-S.ww*1.2,.4,-.13,.2,-.15,.075],['Q',0,.05,.15,.075],['C',.13,.2,S.ww*1.2,.4,S.ww*.95,.585],['Z']]);
    wc(sk,S.skirt,{g:[...P(.15,.5),...P(-.15,.1)],dark:'rgba(70,80,120,.22)',tex:()=>{c.strokeStyle='rgba(120,120,150,.35)';c.lineWidth=LW*.7;for(const k of[-.08,-.03,.03,.08]){c.beginPath();c.moveTo(...P(k*.6,.55));c.quadraticCurveTo(...P(k*.9,.3),...P(k*1.3,.08));c.stroke()}c.beginPath();c.moveTo(...P(-.14,.25));c.quadraticCurveTo(...P(0,.235),...P(.14,.25));c.stroke()}})}
  /* --- arms (behind the coat so the shoulders read naturally) --- */
  const hand=(el,w,front)=>{const a=Math.atan2(w[1]-el[1],w[0]-el[0]);const hx=w[0]+Math.cos(a)*H*.026,hy=w[1]+Math.sin(a)*H*.026;
    const p=new Path2D();p.ellipse(hx,hy,H*.021,H*.03,a-1.5708,0,6.283);wc(p,S.skin,{g:[hx-H*.02,hy-H*.02,hx+H*.02,hy+H*.02],dark:'rgba(150,70,50,.3)'});
    const sd=front?-1:1;const th=ell(hx+Math.cos(a+1.3*sd)*H*.017-Math.cos(a)*H*.006,hy+Math.sin(a+1.3*sd)*H*.017-Math.sin(a)*H*.006,H*.008,H*.015,a-1.5708+.4*sd);wc(th,S.skin,{lw:.8})};
  const sleeve=(sh,el,w,col)=>{limb([sh,el,w],H*.06,H*.05,col);const cuff=limbPath([reach(el,w,FA*.86),w],H*.054,H*.052);wc(cuff,col,{lw:.9})};
  const coatDk=shade(coat,-.1);
  /* --- coat / torso --- */
  const hemY=S.skirt&&pose==='sit'?Math.max(S.hem,.5):S.hem,hw2=S.skirt&&pose==='sit'?S.ww:S.hemW,ww=S.ww; // seated in a dress: the top stops at the lap, the skirt drapes over the knees
  const body=pth(P,[['M',-.035,shY+.03],['Q',-S.sw*.6,shY+.02,-S.sw-.008,shY-.008],['Q',-S.sw-.03,shY-.06,-S.sw+.005,shY-.11],['C',-ww-.005,.66,-ww,.6,-hw2*.95,hemY+.06],['L',-hw2,hemY],['Q',0,hemY-.012,hw2,hemY],['L',hw2*.95,hemY+.06],['C',ww,.6,ww+.005,.66,S.sw-.005,shY-.11],['Q',S.sw+.03,shY-.06,S.sw+.008,shY-.008],['Q',S.sw*.6,shY+.02,.035,shY+.03],['Z']]);
  wc(body,coat,{g:[...P(-.12,.85),...P(.14,.45)],tex:()=>coatTexture(S,P,shY,hemY)});
  coatDetails(S,P,shY,hemY);
  if(S.football&&pose==='stand'&&!opts.noBall)drawBall(P(0,.62),H);
  sleeve(shL,elL,wL,S.sleeves?shade(S.sleeves,-.08):coatDk);hand(elL,wL,false);if(opts.prop)opts.prop(c,wL,wR,H,P);if(S.drape)drapeScarf(S,P,shY,H);if(caneTip||opts.cane)drawCane(opts.cane?opts.cane(wR,H,P):[wR,caneTip],H);sleeve(shR,elR,wR,S.sleeves||coat);hand(elR,wR,true);if(S.coatStyle==='vest')vestRims(S,P,shY,shL,shR,H);
  /* --- neck, scarf --- */
  const nk=limb([P(0,shY+.0),neckTop],H*.058*(S.age==='dad'?1.15:1),H*.054,shade(S.skin,-.06),{g:[...P(-.03,shY),...P(.03,shY+.03)],dark:'rgba(140,60,40,.35)'});
  if(S.shirt){const sp=pth(P,[['M',-.05,shY+.02],['L',.05,shY+.02],['L',.012,shY-.2],['L',-.012,shY-.2],['Z']]);wc(sp,S.shirt,{lw:.8,ink:false});
    c.strokeStyle=INK;c.lineWidth=LW*.8;c.beginPath();c.moveTo(...P(-.05,shY+.02));c.lineTo(...P(-.012,shY-.2));c.moveTo(...P(.05,shY+.02));c.lineTo(...P(.012,shY-.2));c.stroke();
    c.fillStyle='#c9c4ba';for(const y of[shY-.06,shY-.12])c.beginPath(),c.arc(...P(0,y),H*.004,0,6.283),c.fill()}
  if(S.mock){const mk=pth(P,[['M',-.048,shY+.035],['Q',0,shY+.05,.048,shY+.035],['L',.05,shY+.0],['Q',0,shY-.012,-.05,shY+.0],['Z']]);wc(mk,S.mock,{lw:.9});
    if(S.coatStyle==='vest'){const vc=pth(P,[['M',-.062,shY+.035],['Q',-.06,shY-.01,-.012,shY-.05],['L',-.002,shY-.02],['Q',-.04,shY,-.046,shY+.04],['Z']]);wc(vc,S.coat,{lw:.9});
      const vc2=pth(P,[['M',.062,shY+.035],['Q',.06,shY-.01,.012,shY-.05],['L',.002,shY-.02],['Q',.04,shY,.046,shY+.04],['Z']]);wc(vc2,S.coat,{lw:.9})}}
  if(S.collar){const cl=pth(P,[['M',-.045,shY+.03],['L',0,shY-.03],['L',.045,shY+.03],['L',.03,shY+.04],['L',0,shY+.0],['L',-.03,shY+.04],['Z']]);wc(cl,S.collar,{lw:.9})}
  if(S.scarf){const sb=pth(P,[['M',-.06,shY+.045],['Q',0,shY+.06,.06,shY+.045],['L',.065,shY+.005],['Q',0,shY-.02,-.065,shY+.005],['Z']]);
    const tex=()=>{c.strokeStyle=S.scarf.stripe;c.lineWidth=H*.004;for(let k=-6;k<=6;k++){c.beginPath();c.moveTo(...P(-.1,shY+.05+k*.008));c.lineTo(...P(.1,shY+.05+k*.008));c.stroke()}};
    const tl=pth(P,[['M',.01,shY+.01],['Q',.03,shY-.08,.02,shY-.2],['L',.065,shY-.195],['Q',.07,shY-.08,.05,shY+.01],['Z']]);wc(tl,S.scarf.col,{tex,lw:.9});wc(sb,S.scarf.col,{tex,lw:1})}
  if(S.necklace){const nb=11;for(let i=0;i<nb;i++){const u=i/(nb-1),a=lerp(-.062,.062,u),b=shY+.012-Math.sin(u*Math.PI)*.05;const q=P(a,b),r=H*(.0105+.002*((i*7)%3)/2);
      const bp=new Path2D();bp.ellipse(q[0],q[1],r,r*.88,i*.7,0,6.283);wc(bp,S.necklace,{lw:.6,dark:'rgba(90,10,10,.4)',g:[q[0]-r,q[1]-r,q[0]+r,q[1]+r]});
      if(!LITE){c.fillStyle='rgba(255,230,220,.6)';c.beginPath();c.arc(q[0]-r*.35,q[1]-r*.35,r*.28,0,6.283);c.fill()}}}
  /* --- head --- */
  const jw=.92+S.jaw*.12;
  const headP=pth(HT,[['M',0,-.52],['C',.27,-.52,.4,-.34,.395,-.06],['C',.39,.16,.34*jw+.04,.32,.2*jw+.04,.43],['Q',.1,.51,0,.515],['Q',-.1,.51,-.2*jw-.04,.43],['C',-.34*jw-.04,.32,-.39,.16,-.395,-.06],['C',-.4,-.34,-.27,-.52,0,-.52],['Z']]);
  const tx=S.turn*.06;
  // ears
  for(const s of[-1,1]){const e=HT(s*.39-tx*.5,.04);const ep=ell(e[0],e[1],h*.055,h*.085,tilt+s*.15);wc(ep,shade(S.skin,-.04),{lw:.9});c.strokeStyle=shade(S.skin,-.35);c.lineWidth=LW*.6;c.beginPath();c.arc(e[0],e[1],h*.04,s>0?-1.2:1.9,s>0?1.2:4.3);c.stroke()}
  wc(headP,S.skin,{g:[...HT(.3+tx,-.4),...HT(-.4,.45)],dark:'rgba(150,70,50,.28)'});
  S._expr=opts.expr||(pose==='hit'||pose==='cry'?'cry':pose==='upset'?'mad':pose==='throw'&&K>.5&&K<.95?'happy':null);drawFace(S,HT,h,t,tx);if(opts.expr==='o'){const mo=HT(tx*1.1,.27);c.fillStyle='#7a2c2a';c.strokeStyle=INK;c.lineWidth=LW*.9;c.beginPath();c.ellipse(mo[0],mo[1],h*.05,h*.065,0,0,6.283);c.fill();c.stroke()}
  /* --- front hair --- */
  if(hd.style==='curly'){const hp=new Path2D();const cs=[[-.36,-.3,.15],[-.2,-.4,.16],[0,-.43,.17],[.2,-.4,.16],[.36,-.3,.15],[-.42,-.1,.11],[.42,-.1,.11],[-.08,-.3,.12],[.12,-.31,.12]];
    const p2=new Path2D();for(const[a,b,r]of cs){const q=HT(a,b);p2.addPath(curly(q[0],q[1],r*h,r*h*.9,0,8,h*.012))}
    for(const[a,b,r]of cs){const q=HT(a,b);wc(curly(q[0],q[1],r*h,r*h*.9,0,8,h*.012),hd.col,{g:[q[0]-r*h,q[1]-r*h,q[0]+r*h,q[1]+r*h],dark:'rgba(20,10,0,.35)',lw:1})}
    c.strokeStyle=hd.hi;c.lineWidth=LW*.8;for(const[a,b,r]of cs){const q=HT(a-r*.2,b-r*.2);c.beginPath();c.arc(q[0],q[1],r*h*.45,3.4,5.2);c.stroke()}}
  else{const H2=HAIR[hd.style];const fp=pth(HH,H2.front);wc(fp,hd.col,{g:[...HT(.2,-.6),...HT(-.2,.4)],dark:'rgba(30,15,5,.35)',lw:1.1,
    tex:()=>{strokes(HH,H2.strands,shade(hd.col,-.35),LW*.75);strokes(HH,H2.hi,hd.hi,LW*1.4)}})}
  if(HAIR[hd.style]&&HAIR[hd.style].flicks){strokes(HT,HAIR[hd.style].flicks,INK,LW*1.6);strokes(HT,HAIR[hd.style].flicks,hd.col,LW*.7)}
  if(pose==='hang'){hand(elL,wL,false);hand(elR,wR,true)}
  else if(opts.frontL)hand(elL,wL,false); // a hand up at the face (wiping the mouth) is drawn over the head
  if((pose==='throw'&&K<.5&&!opts.noBall2)||(pose==='scoop'&&opts.holdBall)){const br=H*.03*(opts.ballScale||1);const a=Math.atan2(wL[1]-elL[1],wL[0]-elL[0]);const bx=wL[0]+Math.cos(a)*(H*.005+br),by=wL[1]+Math.sin(a)*(H*.005+br);wc(circ(bx,by,br),'#f6f9fd',{g:[bx-br,by-br,bx+br,by+br],dark:'rgba(70,100,170,.35)'})}
  const gp=(el,w)=>{const a=Math.atan2(w[1]-el[1],w[0]-el[0]);return[w[0]+Math.cos(a)*H*.04,w[1]+Math.sin(a)*H*.04]};const g1=gp(elL,wL),g2=gp(elR,wR);
  return{top:P(0,1.02)[1],x,hand:wR,handL:wL,head:hc,grip:[(g1[0]+g2[0])/2,(g1[1]+g2[1])/2]}
}
function coatTexture(S,P,shY,hemY){
  c.lineWidth=LW*.7;
  if(S.coatStyle==='quilt'||S.coatStyle==='puffer'){c.strokeStyle=shade(S.coat,-.28);const n=S.coatStyle==='puffer'?5:7;for(let k=1;k<n;k++){const y=lerp(hemY,shY,k/n);c.beginPath();c.moveTo(...P(-.2,y-.01));c.quadraticCurveTo(...P(0,y+.012),...P(.2,y-.01));c.stroke()}}
  if(S.coatStyle==='vest'){c.strokeStyle='rgba(120,128,150,.55)';c.lineWidth=LW*.75;const n=7;for(let k=1;k<n;k++){const y=lerp(hemY,shY,k/n);c.beginPath();c.moveTo(...P(-.2,y));for(let i=1;i<=8;i++){const xa=-.2+.05*i;c.quadraticCurveTo(...P(xa-.025,y+(i%2?.018:-.006)),...P(xa,y+.004))}c.stroke()}
    c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=LW*1.4;for(let k=0;k<n;k++){const y=lerp(hemY,shY,(k+.55)/n);c.beginPath();c.moveTo(...P(-.07,y));c.quadraticCurveTo(...P(-.04,y+.006),...P(-.01,y));c.stroke()}}
  if(S.coatStyle==='puffer'){c.fillStyle=S.print;for(let i=0;i<40;i++){const fx=((i*37)%23)/23*.2-.1,fy=lerp(hemY+.02,shY-.04,((i*53)%29)/29);if(S.coatStyle==='puffer'&&i%2)continue;}}
  if(S.coatStyle==='floral'||S.coatStyle==='gingham'||S.coatStyle==='smock'){}
  if(S.coatStyle==='floral'){c.strokeStyle=S.print;c.fillStyle=S.print;c.lineWidth=LW*.9;for(let i=0;i<14;i++){const fx=(((i*41)%17)/17-.5)*.2,fy=lerp(hemY+.03,shY-.03,((i*29)%13)/13);const[px,py]=P(fx,fy);const a=i*1.9,r=S.ht*.018*(H_cur);
      c.beginPath();c.ellipse(px,py,r,r*.35,a,0,6.283);c.fill();c.beginPath();c.ellipse(px+Math.cos(a+1.2)*r*.9,py+Math.sin(a+1.2)*r*.9,r*.8,r*.28,a+1.2,0,6.283);c.fill()}}
  if(S.coatStyle==='gingham'){c.fillStyle='rgba(110,145,200,.33)';const step=.02;for(let k=-8;k<=8;k++){const[a]=P(k*step,0);const[,y0]=P(0,shY+.05),[,y1]=P(0,hemY-.02);c.fillRect(a,y0,H_cur*.009,y1-y0)}
    for(let y=hemY;y<shY+.04;y+=step){const[x0,yy]=P(-.2,y),[x1]=P(.2,y);c.fillRect(x0,yy,x1-x0,H_cur*.009)}}
  if(S.coatStyle==='smock'){c.strokeStyle=shade(S.coat,-.3);for(let k=0;k<9;k++){const fx=(k-4)*.018;c.beginPath();c.moveTo(...P(fx,shY-.02));c.quadraticCurveTo(...P(fx*1.1,shY-.1),...P(fx*1.4,hemY));c.stroke()}
    c.strokeStyle='rgba(255,255,255,.7)';for(let k=0;k<3;k++){c.beginPath();c.moveTo(...P(-.08,shY-.04-k*.015));c.lineTo(...P(.08,shY-.04-k*.015));c.stroke()}}
  if(S.coatStyle==='linen'){c.strokeStyle='rgba(150,140,120,.35)';for(const k of[-.06,-.02,.03,.07]){c.beginPath();c.moveTo(...P(k*.7,shY-.05));c.quadraticCurveTo(...P(k*1.05,.62),...P(k*1.3,hemY+.01));c.stroke()}}
  if(S.coatStyle==='long'){c.strokeStyle=shade(S.coat,-.25);c.beginPath();c.moveTo(...P(.01,shY-.02));c.lineTo(...P(.03,hemY));c.stroke()}
}
let H_cur=100;
/* a puffer vest's armholes: a padded rim of vest over each shoulder so the darker sleeves read as the top underneath */
function vestRims(S,P,shY,shL,shR,H){for(const sh of[shL,shR]){const r=new Path2D();r.ellipse(sh[0],sh[1]+H*.006,H*.026,H*.03,0,0,6.283);wc(r,S.coat,{lw:.9,g:[sh[0]-H*.03,sh[1]-H*.03,sh[0]+H*.03,sh[1]+H*.05],dark:'rgba(0,0,0,.3)'});
  c.strokeStyle='rgba(140,148,170,.5)';c.lineWidth=LW*.7;c.beginPath();c.arc(sh[0],sh[1]+H*.01,H*.016,3.6,5.8);c.stroke()}}
function coatDetails(S,P,shY,hemY){
  c.lineWidth=LW*.9;c.strokeStyle=shade(S.coat,-.5);
  if(S.coatStyle==='puffer'||S.coatStyle==='quilt'||S.coatStyle==='vest'||S.coatStyle==='jacket'||S.coatStyle==='floral'||S.coatStyle==='gingham'){c.beginPath();c.moveTo(...P(0,shY-.005));c.lineTo(...P(.004,hemY+.004));c.stroke();
    c.fillStyle='#c9ad6a';const z=P(.002,shY-.07);c.beginPath();c.arc(z[0],z[1],H_cur*.006,0,6.283);c.fill()}
  if(S.coatStyle==='jacket'||S.coatStyle==='long'){for(const y of[shY-.1,shY-.2,shY-.3]){if(y<hemY+.02)continue;const b=P(.022,y);c.fillStyle='#8a6a48';c.strokeStyle=INK;c.lineWidth=LW*.6;c.beginPath();c.arc(b[0],b[1],H_cur*.006,0,6.283);c.fill();c.stroke()}}
  // pockets
  if(S.coatStyle!=='smock'){c.strokeStyle=shade(S.coat,-.4);c.lineWidth=LW*.7;for(const s of[-1,1]){c.beginPath();c.moveTo(...P(s*.035,hemY+.08));c.lineTo(...P(s*.075,hemY+.1));c.stroke()}}
  // fold lines at the waist
  c.strokeStyle=shade(S.coat,-.3);c.lineWidth=LW*.6;for(const s of[-1,1]){c.beginPath();c.moveTo(...P(s*(S.ww-.01),.64));c.quadraticCurveTo(...P(s*(S.ww-.03),.6),...P(s*(S.ww-.012),.56));c.stroke()}
}
/* Joy's long scarf: wraps the neck and hangs in two tails, orange tie-dye on top fading into a floral print at the ends */
function drapeScarf(S,P,shY,H){const D=S.drape;
  const tails=[[['M',-.07,shY+.01],['Q',-.085,shY-.15,-.07,.47],['L',-.025,.45],['Q',-.035,shY-.14,-.02,shY-.01],['Z']],
               [['M',.02,shY-.005],['Q',.05,shY-.16,.035,.4],['L',.085,.42],['Q',.095,shY-.15,.07,shY+.01],['Z']]];
  for(const tl of tails){const p=pth(P,tl);const y0=P(0,shY)[1],y1=P(0,.42)[1];
    wc(p,D.col,{lw:.9,tex:()=>{for(let i=0;i<9;i++){const fx=(((i*37)%11)/11-.5)*.1,fy=lerp(shY-.02,.55,((i*23)%9)/9);const[q0,q1]=P(fx,fy);c.fillStyle=i%3?D.hi:D.lt;c.globalAlpha=.75;c.beginPath();c.ellipse(q0,q1,H*.016,H*.01,i,0,6.283);c.fill()}
      c.globalAlpha=1;const fy0=P(0,.56)[1];c.fillStyle=D.lt;c.fillRect(P(-.2,0)[0],fy0,H*.4,y1-fy0+H*.05);
      for(let i=0;i<16;i++){const fx=(((i*29)%13)/13-.5)*.13,fy=lerp(.43,.55,((i*17)%7)/7);const[q0,q1]=P(fx,fy);c.fillStyle=D.flor[i%4];c.beginPath();c.arc(q0,q1,H*.0075,0,6.283);c.fill()}
      c.strokeStyle=shade(D.col,-.3);c.lineWidth=LW*.5;c.beginPath();c.moveTo(P(-.2,.56)[0],fy0);c.lineTo(P(.2,.56)[0],fy0);c.stroke()}});
    // fringe
    const e=tl[2];c.strokeStyle=D.lt;c.lineWidth=LW*.6;for(let k=0;k<5;k++){const fx=lerp(e[1],tl[1][3],k/4);const[a,b]=P(fx,.45-(k%2)*.005);c.beginPath();c.moveTo(a,b);c.lineTo(a,b+H*.02);c.stroke()}}
  const band=pth(P,[['M',-.07,shY+.05],['Q',0,shY+.075,.07,shY+.05],['L',.075,shY+.0],['Q',0,shY-.03,-.075,shY+.0],['Z']]);
  wc(band,D.col,{lw:1,tex:()=>{for(let i=0;i<6;i++){const[q0,q1]=P(-.06+i*.025,shY+.025+((i*7)%3)*.008);c.fillStyle=i%2?D.hi:D.lt;c.beginPath();c.ellipse(q0,q1,H*.013,H*.008,i,0,6.283);c.fill()}}})}
/* Joy's walking cane: carved, with bright painted bands (from hand to tip) */
function drawCane(seg,H){const[h0,tip]=seg;const top=[h0[0]+(h0[0]-tip[0])*.06,h0[1]-H*.035];
  const p=limbPath([top,tip],H*.017,H*.013);wc(p,'#8a3a2a',{lw:.9});
  const cols=['#e0502c','#f2b33a','#3f8fc9','#5aa86a','#d94a7a','#f2e3c6'];for(let i=0;i<10;i++){const k=.12+i*.085,k2=k+.04;const a=[lerp(top[0],tip[0],k),lerp(top[1],tip[1],k)],b=[lerp(top[0],tip[0],k2),lerp(top[1],tip[1],k2)];
    c.strokeStyle=cols[i%6];c.lineWidth=H*.014;c.lineCap='butt';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  c.lineCap='round';c.fillStyle='#2a1d14';c.beginPath();c.arc(tip[0],tip[1],H*.008,0,6.283);c.fill()}
function drawFace(S,HT,h,t,tx){
  const st=S.st,ex=S._expr,cry=ex==='cry';const blink=!cry&&(st.blink<.12||ex==='shut');const happy=!cry&&ex!=='dizzy'&&(st.wave>0||st.hop>0||ex==='happy');
  // rosy cheeks
  c.fillStyle='rgba(232,110,110,.42)';for(const s2 of[-1,1]){c.beginPath();c.ellipse(...HT(s2*.24+tx,.14),h*.085,h*.055,0,0,6.283);c.fill()}
  // big storybook eyes: dark ovals with a catch-light
  for(const s2 of[-1,1]){const[ex,ey]=HT(s2*.15+tx,.0);
    if(S._expr==='dizzy'){c.strokeStyle=INK;c.lineWidth=LW*1.1;c.lineCap='round';c.beginPath();for(let i=0;i<=26;i++){const a=i*.48+t*6*s2,r=h*.006+i*h*.0022;i?c.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r):c.moveTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r)}c.stroke()} // spiral eyes
    else if(cry){c.strokeStyle=INK;c.lineWidth=LW*1.3;c.lineCap='round';c.beginPath();c.moveTo(ex-s2*h*.055,ey-h*.02);c.quadraticCurveTo(ex,ey+h*.045,ex+s2*h*.06,ey+h*.01);c.stroke()} // squeezed shut, turned down
    else if(blink||happy){c.strokeStyle=INK;c.lineWidth=LW*1.2;c.lineCap='round';c.beginPath();c.arc(ex,ey+h*.025,h*.045,3.5,5.95);c.stroke()}
    else{c.fillStyle='#24160e';c.beginPath();c.ellipse(ex,ey,h*.052,h*.07,0,0,6.283);c.fill();
      c.fillStyle=S.eye;c.beginPath();c.ellipse(ex,ey+h*.018,h*.03,h*.03,0,0,6.283);c.fill();c.fillStyle='#24160e';c.beginPath();c.arc(ex,ey+h*.01,h*.02,0,6.283);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(ex+h*.016,ey-h*.022,h*.016,0,6.283);c.fill();c.beginPath();c.arc(ex-h*.014,ey+h*.022,h*.007,0,6.283);c.fill();
      if(S.lips){c.strokeStyle=INK;c.lineWidth=LW*.9;c.beginPath();c.moveTo(ex+s2*h*.04,ey-h*.045);c.lineTo(ex+s2*h*.068,ey-h*.07);c.stroke()}}
    const bw=S.age==='dad'?1.3:S.age==='girl'||S.age==='mom'?.8:1;c.strokeStyle=S.brow;c.lineWidth=LW*1.3*bw*(ex==='mad'||cry?1.3:1);c.lineCap='round';c.beginPath();if(cry){c.moveTo(...HT(s2*.07+tx,-.17));c.lineTo(...HT(s2*.21+tx,-.11))}else if(ex==='mad'){c.moveTo(...HT(s2*.08+tx,-.07));c.lineTo(...HT(s2*.22+tx,-.15))}else{c.moveTo(...HT(s2*.1+tx,-.12));c.quadraticCurveTo(...HT(s2*.155+tx,-.15),...HT(s2*.21+tx,-.125))}c.stroke()}
  // little button nose
  const nx=tx*1.3;c.fillStyle=shade(S.skin,-.12);c.beginPath();c.ellipse(...HT(nx,.1),h*.03,h*.022,0,0,6.283);c.fill();
  c.strokeStyle=shade(S.skin,-.45);c.lineWidth=LW*.7;c.beginPath();c.arc(...HT(nx,.1),h*.03,.3,2.8);c.stroke();
  const mx=tx*1.1,mw=.1;
  if(happy){const m=new Path2D();m.moveTo(...HT(mx-mw,.2));m.quadraticCurveTo(...HT(mx,.225),...HT(mx+mw,.2));m.quadraticCurveTo(...HT(mx+mw*.6,.32),...HT(mx,.32));m.quadraticCurveTo(...HT(mx-mw*.6,.32),...HT(mx-mw,.2));m.closePath();
    c.fillStyle='#7a2c2a';c.fill(m);c.save();c.clip(m);c.fillStyle='#e07a80';c.beginPath();c.ellipse(...HT(mx,.33),h*.06,h*.05,0,0,6.283);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=LW*.9;c.stroke(m)}
  else if(ex==='dizzy'){c.strokeStyle=INK;c.lineWidth=LW*1.05;c.lineCap='round';c.beginPath();for(let i=0;i<=8;i++){const a=HT(mx-mw+i*mw/4,.25+(i%2?.025:-.01));i?c.lineTo(...a):c.moveTo(...a)}c.stroke()} // wobbly mouth
  else if(cry){const w=Math.sin(t*14)*.01;const m=new Path2D();m.moveTo(...HT(mx-mw*1.4,.33));m.quadraticCurveTo(...HT(mx,.14+w),...HT(mx+mw*1.4,.33));m.quadraticCurveTo(...HT(mx+mw*.7,.42),...HT(mx,.41));m.quadraticCurveTo(...HT(mx-mw*.7,.42),...HT(mx-mw*1.4,.33));m.closePath();
    c.fillStyle='#6a2422';c.fill(m);c.save();c.clip(m);c.fillStyle='#d9656c';c.beginPath();c.ellipse(...HT(mx,.4),h*.06,h*.04,0,0,6.283);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=LW*.9;c.stroke(m); // wailing
    for(const s2 of[-1,1]){const[ex,ey]=HT(s2*.17+tx,.04);const len=h*(.16+.05*Math.sin(t*6+s2));c.strokeStyle='rgba(120,185,240,.9)';c.lineWidth=Math.max(1,h*.04);c.lineCap='round';c.beginPath();c.moveTo(ex,ey);c.quadraticCurveTo(ex+s2*h*.02,ey+len*.5,ex+s2*h*.01,ey+len);c.stroke(); // tear streams
      const ph=(t*1.6+(s2>0?.5:0))%1;c.fillStyle='rgba(140,200,250,.95)';c.beginPath();c.ellipse(ex+s2*h*(.06+ph*.22),ey-h*.02+ph*ph*h*.3-ph*h*.12,h*.022,h*.03,0,0,6.283);c.fill()}} // flying tear drops
  else if(ex==='mad'){c.strokeStyle=INK;c.lineWidth=LW*1.2;c.lineCap='round';c.beginPath();c.moveTo(...HT(mx-mw*.8,.29));c.quadraticCurveTo(...HT(mx,.2),...HT(mx+mw*.8,.29));c.stroke()} // frown
  else{c.strokeStyle=INK;c.lineWidth=LW*1.05;c.lineCap='round';c.beginPath();c.moveTo(...HT(mx-mw*.85,.2));c.quadraticCurveTo(...HT(mx,.29),...HT(mx+mw*.85,.2));c.stroke();
    if(S.lips){c.strokeStyle=S.lips;c.lineWidth=LW*.6;c.beginPath();c.moveTo(...HT(mx-mw*.5,.255));c.quadraticCurveTo(...HT(mx,.27),...HT(mx+mw*.5,.255));c.stroke()}}
  if(S.mustache){const mu=new Path2D();const P2=(a,b)=>HT(mx+a,b);mu.moveTo(...P2(0,.15));mu.quadraticCurveTo(...P2(.07,.12),...P2(.13,.15));mu.quadraticCurveTo(...P2(.17,.2),...P2(.14,.215));mu.quadraticCurveTo(...P2(.07,.195),...P2(0,.205));mu.quadraticCurveTo(...P2(-.07,.195),...P2(-.14,.215));mu.quadraticCurveTo(...P2(-.17,.2),...P2(-.13,.15));mu.quadraticCurveTo(...P2(-.07,.12),...P2(0,.15));mu.closePath();
    wc(mu,S.mustache,{lw:.9,tex:()=>{c.strokeStyle=shade(S.mustache,-.35);c.lineWidth=LW*.5;for(const k of[-.1,-.05,.05,.1]){c.beginPath();c.moveTo(...P2(k,.15));c.lineTo(...P2(k*1.15,.2));c.stroke()}}})}
  if(S.age==='grand'){c.strokeStyle=shade(S.skin,-.3);c.lineWidth=LW*.55;c.lineCap='round';for(const s2 of[-1,1]){const[ex,ey]=HT(s2*.15+tx,0);
      for(const k of[-1,0,1]){c.beginPath();c.moveTo(ex+s2*h*.08,ey+k*h*.025);c.lineTo(ex+s2*h*.12,ey+k*h*.045);c.stroke()}
      c.beginPath();c.moveTo(...HT(mx+s2*(mw+.04),.16));c.quadraticCurveTo(...HT(mx+s2*(mw+.07),.23),...HT(mx+s2*(mw+.04),.29));c.stroke()}}
  if(S.glasses){c.strokeStyle=S.glasses;c.lineWidth=LW*1.15;c.lineJoin='round';const gw=h*.12,gh=h*.085,rr=h*.025;
    for(const s2 of[-1,1]){const[ex,ey]=HT(s2*.15+tx,.01);c.beginPath();if(c.roundRect)c.roundRect(ex-gw,ey-gh,gw*2,gh*2,rr);else c.rect(ex-gw,ey-gh,gw*2,gh*2);
      c.fillStyle='rgba(220,235,250,.14)';c.fill();c.stroke();
      c.beginPath();c.moveTo(ex+s2*gw,ey-gh*.5);c.lineTo(...HT(s2*.385-tx*.5,-.02));c.stroke()}
    const b1=HT(-.15+tx,.01),b2=HT(.15+tx,.01);c.beginPath();c.moveTo(b1[0]+gw,b1[1]-gh*.3);c.quadraticCurveTo((b1[0]+b2[0])/2,b1[1]-gh*.7,b2[0]-gw,b2[1]-gh*.3);c.stroke()}
  if(S.sunnies){const F=S.sunnies;for(const s2 of[-1,1]){const[ex,ey]=HT(s2*.155+tx,.01);const r=h*.115;
      const lp=new Path2D();lp.moveTo(ex-r,ey-r*.55);lp.quadraticCurveTo(ex-s2*r*.2,ey-r*1.15,ex+s2*r*1.25,ey-r*.95);lp.quadraticCurveTo(ex+s2*r*1.15,ey+r*.9,ex,ey+r*.95);lp.quadraticCurveTo(ex-s2*r*1.05,ey+r*.8,ex-s2*r*1.0,ey-r*.2);lp.closePath(); // round cat-eye: upswept outer corner
      c.fillStyle=F.lens;c.fill(lp);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(ex-s2*r*.25,ey-r*.3,r*.28,r*.14,-.5*s2,0,6.283);c.fill();
      c.strokeStyle=INK;c.lineWidth=LW*2.6;c.lineJoin='round';c.stroke(lp);c.strokeStyle=F.frame;c.lineWidth=LW*1.7;c.stroke(lp);
      c.strokeStyle=F.frame;c.lineWidth=LW*1.3;c.beginPath();c.moveTo(ex+s2*r*1.15,ey-r*.6);c.lineTo(...HT(s2*.39-tx*.5,-.03));c.stroke()}
    const b1=HT(-.155+tx,.0),b2=HT(.155+tx,.0);c.strokeStyle=F.frame;c.lineWidth=LW*1.4;c.beginPath();c.moveTo(b1[0]+h*.1,b1[1]-h*.03);c.quadraticCurveTo((b1[0]+b2[0])/2,b1[1]-h*.07,b2[0]-h*.1,b2[1]-h*.03);c.stroke()}
  if(S.age==='dad'){c.strokeStyle=shade(S.skin,-.3);c.lineWidth=LW*.6;for(const s2 of[-1,1]){c.beginPath();c.moveTo(...HT(mx+s2*(mw+.04),.17));c.quadraticCurveTo(...HT(mx+s2*(mw+.06),.23),...HT(mx+s2*(mw+.03),.28));c.stroke()}}
}
function drawBall(p,H){const p2=ell(p[0]+H*.01,p[1],H*.055,H*.033,-.5);wc(p2,'#8a4a2a',{g:[p[0]-H*.04,p[1]-H*.03,p[0]+H*.04,p[1]+H*.03]});
  c.strokeStyle='#f6efe2';c.lineWidth=LW*.9;const a=-.5,cx=p[0]+H*.01,cy=p[1];c.beginPath();c.moveTo(cx-Math.cos(a)*H*.02,cy-Math.sin(a)*H*.02);c.lineTo(cx+Math.cos(a)*H*.02,cy+Math.sin(a)*H*.02);c.stroke();
  for(let k=-2;k<=2;k++){const bx=cx+Math.cos(a)*H*.008*k,by=cy+Math.sin(a)*H*.008*k;c.beginPath();c.moveTo(bx-Math.sin(a)*H*.006,by+Math.cos(a)*H*.006);c.lineTo(bx+Math.sin(a)*H*.006,by-Math.cos(a)*H*.006);c.stroke()}}

/* ================= the labradoodle (side view, curly black-and-white coat, red scarf) ================= */
const DOG={w:'#f7f5f0',b:'#26252b',shade:'rgba(70,90,140,.34)',st:{hop:0,bark:0}};
function drawDog(x,gy,D,t,walk){ // D = height at the shoulder. Standard labradoodle: square build, long legs, deep curly coat
  /* walk may be an options object: {walk, run, face:-1, pitch (rear up, about the hind feet), drop (crouch), headRot, lookUp, tongue:0, eye:'shut', tail (fixed angle), fp:[[x,y],[x,y]] front feet (u units, body frame: near, far)} */
  const O=(walk&&typeof walk==='object')?walk:{walk:!!walk};walk=!!(O.walk||O.run);
  const u=D,st=DOG.st;LW=Math.max(.8,D*.014);LITE=FORCE_LITE||D*(c.getTransform?Math.hypot(c.getTransform().a,c.getTransform().b):1)<60;const jump=st.hop>0?Math.sin(st.hop*Math.PI)*D*.3:0;
  c.fillStyle='rgba(40,50,80,.2)';c.beginPath();c.ellipse(x,gy,D*.7,D*.07,0,0,6.283);c.fill();
  c.save();c.translate(x,gy-jump);if(O.face<0)c.scale(-1,1);if(O.pitch){c.translate(-.38*u,0);c.rotate(O.pitch);c.translate(.38*u,0)}
  const br=Math.sin(t*2.2)*.006,ph=t*(O.run?17:walk?8:0);
  const by=-.6*u+br*u+(O.drop||0)*u; // body centre
  const shX=.34*u,hpX=-.34*u;
  const gait=[[0,0],[1,Math.PI*.5],[2,Math.PI],[3,Math.PI*1.5]];
  const leg=(rootX,rootY,footX,pp,col,front,fi)=>{const sw=walk?Math.sin(ph+pp)*(O.run?.22:.13):0,lift=walk?Math.max(0,Math.cos(ph+pp))*(O.run?.15:.09):0;
    const tg=front&&O.fp?[O.fp[fi][0]*u,O.fp[fi][1]*u]:[footX+sw*u,-.05*u-lift*u];const root=[rootX,rootY];const kn=ik(...root,...tg,.24*u,.23*u,front?-1:1);
    const p=limb([root,kn,tg],.22*u,.14*u,col,{g:[root[0]-.1*u,root[1],root[0]+.1*u,tg[1]],dark:DOG.shade});
    c.save();c.clip(p);c.strokeStyle='rgba(90,105,140,.5)';c.lineWidth=LW*.7;for(const f of[.25,.5,.75]){for(const seg of[[root,kn],[kn,tg]]){const m=[lerp(seg[0][0],seg[1][0],f),lerp(seg[0][1],seg[1][1],f)];c.beginPath();c.arc(m[0]+(f-.5)*.04*u,m[1],.03*u,.5,2.9);c.stroke()}}c.restore();
    wc(curly(tg[0]+.035*u,tg[1]+.005*u,.09*u,.05*u,0,9,.007*u),col,{lw:1,dark:DOG.shade,g:[tg[0],tg[1]-.05*u,tg[0],tg[1]+.05*u]})};
  // far legs (in shade)
  leg(hpX+.02*u,by+.1*u,hpX-.04*u,0,'#d4d7e0',false);leg(shX-.02*u,by+.1*u,shX+.02*u,Math.PI*.5,'#d4d7e0',true,1);
  // tail: a curly plume carried high
  const wag=Math.sin(t*(walk?14:7))*.3+(st.bark>0?Math.sin(t*25)*.3:0);c.save();c.translate(hpX-.14*u,by-.16*u);c.rotate(-.75+(O.tail!==undefined?O.tail:wag));
  for(let k=0;k<4;k++)wc(curly(-k*.025*u,-k*.085*u,.09*u-k*.01*u,.075*u,0,9,.009*u),DOG.w,{g:[10,-k*20-10,-10,-k*20+10],dark:DOG.shade,lw:1.05});c.restore();
  // body with black saddle
  const body=curly(0,by,.52*u,.27*u,-.03,26,.013*u);
  wc(body,DOG.w,{g:[0,by-.27*u,0,by+.27*u],dark:DOG.shade,lw:1.3,tex:()=>{
    c.fillStyle=DOG.b;c.beginPath();c.moveTo(-.34*u,by-.2*u);c.quadraticCurveTo(-.2*u,by-.34*u,.0,by-.3*u);c.quadraticCurveTo(.14*u,by-.3*u,.16*u,by-.16*u);c.quadraticCurveTo(.06*u,by-.02*u,-.08*u,by-.06*u);c.quadraticCurveTo(-.24*u,by-.02*u,-.34*u,by-.2*u);c.fill();
    c.beginPath();c.ellipse(-.38*u,by+.04*u,.09*u,.08*u,0,0,6.283);c.fill();
    c.strokeStyle='rgba(100,110,140,.45)';c.lineWidth=LW*.7;for(let i=0;i<30;i++){const a=((i*47)%31)/31*.9-.45,b2=((i*29)%17)/17*.42-.15;c.beginPath();c.arc(a*u,by+b2*u,.026*u,.4+i,2.9+i);c.stroke()}
    c.strokeStyle='rgba(255,255,255,.22)';for(let i=0;i<10;i++){const a=-.3+((i*13)%9)/9*.42,b2=-.26+((i*7)%5)/5*.16;c.beginPath();c.arc(a*u,by+b2*u,.026*u,.4+i,2.9+i);c.stroke()}}});
  // near legs
  leg(hpX+.08*u,by+.13*u,hpX+.06*u,Math.PI,DOG.w,false);leg(shX+.04*u,by+.13*u,shX+.1*u,Math.PI*1.5,DOG.w,true,0);
  // chest fluff + neck
  wc(curly(shX+.14*u,by-.06*u,.16*u,.22*u,.25,11,.011*u),DOG.w,{g:[shX,by-.25*u,shX,by+.2*u],dark:DOG.shade,lw:1.1});
  const hb=Math.sin(t*1.7)*.015*u+(st.bark>0?-Math.abs(Math.sin(st.bark*Math.PI*5))*.04*u:0);const tilt=Math.sin(t*.8)*.07-(st.bark>0?.12:0)+(O.headRot||0)-(O.lookUp||0)*.45;
  const hx=shX+.24*u,hy=by-.54*u+hb;
  // red knitted scarf at the base of the neck
  wc(curly(shX+.2*u,by-.38*u,.14*u,.2*u,.35,11,.01*u),DOG.w,{g:[shX+.1*u,by-.55*u,shX+.3*u,by-.2*u],dark:DOG.shade,lw:1.1});
  const sx=shX+.2*u,sy=by-.22*u;const scp=new Path2D();scp.moveTo(sx-.15*u,sy-.06*u);scp.quadraticCurveTo(sx,sy+.06*u,sx+.17*u,sy-.06*u);scp.lineTo(sx+.15*u,sy-.16*u);scp.quadraticCurveTo(sx,sy-.06*u,sx-.13*u,sy-.17*u);scp.closePath();
  wc(scp,'#b8322e',{lw:1.1,tex:()=>{c.strokeStyle='rgba(255,230,220,.55)';c.lineWidth=LW*.7;for(let k=0;k<7;k++){const kx=sx-.13*u+k*.045*u;c.beginPath();c.moveTo(kx,sy-.16*u+Math.abs(k-3)*.012*u);c.lineTo(kx,sy-.06*u+Math.abs(k-3)*.012*u);c.stroke()}}});
  const fl=Math.sin(t*2.4)*.025*u;const tl=new Path2D();tl.moveTo(sx-.02*u,sy-.03*u);tl.quadraticCurveTo(sx-.05*u+fl,sy+.1*u,sx-.07*u+fl,sy+.2*u);tl.lineTo(sx+.03*u+fl,sy+.2*u);tl.quadraticCurveTo(sx+.04*u,sy+.08*u,sx+.07*u,sy-.03*u);tl.closePath();
  wc(tl,'#a82c29',{lw:1});c.strokeStyle='#f3e6d8';c.lineWidth=LW;for(let k=0;k<4;k++){c.beginPath();c.moveTo(sx-.06*u+fl+k*.03*u,sy+.2*u);c.lineTo(sx-.065*u+fl+k*.03*u,sy+.25*u);c.stroke()}
  c.save();c.translate(hx,hy);c.rotate(tilt);c.scale(1.1,1.1);
  // head: domed skull with a soft top-knot, long fluffy muzzle and beard
  wc(curly(-.03*u,-.02*u,.23*u,.22*u,0,15,.012*u),DOG.w,{g:[0,-.22*u,0,.22*u],dark:DOG.shade,lw:1.2});
  wc(curly(.2*u,.08*u,.17*u,.13*u,.15,12,.011*u),DOG.w,{g:[.2*u,-.05*u,.2*u,.21*u],dark:DOG.shade,lw:1.1});
  wc(curly(.17*u,.19*u,.12*u,.075*u,0,10,.008*u),'#eceae4',{lw:1,dark:DOG.shade,g:[0,.12*u,0,.27*u]});
    // dark fur around the eye, eye peeking through the fluff
  c.fillStyle='rgba(38,37,43,.9)';c.beginPath();c.ellipse(.07*u,-.03*u,.058*u,.048*u,-.25,0,6.283);c.fill();
  if(O.eye==='shut'){c.strokeStyle='#f3efe6';c.lineWidth=LW*1.2;c.beginPath();c.arc(.07*u,-.045*u,.035*u,.4,2.7);c.stroke()}else{
  c.fillStyle='#2c1a10';c.beginPath();c.ellipse(.07*u,-.03*u,.042*u*(O.eye==='wide'?1.2:1),.046*u*(O.eye==='wide'?1.2:1),0,0,6.283);c.fill();
  c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(.085*u,-.05*u,.015*u,0,6.283);c.fill();c.beginPath();c.arc(.06*u,-.015*u,.006*u,0,6.283);c.fill()}
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=LW*.9;c.beginPath();c.arc(.05*u,-.07*u,.06*u,3.5,5.3);c.stroke(); // fluffy brow
  // nose and mouth
  wc(ell(.36*u,.035*u,.05*u,.04*u),DOG.b,{lw:1});c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(.35*u,.02*u,.012*u,0,6.283);c.fill();
  c.strokeStyle=INK;c.lineWidth=LW*.9;c.beginPath();c.moveTo(.36*u,.075*u);c.quadraticCurveTo(.32*u,.15*u,.21*u,.135*u);c.stroke();
  const pant=(Math.sin(t*6)+1)/2*(O.tongue===0?0:1);const open=st.bark>0?.04:0;if(O.tongue!==0||st.bark>0){c.fillStyle='#e07a88';c.strokeStyle=INK;c.lineWidth=LW*.8;c.beginPath();c.ellipse(.27*u,(.17+pant*.025+open)*u,.04*u,(.055+pant*.02+open)*u,.2,0,6.283);c.fill();c.stroke();
  c.strokeStyle='rgba(180,60,80,.6)';c.beginPath();c.moveTo(.27*u,(.14+open)*u);c.lineTo(.27*u,(.2+pant*.03+open)*u);c.stroke()}
  // long floppy black ear, hanging from the top of the head
  const ef=Math.sin(t*(walk?10:2.5))*.1+(st.hop>0?Math.sin(st.hop*Math.PI)*-.5:0);c.save();c.translate(-.15*u,-.1*u);c.rotate(.18+ef);
  wc(curly(0,.17*u,.095*u,.21*u,0,12,.01*u),DOG.b,{g:[-.05*u,0,.05*u,.36*u],dark:'rgba(0,0,0,.4)',lw:1.1});
  c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=LW*.7;for(const k of[.07,.15,.23,.31]){c.beginPath();c.arc(0,k*u,.045*u,.4,2.6);c.stroke()}c.restore();
  c.restore();
  if(st.bark>0&&st.bark<.7&&!O.noWoof){c.fillStyle='#3b2a20';c.font=`700 ${Math.round(D*.2)}px Nunito, sans-serif`;c.fillText('Woof!',hx+.2*u,hy-.32*u)}
  c.restore();return{top:gy-jump-1.5*D}}

/* ================= the bearded dragon (Santa hat) ================= */
const DRG={st:{happy:0}};
function drawDragon(x,gy,L,t){ // L = nose-to-tail length
  const u=L,st=DRG.st;LW=Math.max(.8,L*.009);LITE=FORCE_LITE||L*(c.getTransform?Math.hypot(c.getTransform().a,c.getTransform().b):1)<90;const sand='#d9a25e',dk='#93602e',belly='#efd09a',pale='#f3d7a2';
  c.fillStyle='rgba(40,50,80,.2)';c.beginPath();c.ellipse(x-.05*u,gy,u*.42,u*.035,0,0,6.283);c.fill();
  c.save();c.translate(x,gy);
  const bob=(t%5<.7)?-Math.abs(Math.sin(t*12))*.02*u:0,happy=st.happy>0;const puff=happy?Math.min(1,st.happy*3,(2.4-st.happy)*3):0;
  const legL=(root,knee,foot,col)=>{limb([root,knee,foot],.055*u,.035*u,col,{g:[root[0],root[1],root[0],foot[1]],dark:'rgba(90,50,10,.3)'});
    c.strokeStyle=INK;c.lineWidth=LW*.9;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(foot[0],foot[1]);c.lineTo(foot[0]+k*.018*u+.01*u,foot[1]+.012*u);c.stroke()}};
  // far legs
  legL([.1*u,-.08*u],[.16*u,-.1*u],[.19*u,-.01*u],shade(sand,-.2));legL([-.17*u,-.07*u],[-.12*u,-.1*u],[-.1*u,-.01*u],shade(sand,-.2));
  // tail
  const sw=Math.sin(t*1.2)*.02*u;const tail=new Path2D();tail.moveTo(-.2*u,-.12*u);tail.bezierCurveTo(-.36*u,-.1*u,-.48*u,-.02*u,-.66*u,-.03*u+sw);tail.quadraticCurveTo(-.68*u,-.02*u+sw,-.66*u,-.014*u+sw);tail.bezierCurveTo(-.48*u,-.005*u,-.36*u,-.025*u,-.2*u,-.035*u);tail.closePath();
  wc(tail,sand,{g:[0,-.1*u,0,0],dark:'rgba(90,50,10,.35)',tex:()=>{c.strokeStyle=dk;c.lineWidth=.02*u;for(let k=0;k<6;k++){const tx=-.27-k*.06;c.beginPath();c.moveTo(tx*u,-.085*u+k*.009*u);c.lineTo((tx-.012)*u,-.03*u+k*.003*u);c.stroke()}}});
  // body: broad and flat with spiky sides
  const body=new Path2D();body.moveTo(-.22*u,-.1*u);body.bezierCurveTo(-.12*u,-.2*u,.1*u,-.21*u,.22*u,-.15*u);body.lineTo(.24*u,-.06*u);body.bezierCurveTo(.1*u,-.02*u,-.1*u,-.02*u,-.22*u,-.035*u);body.closePath();
  wc(body,sand,{g:[0,-.2*u,0,-.02*u],dark:'rgba(90,50,10,.32)',tex:()=>{
    c.fillStyle='rgba(150,90,40,.35)';for(let i=0;i<40;i++){const a=((i*37)%41)/41*.42-.2,b=-.17+((i*23)%19)/19*.12;c.beginPath();c.arc(a*u,b*u,.007*u,0,6.283);c.fill()}
    c.fillStyle=pale;for(let k=0;k<4;k++){const cx=(-.12+k*.09)*u,cy=-.165*u;c.beginPath();c.moveTo(cx-.035*u,cy+.02*u);c.lineTo(cx,cy-.015*u);c.lineTo(cx+.035*u,cy+.02*u);c.lineTo(cx,cy+.005*u);c.closePath();c.fill()}
    c.fillStyle=belly;c.beginPath();c.ellipse(0,-.035*u,.2*u,.025*u,0,0,6.283);c.fill()}});
  // side spikes
  c.strokeStyle=INK;c.lineWidth=LW*.6;for(let k=0;k<14;k++){const cx=(-.19+k*.031)*u,cy=(-.065-Math.sin(k/13*Math.PI)*.01)*u;c.fillStyle=k%2?pale:'#e6b878';c.beginPath();c.moveTo(cx-.01*u,cy+.004*u);c.lineTo(cx-.002*u,cy-.02*u);c.lineTo(cx+.009*u,cy+.004*u);c.closePath();c.fill();c.stroke()}
  // near legs (front one waves: real dragons wave!)
  legL([-.15*u,-.06*u],[-.21*u,-.04*u],[-.2*u,-.005*u],sand);
  if(happy){const w=Math.sin(t*8)*.03*u;legL([.15*u,-.08*u],[.22*u,-.12*u],[.24*u+w,-.2*u],sand)}else legL([.15*u,-.07*u],[.21*u,-.06*u],[.2*u,-.005*u],sand);
  // head: wide triangular with the spiky beard
  c.save();c.translate(.2*u,-.11*u+bob);c.rotate(-.05);c.scale(1.05,1.05);
  const beard=new Path2D();beard.moveTo(.0,.02*u);for(let k=0;k<7;k++){const bx2=(.01+k*.03)*u;beard.lineTo(bx2+.012*u,(.06+puff*.035-(k%2)*.012)*u);beard.lineTo(bx2+.026*u,.025*u)}beard.lineTo(.22*u,.02*u);beard.closePath();
  wc(beard,puff>0?shade('#3a2418',.1*(1-puff)):'#b98446',{lw:.9});
  const hd=new Path2D();hd.moveTo(-.02*u,-.08*u);hd.quadraticCurveTo(.1*u,-.12*u,.2*u,-.05*u);hd.lineTo(.235*u,-.02*u);hd.quadraticCurveTo(.23*u,.025*u,.19*u,.03*u);hd.lineTo(-.01*u,.035*u);hd.closePath();
  wc(hd,'#e2ad68',{g:[0,-.1*u,0,.04*u],dark:'rgba(90,50,10,.32)',tex:()=>{c.fillStyle='rgba(150,90,40,.35)';for(let i=0;i<14;i++){c.beginPath();c.arc((.02+((i*13)%11)/11*.17)*u,(-.06+((i*7)%5)/5*.07)*u,.006*u,0,6.283);c.fill()}}});
  // head spikes behind the eye
  c.fillStyle=pale;c.strokeStyle=INK;c.lineWidth=LW*.7;for(let k=0;k<4;k++){const cx=(-.0+k*.02)*u,cy=(-.07-k*.006)*u;c.beginPath();c.moveTo(cx-.01*u,cy+.01*u);c.lineTo(cx-.012*u,cy-.03*u);c.lineTo(cx+.01*u,cy+.005*u);c.closePath();c.fill();c.stroke()}
  // brow ridge + eye
  c.strokeStyle=INK;c.lineWidth=LW;c.beginPath();c.moveTo(.06*u,-.06*u);c.quadraticCurveTo(.1*u,-.085*u,.14*u,-.06*u);c.stroke();
  const blink=(t%4.3)<.13;if(blink){c.beginPath();c.moveTo(.08*u,-.04*u);c.lineTo(.13*u,-.04*u);c.stroke()}
  else{c.fillStyle='#7a4a20';c.beginPath();c.ellipse(.105*u,-.04*u,.03*u,.028*u,0,0,6.283);c.fill();c.fillStyle='#d99a30';c.beginPath();c.arc(.107*u,-.04*u,.022*u,0,6.283);c.fill();c.fillStyle='#120a04';c.beginPath();c.arc(.109*u,-.039*u,.014*u,0,6.283);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(.114*u,-.048*u,.006*u,0,6.283);c.fill()}
  // mouth + nostril, tongue flick
  c.strokeStyle=INK;c.lineWidth=LW*.9;c.beginPath();c.moveTo(.23*u,.0);c.quadraticCurveTo(.14*u,.015*u,.05*u,.005*u);c.stroke();c.fillStyle='#3a2416';c.beginPath();c.arc(.215*u,-.03*u,.004*u,0,6.283);c.fill();
  if((t%3.1)<.25){c.strokeStyle='#e0546a';c.lineWidth=LW*1.5;c.beginPath();c.moveTo(.235*u,.005*u);c.lineTo(.28*u,.01*u);c.stroke()}
  // Santa hat
  c.save();c.translate(.08*u,-.1*u);c.rotate(-.25);const hat=new Path2D();hat.moveTo(-.05*u,0);hat.quadraticCurveTo(-.01*u,-.11*u,.1*u,-.09*u+Math.sin(t*2)*.005*u);hat.quadraticCurveTo(.03*u,-.05*u,.055*u,0);hat.closePath();
  wc(hat,'#c0352f',{g:[0,-.1*u,0,0]});wc(circ(.1*u,-.09*u,.017*u),'#fbf8f2',{lw:.8});wc(ell(0,0,.065*u,.018*u),'#fbf8f2',{lw:.9});c.restore();
  c.restore();
  c.restore();return{top:gy-.3*u}}

window.FAMILY={use:x=>{c=x},lite:v=>{FORCE_LITE=!!v},FAM,byId:Object.fromEntries(FAM.map(s=>[s.id,s])),DOG,DRG,drawPerson,drawDog,drawDragon,shade,wc,limb,curly,ik,reach,drawCane};
})();
