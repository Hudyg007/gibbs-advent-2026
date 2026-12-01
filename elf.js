/* The family's shelf elf: red suit, pointed hat, white scalloped collar, rosy cheeks. Hides somewhere new every day of December. */
(function(){
const lerpE=(a,b,k)=>a+(b-a)*k;const INK='#2a1d14',RED='#c8262f',RED_DK='#8e1820',SKIN='#f7d2b2',CHEEK='rgba(232,96,96,.55)';
function limb(c,a,b,cc,w,col){c.lineCap='round';c.strokeStyle=INK;c.lineWidth=w+.03;c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(b[0],b[1],cc[0],cc[1]);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function hand(c,x,y){c.fillStyle=SKIN;c.strokeStyle=INK;c.lineWidth=.014;c.beginPath();c.arc(x,y,.032,0,6.283);c.fill();c.stroke()}
function head(c,x,y,t,tilt=0,happy=0,o={}){c.save();c.translate(x,y);c.rotate(tilt);
  if(o.antlers){c.strokeStyle='#6b4524';c.lineCap='round';c.lineWidth=.03;[[-1,0],[1,.6]].forEach(([d,p])=>{const w=Math.sin(t*2+p)*.02;c.beginPath();c.moveTo(.06*d,-.12);c.lineTo(.17*d,-.3+w);c.moveTo(.12*d,-.22);c.lineTo(.22*d,-.24+w);c.moveTo(.15*d,-.27);c.lineTo(.12*d,-.37+w);c.stroke()})}
  if(!o.nohat){
  // hat: a tall felt cone that flops a little
  const flop=Math.sin(t*1.6)*.03;c.fillStyle=RED;c.strokeStyle=INK;c.lineWidth=.016;c.beginPath();c.moveTo(-.135,-.07);c.quadraticCurveTo(-.08,-.32,.12+flop,-.5);c.quadraticCurveTo(.07,-.28,.14,-.07);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=.02;c.beginPath();c.moveTo(-.07,-.12);c.quadraticCurveTo(-.03,-.28,.08+flop,-.42);c.stroke();}
  // face
  const fg=c.createRadialGradient(-.03,-.04,.02,0,0,.15);fg.addColorStop(0,'#fde3cc');fg.addColorStop(1,SKIN);c.fillStyle=fg;c.strokeStyle=INK;c.lineWidth=.016;c.beginPath();c.ellipse(0,0,.13,.14,0,0,6.283);c.fill();c.stroke();
  c.fillStyle='#6b3f1d';c.beginPath();c.moveTo(-.13,-.06);c.quadraticCurveTo(-.06,-.1,.0,-.085);c.quadraticCurveTo(.08,-.1,.13,-.06);c.quadraticCurveTo(.06,-.13,-.13,-.06);c.fill();// a little fringe of hair
  if(!o.nohat){c.fillStyle=RED;c.beginPath();c.moveTo(-.145,-.06);c.quadraticCurveTo(0,-.12,.15,-.06);c.lineTo(.14,-.09);c.quadraticCurveTo(0,-.15,-.14,-.09);c.closePath();c.fill()}else{c.fillStyle='#6b3f1d';c.beginPath();c.ellipse(0,-.1,.12,.05,0,Math.PI,0);c.fill()}
  // big side-glancing eyes (the classic mischievous look)
  const blink=(t%4.3)<.12;const look=o.look!==undefined?o.look:Math.sin(t*.7)>.3?.012:-.004;const wink=o.wink&&(t%3)<.6;
  [[-.045,-.01],[.05,-.01]].forEach(([ex,ey],ei)=>{if(blink||happy>0||(wink&&ei===1)){c.strokeStyle=INK;c.lineWidth=.014;c.beginPath();c.arc(ex,ey+.008,.028,happy>0?Math.PI*1.1:.15,happy>0?Math.PI*1.9:Math.PI-.15);c.stroke();return}
    c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.ellipse(ex,ey,.033,.04,0,0,6.283);c.fill();c.stroke();
    c.fillStyle='#3f78c4';c.beginPath();c.arc(ex+.012+look,ey+.004,.022,0,6.283);c.fill();c.fillStyle='#14203a';c.beginPath();c.arc(ex+.014+look,ey+.005,.011,0,6.283);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(ex+.006+look,ey-.006,.006,0,6.283);c.fill()});
  c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();if(o.grumpy){c.lineWidth=.016;c.moveTo(-.075,-.08);c.lineTo(-.02,-.055);c.moveTo(.025,-.055);c.lineTo(.08,-.08)}else{c.moveTo(-.07,-.06);c.quadraticCurveTo(-.045,-.075,-.02,-.062);c.moveTo(.025,-.062);c.quadraticCurveTo(.05,-.078,.08,-.062)}c.stroke();
  c.fillStyle=CHEEK;c.beginPath();c.arc(-.08,.045,.028,0,6.283);c.arc(.09,.045,.028,0,6.283);c.fill();
  c.fillStyle='#f0b896';c.beginPath();c.arc(.012,.03,.016,0,6.283);c.fill();
  c.strokeStyle='#8a2a2a';c.lineWidth=.014;c.beginPath();if(o.grumpy)c.arc(.012,.09,.035,Math.PI+.6,-.6);else if(o.tongue){c.ellipse(.03,.065,.025,.018,0,0,6.283)}else c.arc(.012,.05,.04,.35,Math.PI-.5);c.stroke();
  if(o.tongue){c.strokeStyle='#8a2a2a';c.lineWidth=.05;c.lineCap='round';c.beginPath();c.moveTo(.03,.065);c.lineTo(.03+o.tongue,.07);c.stroke();c.strokeStyle='#e8798a';c.lineWidth=.034;c.stroke()}
  c.restore()}
function collar(c,x,y){c.fillStyle='#fbf7ee';c.strokeStyle=INK;c.lineWidth=.014;c.beginPath();c.moveTo(x-.15,y-.01);const n=6;for(let i=0;i<=n;i++){const px=x-.15+.3*i/n;c.lineTo(px,y-.01);if(i<n)c.lineTo(px+.025,y+.07)}c.lineTo(x+.15,y-.02);c.quadraticCurveTo(x,y-.06,x-.15,y-.01);c.closePath();c.fill();c.stroke()}
function torso(c,x,y){const g=c.createLinearGradient(x-.1,0,x+.1,0);g.addColorStop(0,RED_DK);g.addColorStop(.45,RED);g.addColorStop(1,RED_DK);c.fillStyle=g;c.strokeStyle=INK;c.lineWidth=.016;c.beginPath();c.moveTo(x-.085,y-.34);c.quadraticCurveTo(x-.13,y-.15,x-.11,y);c.lineTo(x+.11,y);c.quadraticCurveTo(x+.13,y-.15,x+.085,y-.34);c.closePath();c.fill();c.stroke()}
/* pose: sit (bottom on an edge, legs dangling), fish (sitting on ice with a rod), hang (holding on with both hands), legs (stuck upside down in a chimney), peek (just head and hands over an edge) */
window.drawElf=function(c,x,y,s,pose,face,t,happy=0,o={}){c.save();c.translate(x,y);c.scale(face*s,s);c.lineJoin='round';
  const wave=happy>0?Math.sin(t*12)*.25:0;
  if(pose==='legs'){c.scale(1.5,1.5);const k1=Math.sin(t*7)*.1,k2=Math.sin(t*7+2)*.1;c.fillStyle=RED_DK;c.strokeStyle=INK;c.lineWidth=.014;c.beginPath();c.ellipse(0,-.01,.11,.07,0,Math.PI,0);c.fill();c.stroke();
    limb(c,[-.045,-.05],[-.07+k1*.4,-.25],[-.12+k1,-.45],.07,RED);limb(c,[.045,-.05],[.07+k2*.4,-.25],[.12+k2,-.44],.07,RED);
    [[-.12+k1,-.45,-1],[.12+k2,-.44,1]].forEach(([fx,fy,d])=>{c.fillStyle=RED_DK;c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.moveTo(fx-.03*d,fy+.02);c.quadraticCurveTo(fx+.02*d,fy-.06,fx+.09*d,fy-.05);c.quadraticCurveTo(fx+.06*d,fy-.02,fx+.03*d,fy+.03);c.closePath();c.fill();c.stroke()});
    if((t%3)<.6){c.fillStyle='rgba(70,70,80,.35)';c.beginPath();c.arc(.16,-.12-(t%3)*.25,.04+(t%3)*.09,0,6.283);c.fill()}
    c.restore();return}
  if(pose==='peek'){c.save();c.beginPath();c.rect(-1,-2,2,2);c.clip();const bob=Math.sin(t*2)*.02;head(c,0,-.11+bob,t,.08,happy,o);c.restore();hand(c,-.12,-.005);hand(c,.13,-.005-(happy>0?.08+wave*.2:0));c.restore();return}
  if(pose==='hang'){const sw=o.still?0:Math.sin(t*1.8)*.12;c.rotate(sw);
    const k=Math.sin(t*3)*.06;limb(c,[-.045,.74],[-.06,.9],[-.05-k,1.05],.06,RED);limb(c,[.045,.74],[.06,.9],[.06+k,1.04],.06,RED);
    torso(c,0,.76);collar(c,0,.42);head(c,0,.3,t,.3-sw*.6,happy,o);
    limb(c,[-.09,.44],[-.2,.3],[-.16,.02],.05,RED);limb(c,[.09,.44],[.2,.3],[.16,.02],.05,RED);hand(c,-.16,0);hand(c,.16,0);c.restore();return}
  if(pose==='stand'||pose==='lie'){if(pose==='lie')c.rotate(-Math.PI/2);c.translate(0,-.3);
    const lie=pose==='lie',sp=lie?(Math.sin(t*3)*.5+.5):0,arms=o.arms||'down';
    limb(c,[-.045,-.01],[-.06-sp*.08,.15],[-.06-sp*.2,.3],.062,RED_DK);limb(c,[.045,-.01],[.06+sp*.08,.15],[.06+sp*.2,.3],.062,RED);
    [[-.06-sp*.2,.3,-1],[.06+sp*.2,.3,1]].forEach(([fx,fy,d])=>{c.fillStyle=RED_DK;c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.ellipse(fx+.025*d,fy+.01,.045,.022,0,0,6.283);c.fill();c.stroke()});
    torso(c,0,0);
    const A={down:[[-.17,-.15,-.15,-.01],[.17,-.15,.15,-.01]],out:[[-.25,-.32,-.38,-.36],[.25,-.32,.38,-.36]],up:[[-.18,-.45,-.16,-.6],[.18,-.45,.16,-.6]],hold:[[-.14,-.2,-.06,-.12],[.17,-.2,.24,-.14]],tug:[[-.18,-.22,-.24,-.32],[.18,-.22,.24,-.32]]}[arms]||[[-.17,-.15,-.15,-.01],[.17,-.15,.15,-.01]];
    let a2=A;if(lie){const k=sp;a2=[[-.25,-.3+k*.1,-.3-k*.05,-.5+k*.3],[.25,-.3+k*.1,.3+k*.05,-.5+k*.3]]}
    if(arms==='wave'&&!lie){const w=Math.sin(t*10)*.08;a2=[[-.17,-.15,-.15,-.01],[.2,-.42,.22+w,-.6]]}
    if(happy>0&&!lie){a2=[a2[0],[.2,-.38,.22+wave*.2,-.55]]}
    a2.forEach(([bx,by,hx,hy],i)=>{const sx=i?.08:-.08;limb(c,[sx,-.3],[bx,by],[hx,hy],.05,RED);hand(c,hx,hy)});
    collar(c,0,-.34);head(c,0,-.48,t,lie?0:Math.sin(t*.9)*.05,happy,o);c.restore();return}
  // sit / fish
  const sw=Math.sin(t*2.2)*.06,fish=pose==='fish';
  if(fish){limb(c,[-.04,-.01],[.1,-.03],[.24,0],.06,RED);limb(c,[.04,-.01],[.16,-.02],[.3,.005],.06,RED)}
  else{limb(c,[-.06,-.01],[.06,0],[.04+sw,.3],.062,RED_DK);limb(c,[.05,-.01],[.2,-.01],[.19-sw,.3],.062,RED);
    [[.04+sw,.3],[.19-sw,.3]].forEach(([fx,fy])=>{c.fillStyle=RED_DK;c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.ellipse(fx+.02,fy+.01,.04,.022,.2,0,6.283);c.fill();c.stroke()})}
  limb(c,[-.08,-.3],[-.16,-.15],[-.14,-.01],.05,RED);hand(c,-.14,-.01);
  torso(c,0,0);
  if(happy>0){limb(c,[.08,-.3],[.2,-.38],[.22+wave*.2,-.55],.05,RED);hand(c,.22+wave*.2,-.55)}
  else if(fish){limb(c,[.08,-.3],[.16,-.2],[.18,-.12],.05,RED);hand(c,.18,-.12);c.strokeStyle='#6b3f1d';c.lineWidth=.02;c.beginPath();c.moveTo(.14,-.06);c.lineTo(.62,-.5);c.stroke();
    const ck=o.catch||0,ly=lerpE(.12+Math.sin(t*3)*.02,-.25,ck);c.fillStyle='#2a4a6e';c.beginPath();c.ellipse(.64,.15,.09,.03,0,0,6.283);c.fill();c.strokeStyle='rgba(42,29,20,.7)';c.lineWidth=.007;c.beginPath();c.moveTo(.62,-.5);c.lineTo(.64,ly);c.stroke();
    if(ck>0){c.save();c.translate(.64,ly);c.rotate(Math.sin(t*6)*.2);c.fillStyle='#e9e2d0';c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.moveTo(-.03,0);c.lineTo(.03,0);c.lineTo(.03,.13);c.quadraticCurveTo(.03,.19,-.04,.19);c.lineTo(-.09,.19);c.quadraticCurveTo(-.12,.13,-.05,.12);c.lineTo(-.03,.12);c.closePath();c.fill();c.stroke();c.fillStyle='#c8262f';c.fillRect(-.03,.02,.06,.025);c.fillRect(-.03,.06,.06,.025);c.restore()}}
  else{limb(c,[.08,-.3],[.16,-.15],[.15,-.01],.05,RED);hand(c,.15,-.01)}
  collar(c,0,-.34);head(c,0,-.48,t,Math.sin(t*.9)*.05,happy,o);
  c.restore()};

/* one spot per day: [x, y, painting (0 forest, 1 village, 2 North Pole), pose, facing, what to say when found]. 'door' means he is hiding inside that day's door. */
window.ELF_SPOTS={
1:[.5115,.348,1,'hang',1,'Found him! He climbed the big tree for the best view of the village.'],
2:[.4486,.335,1,'legs',1,'Uh oh, he tried to go down the chimney like Santa and got stuck!'],
3:[.37,.735,1,'fish',1,'He’s ice fishing on the pond. No luck yet!'],
4:[.53,.874,1,'sit',1,'He’s sitting on the bridge, dangling his feet over the stream.'],
5:[.688,.258,1,'hang',-1,'He’s hanging off the clock tower. Hold on tight!'],
6:'door',
7:[.78,.748,1,'hang',1,'He’s swinging from a lamp post. Wheee!'],
8:[.506,.632,1,'sit',1,'He’s perched on the lamp post just below the big tree, like a little bird.'],
9:[.44,.4605,1,'sit',1,'He’s on the bakery sign, waiting for the cookies to come out.'],
10:[.308,.804,2,'sit',1,'He’s riding on the roof of the North Pole Express!'],
11:[.7998,.251,1,'legs',-1,'Stuck in a chimney again! He never learns.'],
12:[.649,.4766,1,'sit',-1,'He’s sitting on the toy shop sign, peeking at the toys.'],
13:'door',
14:[.328,.633,0,'sit',1,'He’s riding a deer through the forest!'],
15:[.521,.362,2,'hang',1,'He’s swinging from the candy cane pole at the North Pole.'],
16:[.757,.835,1,'sit',-1,'He’s balancing on a fence post.'],
17:[.807,.302,0,'legs',1,'He got stuck in the forest cabin’s chimney!'],
18:[.582,.687,1,'sit',1,'He’s perched on a lamp post by the road, keeping watch.'],
19:[.309,.67,2,'peek',1,'He’s popping out of a present at the North Pole!'],
20:'door',
21:[.9287,.224,1,'legs',1,'Another chimney! Somebody help him out.'],
22:[.0953,.573,1,'legs',-1,'Legs in a chimney… that can only be one elf.'],
23:[.2762,.7915,1,'sit',1,'He stole the snowman’s hat spot!'],
24:'door',
};
})();
window.ELF_HINTS={1:'He wanted the best view in the whole village. Look up, up, up in the town square!',2:'He thinks he’s Santa. Check the rooftops near the bakery…',3:'Somewhere icy, hoping for a bite.',4:'Listen for running water and look for stones.',5:'Tick tock! He’s high above the shops.',6:'He’s closer than you think. Open today’s door!',7:'A lamp near the toy shop is swinging…',8:'He’s up high where the lights glow.',9:'Follow your nose to the sweetest shop.',10:'All aboard! Head to the North Pole.',11:'Rooftops again! Look on the right side of the village.',12:'Look where the toys are sold.',13:'Today’s door is hiding a secret.',14:'Head into the forest and look for antlers.',15:'Something red and white and stripy at the North Pole.',16:'Down near the fence by the road.',17:'Woodsmoke in the forest…',18:'Look along the road that runs down the middle of the village.',19:'A present at the North Pole is wiggling!',20:'Open today’s door to find him.',21:'Far right rooftops. Little chimney!',22:'Far left side of the village. Look for kicking feet.',23:'Ask the snowman where his hat went.',24:'It’s Christmas Eve! He’s waiting behind today’s door.'};
