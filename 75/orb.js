// A cratered moon, lit blue from the right and ember from the lower left. More of it lights up as the days add up.
const Orb=(()=>{const S=420,R=S/2-3;let NX,NY,NZ,AL,IN;
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const hash=(x,y,z)=>{let h=x*374761393+y*668265263+z*1274126177|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
  const sm=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
  const noise=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z),g=(a,b,c)=>hash(X+a,Y+b,Z+c);
    return mix(mix(mix(g(0,0,0),g(1,0,0),u),mix(g(0,1,0),g(1,1,0),u),v),mix(mix(g(0,0,1),g(1,0,1),u),mix(g(0,1,1),g(1,1,1),u),v),w)};
  function build(){const cr=[];for(let i=0;i<150;i++){const a=rnd()*6.283,z=rnd(),r=Math.sqrt(1-z*z);cr.push([Math.cos(a)*r,Math.sin(a)*r,z,.015+.1*rnd()**5])}
    const H=new Float32Array(S*S);AL=new Float32Array(S*S);IN=new Uint8Array(S*S);NX=new Float32Array(S*S);NY=new Float32Array(S*S);NZ=new Float32Array(S*S);
    for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=(i-S/2)/R,y=(j-S/2)/R,q=x*x+y*y;if(q>1.02)continue;const z=Math.sqrt(Math.max(0,1-q)),k=j*S+i;IN[k]=1;
      const m=noise(x*2.1+5,y*2.1+5,z*2.1+5),f=noise(x*7+9,y*7+9,z*7+9),g=noise(x*28+50,y*28+50,z*28+50);
      let h=.018*f+.006*g;for(const c of cr){const dx=x-c[0],dy=y-c[1],dz=z-c[2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)/c[3];if(d<1.5)h+=c[3]*.16*(d<1?d*d-1+.35*d**6:.35*(1.5-d)*2)}
      H[k]=h;AL[k]=.62+.5*sm(Math.min(1,Math.max(0,(m-.3)*2.2)))*.8+.1*f}
    for(let j=1;j<S-1;j++)for(let i=1;i<S-1;i++){const k=j*S+i;if(!IN[k])continue;const x=(i-S/2)/R,y=(j-S/2)/R,z=Math.sqrt(Math.max(0,1-x*x-y*y));
      const e=IN[k-1]&&IN[k+1]&&IN[k-S]&&IN[k+S]?1:0,gx=(H[k+1]-H[k-1])*R*.5*e,gy=(H[k+S]-H[k-S])*R*.5*e;
      const a=x-gx*1.5,b=y-gy*1.5,c=z+.0001,l=Math.hypot(a,b,c);NX[k]=a/l;NY[k]=b/l;NZ[k]=c/l}}
  return(cv,p,dim=1)=>{if(!NX)build();cv.width=cv.height=S;const g=cv.getContext('2d'),im=g.createImageData(S,S),D=im.data;
    const a=(112-80*Math.min(1,Math.max(0,p)))*Math.PI/180,lx=Math.sin(a)*.82,ly=-Math.sin(a)*.57,lz=Math.cos(a);
    const ex=-.86,ey=.46,ez=-.22+.1*p;
    for(let k=0;k<S*S;k++){if(!IN[k])continue;const i=k%S,j=k/S|0,r=Math.hypot(i-S/2,j-S/2),A=AL[k];
      const b=Math.max(0,NX[k]*lx+NY[k]*ly+NZ[k]*lz)**.8*A*dim,e=Math.max(0,NX[k]*ex+NY[k]*ey+NZ[k]*ez)**1.1*A*dim;
      D[k*4]=9+48*b+205*e;D[k*4+1]=10+98*b+52*e;D[k*4+2]=18+232*b+42*e;D[k*4+3]=255*Math.min(1,Math.max(0,R-r+.5))}
    g.putImageData(im,0,0)}})();
