// Poses are 3D, in metres. x = forward, y = up, z = the figure's right.
// p pelvis · t torso direction · b bend of the mid spine · c exact neck point (optional, replaces t)
// h head direction · sx / hx shoulder and hip axis (left to right)
// hl hr hands · fl fr ankles · tl tr toe offsets · kl kr knee direction · el er elbow direction
// rel:true means the hands are given from the shoulder. d = seconds to reach the pose, w = seconds to stay.
const STAND={p:[0,.93,0],t:[0,1,0],h:[0,1,0],fl:[0,.06,-.13],fr:[0,.06,.13],hl:[.03,-.55,-.07],hr:[.03,-.55,.07],el:[-1,0,-.4],er:[-1,0,.4],kl:[1,0,0],kr:[1,0,0]};
const QUAD={p:[-.25,.49,0],t:[1,.23,0],h:[.95,-.05,0],hl:[.27,.04,-.17],hr:[.27,.04,.17],fl:[-.69,.05,-.1],fr:[-.69,.05,.1],tl:[-.14,-.03,0],tr:[-.14,-.03,0],kl:[1,-1,0],kr:[1,-1,0],el:[-1,0,-.2],er:[-1,0,.2]};
const DOG={p:[-.05,.86,0],t:[.63,-.78,0],h:[.55,-.83,0],hl:[.66,.04,-.17],hr:[.66,.04,.17],fl:[-.42,.08,-.1],fr:[-.42,.08,.1],tl:[.14,-.06,0],tr:[.14,-.06,0],kl:[1,0,0],kr:[1,0,0],el:[0,-1,-.6],er:[0,-1,.6]};
const LUNGE={p:[-.03,.39,0],t:[.9,.42,0],h:[.9,.35,0],hl:[.42,.04,-.16],hr:[.42,.04,.3],fr:[.4,.06,.12],fl:[-.74,.05,-.1],tl:[-.14,-.03,0],kl:[0,-1,0],kr:[.6,1,0],el:[-1,0,-.3],er:[-1,0,.3]};
const SIT={p:[0,.1,0],t:[-.5,.87,0],h:[-.15,1,0],hl:[-.44,.04,-.24],hr:[-.44,.04,.24],fl:[.42,.05,-.27],fr:[.42,.05,.27],kl:[0,1,0],kr:[0,1,0],el:[-1,0,-.3],er:[-1,0,.3]};
const BACK={p:[0,.1,0],c:[-.52,.08,0],h:[-1,.12,0],hl:[.0,.04,-.27],hr:[.0,.04,.27],fl:[.36,.05,-.12],fr:[.36,.05,.12],kl:[0,1,0],kr:[0,1,0],el:[0,0,-1],er:[0,0,1]};
const HEEL={p:[-.3,.18,0],t:[-.68,.73,0],h:[-.3,.95,0],hl:[-.78,.04,-.22],hr:[-.78,.04,.22],fl:[-.33,.05,-.11],fr:[-.33,.05,.11],tl:[-.14,-.03,0],tr:[-.14,-.03,0],kl:[1,0,-.15],kr:[1,0,.15],el:[-1,0,-.3],er:[-1,0,.3]};
const SQUAT={p:[-.17,.22,0],t:[.55,.84,0],h:[.25,1,0],hl:[.63,.64,-.12],hr:[.63,.64,.12],fl:[0,.06,-.2],fr:[0,.06,.2],tl:[.14,-.04,-.07],tr:[.14,-.04,.07],kl:[1,1,-.35],kr:[1,1,.35],el:[0,-1,-.7],er:[0,-1,.7]};
const k=(base,o,d=1.6,w=.6)=>({...base,...o,d,w});

const MOVES=[
{id:'reach',name:'Side reach',secs:40,cam:[-78,6],feel:'side',rel:true,
 cue:'Reach one arm up and over. Grow long through your side, then switch.',easy:'Easier: keep the reach small and breathe out as you lean.',
 keys:[k(STAND,{},1.4,.1),
  k(STAND,{hr:[.05,.12,.54],t:[0,1,-.05]},1,0),
  k(STAND,{p:[0,.92,.04],t:[0,1,-.36],h:[0,1,-.36],hr:[.02,.53,-.21],b:[0,0,.05]},1.2,1.6),
  k(STAND,{hr:[.05,.12,.54],t:[0,1,-.05]},1.2,0),
  k(STAND,{},1,.1),
  k(STAND,{hl:[.05,.12,-.54],t:[0,1,.05]},1,0),
  k(STAND,{p:[0,.92,-.04],t:[0,1,.36],h:[0,1,.36],hl:[.02,.53,.21],b:[0,0,-.05]},1.2,1.6),
  k(STAND,{hl:[.05,.12,-.54],t:[0,1,.05]},1.2,0)]},
{id:'cat',name:'Cat and cow',secs:45,short:1,cam:[-14,12],feel:'spine',
 cue:'Round your back as you breathe out. Let it sink as you breathe in.',easy:'Go gently: your spine is stiffest just after waking.',
 keys:[k(QUAD,{b:[0,-.07,0],h:[.75,.65,0],t:[1,.21,0]},2.4,.7),k(QUAD,{b:[0,.12,0],h:[.6,-.8,0],t:[1,.2,0]},2.4,.7)]},
{id:'wrist',name:'Wrist rocks',secs:30,cam:[-22,12],feel:'wrist',
 cue:'Palms flat, fingers forward. Rock your shoulders past your hands and back.',easy:'Easier: put less weight on your hands.',
 keys:[k(QUAD,{p:[-.35,.48,0],t:[1,.2,0]},1.5,.3),k(QUAD,{p:[-.14,.475,0],t:[1,.2,0]},1.5,.5)]},
{id:'thread',name:'Thread and open',secs:60,short:1,sides:1,cam:[-52,14],feel:'spine',
 cue:'Slide one arm under your chest, then open it to the ceiling. Eyes follow the hand.',easy:'Easier: bring the hand to your ribs and open the elbow.',
 keys:[k(QUAD,{t:[1,-.12,0],sx:[0,-.6,-.8],hr:[.3,.07,-.5],h:[.8,-.35,-.35],er:[0,0,1]},1.7,.8),
  k(QUAD,{sx:[0,.2,1],hr:[.32,.42,.66],h:[.9,0,.3],er:[0,0,1]},1,0),
  k(QUAD,{sx:[0,.85,.52],hr:[.27,1.24,.32],h:[.7,.25,.6],er:[-1,0,0]},1.1,1),
  k(QUAD,{sx:[0,.2,1],hr:[.32,.42,.66],h:[.9,0,.3],er:[0,0,1]},1,0)]},
{id:'dog',name:'Down dog pedals',secs:40,cam:[-12,10],feel:'calf',
 cue:'Hips high, long back. Press one heel down, bend the other knee, and swap.',easy:'Easier: keep both knees bent. A long back matters more than straight legs.',
 keys:[k(DOG,{fr:[-.36,.18,.1],tr:[.08,-.16,0]},1.3,.6),k(DOG,{fl:[-.36,.18,-.1],tl:[.08,-.16,0]},1.3,.6)]},
{id:'lunge',name:'Lunge and open',secs:60,short:1,sides:1,cam:[-24,12],feel:'hip',
 cue:'Front foot flat, back knee down. Sink your hips, then open your chest towards the front leg.',easy:'Easier: rest the lower hand on a book or a yoga block.',
 keys:[k(LUNGE,{},1.5,.7),
  k(LUNGE,{sx:[0,.25,1],hr:[.5,.55,.68],h:[.9,.2,.3]},1,0),
  k(LUNGE,{sx:[0,.8,.6],hr:[.4,1.27,.32],h:[.6,.45,.6],er:[-1,0,0]},1.1,1.6),
  k(LUNGE,{sx:[0,.25,1],hr:[.5,.55,.68],h:[.9,.2,.3]},1,0)]},
{id:'hips',name:'Hip switches',secs:45,short:1,cam:[-58,20],feel:'hip',
 cue:'Sit with your feet wide and lean on your hands. Let both knees fall to one side, then the other.',easy:'Easier: lean back more and only go as low as is comfortable.',
 keys:[k(SIT,{kl:[0,.12,1],kr:[0,.12,1],h:[-.1,1,.12]},1.2,.9),k(SIT,{kl:[0,1,.0],kr:[0,1,.0]},1,0),
  k(SIT,{kl:[0,.12,-1],kr:[0,.12,-1],h:[-.1,1,-.12]},1.2,.9),k(SIT,{kl:[0,1,.0],kr:[0,1,.0]},1,0)]},
{id:'lean',name:'Kneeling lean back',secs:40,cam:[-16,12],feel:'quad',
 cue:'Sit on your heels, hands behind you. Squeeze your glutes and lift your hips.',easy:'Knees unhappy? Put a pillow under your hips, or skip this one.',
 keys:[k(HEEL,{},1.8,.8),k(HEEL,{p:[-.17,.4,0],t:[-.95,.32,0],b:[.0,.05,0],h:[-.75,.65,0]},1.8,2)]},
{id:'bridge',name:'Glute bridge',secs:40,cam:[-16,12],feel:'glute',
 cue:'Press through your heels and lift your hips. Hold for a breath, then lower slowly.',easy:'Easier: lift only halfway. You should feel your glutes, not your lower back.',
 keys:[k(BACK,{},1.8,.5),k(BACK,{p:[-.05,.34,0],c:[-.51,.09,0]},1.6,1.6)]},
{id:'squat',name:'Deep squat',secs:45,short:1,cam:[-22,10],feel:'hip',
 cue:'Sit low with your heels down and arms forward. Rise a little, then sink back in.',easy:'Easier: heels on a folded towel, or hold on to a door frame.',
 keys:[k(SQUAT,{},1.6,1.8),k(SQUAT,{p:[-.24,.4,0],t:[.68,.73,0],hl:[.66,.8,-.12],hr:[.66,.8,.12]},1.5,.2)]},
{id:'breathe',name:'Tall breaths',secs:30,cam:[-78,6],feel:'chest',rel:true,
 cue:'Breathe in and sweep your arms up. Breathe out and let them float down.',easy:'Four slow breaths and you are ready for the day.',
 keys:[k(STAND,{},1.5,.6),k(STAND,{hl:[.04,.02,-.56],hr:[.04,.02,.56]},1.5,0),
  k(STAND,{hl:[.03,.57,-.05],hr:[.03,.57,.05],h:[.12,1,0]},1.5,.7),k(STAND,{hl:[.04,.02,-.56],hr:[.04,.02,.56]},1.5,0)]}
];

// ---------- skeleton ----------
const L={torso:.52,thigh:.44,shin:.44,arm:.3,fore:.28,sh:.17,hip:.09,neck:.2};
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// two-bone reach: gives the middle joint and the end that the limb can really get to
function reach(a,end,l1,l2,pole){
  let v=sub(end,a),d=len(v);const max=(l1+l2)*.999,miss=Math.max(0,d-max);if(d>max){end=add(a,norm(v),max);d=max}
  const u=norm(v),x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x));
  let n=sub(pole,u.map(q=>q*dot(pole,u)));n=norm(len(n)<1e-4?[0,1,0]:n);
  return{mid:add(add(a,u,x),n,y),end,miss};
}
const FIELD=['p','t','b','h','sx','hx','hl','hr','fl','fr','tl','tr','kl','kr','el','er'];
const BASE={b:[0,0,0],sx:[0,0,1],hx:[0,0,1],tl:[.15,-.04,-.03],tr:[.15,-.04,.03]};
function full(q){const o={...BASE,...q};if(q.c)o.t=sub(q.c,q.p);o.t=norm(o.t);return o}
function solve(q,rel){
  const s=norm(q.sx),h=norm(q.hx),neck=add(q.p,norm(q.t),L.torso),mid=add(mix(q.p,neck,.5),q.b);
  const sl=add(neck,s,-L.sh),sr=add(neck,s,L.sh),pl=add(q.p,h,-L.hip),pr=add(q.p,h,L.hip);
  const al=reach(sl,rel?add(sl,q.hl):q.hl,L.arm,L.fore,q.el),ar=reach(sr,rel?add(sr,q.hr):q.hr,L.arm,L.fore,q.er);
  const ll=reach(pl,q.fl,L.thigh,L.shin,q.kl),lr=reach(pr,q.fr,L.thigh,L.shin,q.kr);
  return{p:q.p,mid,neck,head:add(neck,norm(q.h),L.neck),sl,sr,pl,pr,el:al.mid,hl:al.end,er:ar.mid,hr:ar.end,kl:ll.mid,fl:ll.end,kr:lr.mid,fr:lr.end,
    tl:add(ll.end,q.tl),tr:add(lr.end,q.tr),miss:[al.miss,ar.miss,ll.miss,lr.miss]};
}
const ease=t=>t*t*(3-2*t);
function poseAt(m,t){
  const K=m.full||(m.full=m.keys.map(full)),tot=K.reduce((s,q)=>s+q.d+q.w,0);t=((t%tot)+tot)%tot;
  for(let i=0;i<K.length;i++){const a=K[i],b=K[(i+1)%K.length];
    if(t<a.w)return solve(a,m.rel);t-=a.w;
    if(t<b.d){const e=ease(t/b.d),o={};for(const f of FIELD)o[f]=mix(a[f],b[f],e);return solve(o,m.rel)}t-=b.d}
  return solve(K[0],m.rel);
}
const project=(v,cam,flip)=>{const a=cam[0]*Math.PI/180,e=cam[1]*Math.PI/180,z=v[2]*Math.cos(a)-v[0]*Math.sin(a);
  return[(v[0]*Math.cos(a)+v[2]*Math.sin(a))*(flip?-1:1),v[1]*Math.cos(e)-z*Math.sin(e),z]};
