/* Tap gags for the animals and the sled/skates in the video village.
   Each gag was pre-recorded from the live drawing (gagrec.js) as a small clip of just its corner of the panel.
   Tap the animal and its clip plays over the video in exactly that spot, feathered at the edges, then fades back.
   GAGCLIPS.tap(u,y,k) (painting px of panel k) -> true when it started or is playing a gag.
   GAGCLIPS.frame(ctx,sx,sy,sc) each video frame (sx,sy,sc = the video strip's screen offset and scale). */
(function(){
const META=/*META*/{"owl":{"rect":[459,43,306,322],"panel":0,"frames":150},"fox":{"rect":[1149,817,536,262],"panel":0,"frames":168},"deer":{"rect":[535,533,276,306],"panel":0,"frames":168},"rabbit":{"rect":[1570,817,260,208],"panel":0,"frames":150},"sled":{"rect":[1026,763,490,184],"panel":0,"frames":150},"skates":{"rect":[1026,763,490,184],"panel":0,"frames":150},"fire":{"rect":[1609,411,260,246],"panel":0,"frames":84},"reindeer":{"rect":[1260,12,398,552],"panel":2,"frames":160},"snowman":{"rect":[440,850,110,170],"panel":1,"frames":77}}/*END*/;
const HIT={ // painting px hit boxes, same as the live patches' tap()
  owl:[0,775,905,225,410],skates:[0,1762,1890,1178,1285],sled:[0,1515,1795,1112,1280],deer:[0,790,1060,820,1150],
  rabbit:[0,2150,2380,1225,1375],fox:[0,1796,2134,1266,1514],fire:[0,2240,2360,740,880],reindeer:[2,2030,2148,610,728],snowman:[1,690,830,1170,1460]};
const ORDER=['owl','skates','sled','deer','rabbit','fox','fire','reindeer','snowman'];
const F=14; // feather width in video px
const G={};let loaded=false;
function load(){if(loaded)return;loaded=true;for(const n of ORDER){const m=META[n];if(!m)continue;
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src='v/gag_'+n+'.mp4?v=5n0wm4n1';
  const [x,y,w,h]=m.rect;const off=document.createElement('canvas');off.width=w;off.height=h;
  const mask=document.createElement('canvas');mask.width=w;mask.height=h;const c=mask.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-in';
  // no soft edge where the clip meets the video's own border (else the still painting shows through there)
  const eL=x>1,eR=x+w<1918,eT=y>1,eB=y+h<1078,Z='rgba(0,0,0,0)';
  const gx=c.createLinearGradient(0,0,w,0);gx.addColorStop(0,eL?Z:'#000');gx.addColorStop(F/w,'#000');gx.addColorStop(1-F/w,'#000');gx.addColorStop(1,eR?Z:'#000');c.fillStyle=gx;c.fillRect(0,0,w,h);
  const gy=c.createLinearGradient(0,0,0,h);gy.addColorStop(0,eT?Z:'#000');gy.addColorStop(F/h,'#000');gy.addColorStop(1-F/h,'#000');gy.addColorStop(1,eB?Z:'#000');c.fillStyle=gy;c.fillRect(0,0,w,h);
  /* clips cut at the video edge run right to it (hB,wR) */G[n]={v,off,oc:off.getContext('2d'),mask,m,on:false,hB:eB?h:1080-y,wR:eR?w:1920-x}}}
setTimeout(load,2500); // fetch the clips after the village is up
function tap(u,y,k){load();for(const n of ORDER){const h=HIT[n];if(!h||h[0]!==k||!G[n])continue;
    if(u>=h[1]&&u<=h[2]&&y>=h[3]&&y<=h[4]){const g=G[n];if(g.on)return true;
      if(n==='sled'&&G.skates&&G.skates.on)return true;if(n==='skates'&&G.sled&&G.sled.on)return true; // same corner: one at a time
      g.on=true;g.v.currentTime=0;g.v.play().catch(()=>{g.on=false});return n}}
  return false}
function frame(ctx,sx,sy,sc,vw,vh){for(const n of ORDER){const g=G[n];if(!g||!g.on)continue;const v=g.v;
    if(v.ended||(v.duration&&v.currentTime>=v.duration-.02)){g.on=false;continue}
    if(v.readyState<2)continue;const [x,y,w,h]=g.m.rect,k=g.m.panel;
    const X=sx+(k*1920+x)*sc,Y=sy+y*sc,W=g.wR*sc,H=g.hB*sc;if(X>vw||Y>vh||X+W<0||Y+H<0)continue;
    const d=v.duration||1,t=v.currentTime,a=Math.min(1,t/.12,(d-t)/.35);if(a<=0)continue;
    g.oc.globalCompositeOperation='copy';g.oc.drawImage(v,0,0,w,h);g.oc.globalCompositeOperation='destination-in';g.oc.drawImage(g.mask,0,0);
    ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.drawImage(g.off,X,Y,W,H);ctx.restore()}}
function busy(){for(const n in G)if(G[n].on)return true;return false}
window.GAGCLIPS={tap,frame,busy,G,META};
})();
