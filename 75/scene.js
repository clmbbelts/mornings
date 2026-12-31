// Grainy landscape: the sun is pushed up the slope, one step for every full day.
const Scene=(()=>{
  const rnd=(x,y)=>{let h=x*374761393+y*668265263|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
  const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  const LOOK={
    dawn:{sky:['#8f9bb0','#e3b79a'],sun:['#f0a35a','#dd6a45'],far:['#c9694f','#5a4a68'],hill:['#2b3252','#a84c43'],num:'#fff4e2'},
    day:{sky:['#a9ad8c','#c9c6a4'],sun:['#f0a64b','#e58a3c'],far:['#e2683f','#8f4148'],hill:['#26304f','#b9523f'],num:'#f6f1e0'},
    dusk:{sky:['#5d6a96','#e59a72'],sun:['#ee8a4c','#cf5140'],far:['#a8485a','#3c3a63'],hill:['#1f2747','#8d3f4c'],num:'#ffeeda'},
    night:{sky:['#121a38','#2f4377'],sun:['#ecdcb4','#c3ac86'],far:['#27376b','#19234a'],hill:['#0b1127','#2d3f78'],num:'#dfe5f8'}};
  const at=h=>h<5||h>=21?'night':h<8?'dawn':h<17?'day':'dusk';
  const wob=(x,s)=>Math.sin(x*9+s)*.5+Math.sin(x*23+s*2)*.3+Math.sin(x*51+s*3)*.2;
  // heights are fractions of the picture, 0 at the top
  const slope=x=>.93-.42*x**1.35;
  const far=x=>.74+.05*Math.sin(x*3.4+.6)-.03*Math.sin(x*8)+.004*wob(x,4);
  function paint(cv,name,W,H,part){const L=LOOK[name];cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data;
    const C={};for(const k of['sky','far','hill'])C[k]=L[k].map(hex);
    for(let x=0;x<W;x++){const u=x/W,s=(slope(u)+.0035*wob(u,1))*H,f=far(u)*H;
      for(let y=part==='hill'?Math.max(0,s|0):0;y<H;y++){const k=(y*W+x)*4,r=rnd(x,y),r2=rnd(x+911,y+77);let c;
        if(part==='hill'){const d=(y-s)/H;c=C.hill[r<Math.max(0,.62-d*4.6)*(.35+.65*u)?1:0]}
        else if(y>f){const d=(y-f)/H;c=C.far[r<Math.min(.85,d*5+.04)?1:0]}
        else{const t=y/f;c=C.sky[r<t**2.2*.95?1:0]}
        const n=(r2-.5)*10;D[k]=c[0]+n;D[k+1]=c[1]+n;D[k+2]=c[2]+n;D[k+3]=255}}
    g.putImageData(im,0,0)}
  function ball(cv,name,S){const L=LOOK[name],a=hex(L.sun[0]),b=hex(L.sun[1]);cv.width=cv.height=S;const g=cv.getContext('2d'),im=g.createImageData(S,S),D=im.data,R=S/2-1;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=(x-S/2)/R,Y=(y-S/2)/R,q=Math.hypot(X,Y);if(q>1.01)continue;const k=(y*S+x)*4,t=Math.max(0,(X*.55+Y*.85)*.9-.12),c=rnd(x,y)<t?b:a,n=(rnd(x+3,y+9)-.5)*8;
      D[k]=c[0]+n;D[k+1]=c[1]+n;D[k+2]=c[2]+n;D[k+3]=255*Math.min(1,(1.01-q)*R)}
    g.putImageData(im,0,0)}
  // where the middle of the sun sits, for a radius r, all in px
  function spot(p,W,H,r){const x=.17+.66*p,e=.01,dy=(slope(x+e)-slope(x-e))*H,dx=2*e*W,l=Math.hypot(dx,dy);return[x*W+dy/l*r,slope(x)*H-dx/l*r]}
  return{LOOK,at,paint,ball,spot}})();
