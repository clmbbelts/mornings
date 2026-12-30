// Poses are 3D, in metres. x = forward, y = up, z = the figure's right.
// p pelvis · t torso direction · b bend of the mid spine · c exact neck point (optional, replaces t)
// h head direction · sx / hx shoulder and hip axis (left to right)
// hl hr hands · fl fr ankles · tl tr toe offsets · kl kr knee direction · el er elbow direction
// rel:true means the hands are given from the shoulder. d = seconds to reach the pose, w = seconds to stay.
const STAND={p:[0,.93,0],t:[0,1,0],h:[0,1,0],fl:[0,.06,-.13],fr:[0,.06,.13],hl:[.03,-.55,-.07],hr:[.03,-.55,.07],el:[-1,0,-.4],er:[-1,0,.4],kl:[1,0,0],kr:[1,0,0]};
const QUAD={p:[-.25,.49,0],t:[1,.23,0],h:[.95,-.05,0],hl:[.27,.04,-.17],hr:[.27,.04,.17],fl:[-.69,.05,-.1],fr:[-.69,.05,.1],tl:[-.14,-.03,0],tr:[-.14,-.03,0],kl:[1,-1,0],kr:[1,-1,0],el:[-1,0,-.2],er:[-1,0,.2]};
const DOG={p:[-.05,.86,0],t:[.63,-.78,0],h:[.55,-.83,0],hl:[.66,.04,-.17],hr:[.66,.04,.17],fl:[-.42,.08,-.1],fr:[-.42,.08,.1],tl:[.14,-.06,0],tr:[.14,-.06,0],kl:[1,0,0],kr:[1,0,0],el:[0,-1,-.6],er:[0,-1,.6]};
const LUNGE={p:[-.03,.39,0],t:[.9,.42,0],h:[.9,.35,0],hl:[.42,.04,-.16],hr:[.42,.04,.3],fr:[.4,.06,.12],fl:[-.74,.05,-.1],tl:[-.14,-.03,0],kl:[0,-1,0],kr:[.6,1,0],el:[-1,0,-.3],er:[-1,0,.3]};
const BACK={p:[0,.1,0],c:[-.52,.08,0],h:[-1,.12,0],hl:[.0,.04,-.27],hr:[.0,.04,.27],fl:[.36,.05,-.12],fr:[.36,.05,.12],kl:[0,1,0],kr:[0,1,0],el:[0,0,-1],er:[0,0,1]};
const SQUAT={p:[-.2,.25,0],t:[.68,.73,0],h:[.6,.7,0],hl:[.1,.13,-.2],hr:[.45,.2,.25],fl:[0,.06,-.27],fr:[0,.06,.27],tl:[.13,-.04,-.08],tr:[.13,-.04,.08],kl:[.5,1,-.8],kr:[.5,1,.8],el:[0,0,-1],er:[0,0,1]};
const PRONE={p:[0,.1,0],t:[1,.04,0],h:[1,.1,0],hl:[.4,.04,-.25],hr:[.4,.04,.25],fl:[-.87,.05,-.09],fr:[-.87,.05,.09],tl:[-.15,-.02,0],tr:[-.15,-.02,0],kl:[0,-1,0],kr:[0,-1,0],el:[-1,1,-.3],er:[-1,1,.3]};
const REST={...PRONE,h:[1,0,0],p:[0,.11,0],t:[1,.02,0],hl:[.75,.04,-.05],hr:[.75,.04,.05],el:[0,0,-1],er:[0,0,1]};
const SEAT={p:[-.08,.13,0],t:[-.5,.87,0],h:[-.1,1,0],hl:[-.5,.04,-.22],hr:[-.5,.04,.22],fl:[.3,.06,-.13],fr:[.3,.06,.13],kl:[0,1,0],kr:[0,1,0],el:[-1,0,-.3],er:[-1,0,.3]};
const LOW={...SQUAT,t:[.8,.6,0],h:[.8,.5,0],hl:[.42,.05,-.12],hr:[.42,.05,.12]};
const STRAD={p:[0,.1,0],t:[.89,.45,0],h:[1,.1,0],hl:[.5,.04,-.66],hr:[.5,.04,.66],fl:[.62,.06,-.67],fr:[.62,.06,.67],tl:[.03,.14,-.04],tr:[.03,.14,.04],kl:[0,1,0],kr:[0,1,0],el:[-1,.3,0],er:[-1,.3,0]};
const HORSE={...STAND,p:[-.08,.66,0],t:[.06,1,0],fl:[0,.06,-.36],fr:[0,.06,.36],tl:[.13,-.04,-.08],tr:[.13,-.04,.08],kl:[1,0,-.5],kr:[1,0,.5]};
const KNEEL={p:[-.3,.2,0],t:[.02,1,0],h:[.05,1,0],hl:[-.05,.26,-.13],hr:[-.05,.26,.13],fl:[-.35,.05,-.1],fr:[-.35,.05,.1],tl:[-.14,-.03,0],tr:[-.14,-.03,0],kl:[1,-.1,-.12],kr:[1,-.1,.12],el:[-1,0,-.4],er:[-1,0,.4]};
const TIPTOE={p:[0,.99,0],fl:[0,.13,-.13],fr:[0,.13,.13],tl:[.12,-.11,-.02],tr:[.12,-.11,.02]};
const WIDE={p:[-.1,.84,0],t:[.5,-.86,0],h:[.4,-.9,0],hl:[.5,.04,-.17],hr:[.5,.04,.17],fl:[0,.06,-.42],fr:[0,.06,.42],kl:[1,0,-.3],kr:[1,0,.3],el:[-1,0,-.4],er:[-1,0,.4]};
const k=(base,o,d=1.6,w=.6)=>({...base,...o,d,w});

const MOVES=[
{id:'cat',name:'Cat and cow',secs:45,cam:[-14,12],feel:'spine',
 cue:'Round your back as you breathe out. Let it sink as you breathe in.',easy:'Go gently: your spine is stiffest just after waking.',
 keys:[k(QUAD,{b:[0,-.07,0],h:[.75,.65,0],t:[1,.21,0]},2.4,.7),k(QUAD,{b:[0,.12,0],h:[.6,-.8,0],t:[1,.2,0]},2.4,.7)]},
{id:'wrist',name:'Wrist rocks',secs:30,cam:[-22,12],feel:'wrist',
 cue:'Palms flat, fingers forward. Rock your shoulders past your hands and back.',easy:'Easier: put less weight on your hands.',
 keys:[k(QUAD,{p:[-.35,.48,0],t:[1,.2,0]},1.5,.3),k(QUAD,{p:[-.14,.475,0],t:[1,.2,0]},1.5,.5)]},
{id:'thread',name:'Thread and open',secs:50,sides:1,cam:[-52,14],feel:'spine',
 cue:'Slide one arm under your chest, then open it to the ceiling. Eyes follow the hand.',easy:'Easier: bring the hand to your ribs and open the elbow.',
 keys:[k(QUAD,{t:[1,-.12,0],sx:[0,-.6,-.8],hr:[.3,.07,-.5],h:[.8,-.35,-.35],er:[0,0,1]},1.7,.8),
  k(QUAD,{sx:[0,.2,1],hr:[.32,.42,.66],h:[.9,0,.3],er:[0,0,1]},1,0),
  k(QUAD,{sx:[0,.85,.52],hr:[.27,1.24,.32],h:[.7,.25,.6],er:[-1,0,0]},1.1,1),
  k(QUAD,{sx:[0,.2,1],hr:[.32,.42,.66],h:[.9,0,.3],er:[0,0,1]},1,0)]},
{id:'dog',name:'Down dog pedals',secs:40,cam:[-12,10],feel:'calf',
 cue:'Hips high, long back. Press one heel down, bend the other knee, and swap.',easy:'Easier: keep both knees bent. A long back matters more than straight legs.',
 keys:[k(DOG,{fr:[-.36,.18,.1],tr:[.08,-.16,0]},1.3,.6),k(DOG,{fl:[-.36,.18,-.1],tl:[.08,-.16,0]},1.3,.6)]},
{id:'lunge',name:'Lunge and open',secs:50,sides:1,cam:[-24,12],feel:'hip',
 cue:'Front foot flat, back knee down. Sink your hips, then open your chest towards the front leg.',easy:'Easier: rest the lower hand on a book or a yoga block.',
 keys:[k(LUNGE,{},1.5,.7),
  k(LUNGE,{sx:[0,.25,1],hr:[.5,.55,.68],h:[.9,.2,.3]},1,0),
  k(LUNGE,{sx:[0,.8,.6],hr:[.4,1.27,.32],h:[.6,.45,.6],er:[-1,0,0]},1.1,1.6),
  k(LUNGE,{sx:[0,.25,1],hr:[.5,.55,.68],h:[.9,.2,.3]},1,0)]},
{id:'bridge',name:'Glute bridge',secs:40,cam:[-16,12],feel:'glute',
 cue:'Press through your heels and lift your hips. Hold for a breath, then lower slowly.',easy:'Easier: lift only halfway. You should feel your glutes, not your lower back.',
 keys:[k(BACK,{},1.8,.5),k(BACK,{p:[-.05,.34,0],c:[-.51,.09,0]},1.6,1.6)]},
{id:'dogtwist',name:'Down dog leg twist',secs:50,sides:1,cam:[-28,8],feel:'hip',
 cue:'From down dog, lift one leg high. Bend the knee and let your hip roll open.',easy:'Easier: keep the lift low and the standing knee bent.',
 keys:[k(DOG,{fr:[-.42,.1,.1]},1.4,.3),k(DOG,{fr:[-.72,1.3,.1],tr:[-.12,.1,0]},1.5,.5),
  k(DOG,{p:[-.05,.87,-.03],hx:[0,.7,.7],fr:[-.42,1.02,-.24],tr:[-.08,-.08,-.1],kr:[-.35,1,.3],sx:[0,.15,1]},1.5,1.8),k(DOG,{fr:[-.72,1.3,.1],tr:[-.12,.1,0]},1.3,.1)]},
{id:'cobra',name:'Cobra',secs:40,cam:[-14,12],feel:'spine',
 cue:'Lie on your front, hands by your ribs. Peel your chest up, then lower slowly.',easy:'Easier: stay on your forearms. Lift with your back more than your arms.',
 keys:[k(PRONE,{},1.8,.5),k(PRONE,{t:[.84,.54,0],b:[.03,-.06,0],h:[.6,.8,0]},2,1.6)]},
{id:'wipers',name:'Shin swings',secs:40,cam:[-56,30],feel:'low',
 cue:'Lie on your front, knees bent and wide. Swing both feet to one side, then the other.',easy:'Easier: keep the swings small and let your hips stay heavy.',
 keys:[[.56,.18],[0,0],[-.18,-.56],[0,0]].map(([r,l],i)=>{const up=i%2,a={tl:[-.07,.12,0],tr:[-.07,.12,0],kl:[-1,-.6,-.3],kr:[-1,-.6,.3]};
  return up?k(REST,{...a,fl:[-.42,.48,-.2],fr:[-.42,.48,.2]},1.1,0):k(REST,{...a,fl:[-.42,.27,l],fr:[-.42,.27,r],kl:[-.19,-.14,i?.1:-.245],kr:[-.19,-.14,i?.245:-.1],hx:[0,i?.18:-.18,1]},1.1,.5)})},
{id:'rolls',name:'Low back rolls',secs:40,cam:[-56,30],feel:'low',
 cue:'Knees bent, feet together. Let both feet sink to one side so your hips roll, then switch.',easy:'Easier: only go halfway down. Your chest stays on the floor.',
 keys:[1,0,-1,0].map(d=>{const a={tl:[-.08,.1,.04*d],tr:[-.08,.1,.04*d],kl:[-1,-.45,0],kr:[-1,-.45,0]};
  return d?k(REST,{...a,p:[0,.14,0],hx:[0,-.5*d,.87],fl:[-.42,d>0?.24:.12,d>0?.42:-.5],fr:[-.42,d>0?.12:.24,d>0?.5:-.42],kr:[-.19,-.06,-.17*d],kl:[-.19,-.06,-.17*d]},1.2,.6):k(REST,{...a,fl:[-.43,.5,-.06],fr:[-.43,.5,.06]},1.2,0)})},
{id:'scorpion',name:'Scorpion reach',secs:40,cam:[-56,30],feel:'low',
 cue:'Lift one bent leg and reach the foot across behind you. Come back slowly and switch.',easy:'Keep it small and slow. Easier: just lift the foot a little and tap it across.',
 keys:[k(REST,{},1.1,.2),k(REST,{p:[0,.13,0],hx:[0,.35,.94],fr:[-.62,.62,.04],tr:[-.09,.1,0],kr:[-1,-.45,.2]},1,0),
  k(REST,{p:[0,.17,0],hx:[0,.75,.66],sx:[0,.1,1],fr:[-.28,.16,-.6],tr:[-.04,-.08,-.1],kr:[-.7,.8,0]},1.3,.7),k(REST,{p:[0,.13,0],hx:[0,.35,.94],fr:[-.62,.62,.04],tr:[-.09,.1,0],kr:[-1,-.45,.2]},1.2,0),
  k(REST,{},1.1,.2),k(REST,{p:[0,.13,0],hx:[0,-.35,.94],fl:[-.62,.62,-.04],tl:[-.09,.1,0],kl:[-1,-.45,-.2]},1,0),
  k(REST,{p:[0,.17,0],hx:[0,-.75,.66],sx:[0,-.1,1],fl:[-.28,.16,.6],tl:[-.04,-.08,.1],kl:[-.7,.8,0]},1.3,.7),k(REST,{p:[0,.13,0],hx:[0,-.35,.94],fl:[-.62,.62,-.04],tl:[-.09,.1,0],kl:[-1,-.45,-.2]},1.2,0)]},
{id:'slides',name:'Side knee slides',secs:40,cam:[-56,30],feel:'hip',
 cue:'Slide one knee out and up towards your elbow, close to the floor. Slide back and switch.',easy:'Easier: stop when the knee is level with your hip.',
 keys:[k(REST,{kl:[1,0,-1],kr:[1,0,1]},1.3,.2),k(REST,{hx:[0,.12,1],fr:[-.3,.07,.6],tr:[-.12,-.02,.06],kl:[1,0,-1],kr:[1,0,.5]},1.5,.8),
  k(REST,{kl:[1,0,-1],kr:[1,0,1]},1.3,.2),k(REST,{hx:[0,-.12,1],fl:[-.3,.07,-.6],tl:[-.12,-.02,-.06],kr:[1,0,1],kl:[1,0,-.5]},1.5,.8)]},
{id:'quad',name:'Standing thigh stretch',secs:50,sides:1,near:'r',cam:[-20,8],feel:'quad',rel:true,
 cue:'One hand on a wall. Hold the other foot behind you, knees close, and tuck your hips under.',easy:'Easier: loop a towel around your foot, or do it lying on your side.',
 keys:[k(STAND,{hl:[.5,-.05,0],el:[0,-1,0],fr:[-.24,.86,.09],tr:[-.06,.13,0],hr:[-.2,-.53,-.04],kr:[1,-1,0]},1.6,.6),
  k(STAND,{p:[.03,.93,0],hl:[.48,-.05,0],el:[0,-1,0],fr:[-.15,.93,.09],tr:[-.04,.14,0],hr:[-.17,-.5,-.04],kr:[.2,-1,0]},1.6,3.4)]},
{id:'knees',name:'Knees to chest',secs:30,cam:[-16,12],feel:'low',
 cue:'On your back, hug both knees. Draw them in as you breathe out, then loosen.',easy:'Easier: hug one knee at a time and keep the other foot down.',
 keys:[k(BACK,{hl:[-.06,.41,-.14],hr:[-.06,.41,.14],fl:[.36,.42,-.09],fr:[.36,.42,.09],tl:[.1,.1,0],tr:[.1,.1,0],kl:[-1,1,0],kr:[-1,1,0]},1.8,.4),
  k(BACK,{p:[0,.12,0],hl:[-.14,.45,-.14],hr:[-.14,.45,.14],fl:[.2,.38,-.09],fr:[.2,.38,.09],tl:[.1,.1,0],tr:[.1,.1,0],kl:[-1,.75,0],kr:[-1,.75,0]},1.8,2.2)]},
{id:'twist',name:'Lying twist',secs:50,sides:1,cam:[-52,24],feel:'spine',
 cue:'On your back, arms wide. Let both knees sink to one side and look the other way.',easy:'Easier: put a pillow under your knees.',
 keys:[k(BACK,{hl:[-.5,.04,-.73],hr:[-.5,.04,.73],fl:[.34,.05,-.05],fr:[.34,.05,.05]},1.8,.4),
  k(BACK,{p:[0,.14,0],hx:[0,-.6,.8],hl:[-.5,.04,-.73],hr:[-.5,.04,.73],h:[-1,.12,-.2],fl:[.36,.13,.2],fr:[.36,.05,.24],kl:[.1,.4,1],kr:[.1,.08,1]},2,4)]},
{id:'circles',name:'Squat arm circles',secs:50,sides:1,cam:[-72,8],feel:'hip',
 cue:'Sit low, one hand by your foot. Draw a big circle with the other arm and follow it with your eyes.',easy:'Easier: put your heels on a folded towel, or sit on a low stool.',
 keys:[k(SQUAT,{},1.1,0),k(SQUAT,{sx:[0,-.1,1],hr:[.45,.45,-.22],h:[.7,.6,-.2]},.9,0),
  k(SQUAT,{sx:[0,.45,.9],hr:[.25,1.2,.2],h:[.3,.9,.25]},1.2,.9),k(SQUAT,{sx:[0,.35,.93],hr:[.2,.85,.72],h:[.4,.7,.5]},.9,0)]},
{id:'wide',name:'Wide leg fold',secs:40,cam:[-56,10],feel:'ham',
 cue:'Feet wide, knees soft. Fold from your hips and walk your hands from foot to foot.',easy:'Easier: bend your knees more, or rest your hands on a chair.',
 keys:[k(WIDE,{},1.6,.6),k(WIDE,{t:[.42,-.8,.4],h:[.3,-.85,.35],hl:[.3,.05,.26],hr:[.2,.05,.52]},1.5,1.3),
  k(WIDE,{},1.5,.2),k(WIDE,{t:[.42,-.8,-.4],h:[.3,-.85,-.35],hl:[.2,.05,-.52],hr:[.3,.05,-.26]},1.5,1.3)]},
{id:'table',name:'Table top lifts',secs:40,cam:[-20,12],feel:'glute',
 cue:'Sit with your hands behind you and feet flat. Push your hips up level, then lower.',easy:'Easier: lift only halfway. Wrists sore? Turn your fingers outwards.',
 keys:[k(SEAT,{fl:[.42,.06,-.13],fr:[.42,.06,.13]},1.3,.2),k(SEAT,{p:[.06,.48,0],t:[-1,.17,0],h:[-.6,.8,0],fl:[.42,.06,-.13],fr:[.42,.06,.13],kl:[.6,1,0],kr:[.6,1,0]},1.3,.8)]},
{id:'hiplift',name:'Hip lifts',secs:40,cam:[-20,12],feel:'quad',
 cue:'Hands behind you. Roll onto your toes, let your knees glide forward and lift your hips.',easy:'Knees unhappy? Keep your feet flat and do table top lifts instead.',
 keys:[k(SEAT,{fl:[.22,.06,-.12],fr:[.22,.06,.12]},1.4,.2),k(SEAT,{p:[.24,.3,0],t:[-.9,.44,0],h:[-.3,.95,0],fl:[.17,.15,-.12],fr:[.17,.15,.12],tl:[.09,-.12,0],tr:[.09,-.12,0],kl:[1,-.4,0],kr:[1,-.4,0]},1.4,.6)]},
{id:'pulses',name:'Wide fold pulses',secs:40,cam:[-56,10],feel:'ham',
 cue:'Feet wide, knees soft. Fold forward, hold your forearms and pulse gently down and up.',easy:'Easier: bend your knees more and make the pulses tiny.',
 keys:[k(WIDE,{t:[.72,-.7,0],hl:[.52,.24,.08],hr:[.52,.26,-.08],el:[0,-.2,-1],er:[0,-.2,1]},.9,.1),k(WIDE,{t:[.38,-.92,0],hl:[.32,.12,.08],hr:[.32,.14,-.08],el:[0,-.2,-1],er:[0,-.2,1]},.9,.3)]},
{id:'elbows',name:'Squat elbow drops',secs:40,cam:[-66,8],feel:'spine',
 cue:'Sit low, hands behind your head. Drop one elbow towards the floor, then the other.',easy:'Easier: sit on a low stool. Do not pull on your head.',
 keys:[1,0,-1,0].map(d=>k(SQUAT,{hl:[.17,.82,-.07],hr:[.17,.82,.07],h:[.5,.8,.12*d],t:[.68,.73,.1*d],sx:[0,-.75*d,1],el:[0,d,-1],er:[0,-d,1]},d?1:.8,d?.5:0))},
{id:'reachups',name:'Squat reach-ups',secs:40,cam:[-66,8],feel:'spine',
 cue:'Sit low, hands on the floor. Reach one arm to the ceiling, look up at it, then switch.',easy:'Easier: put your heels on a folded towel, or lean one hand on a low stool.',
 keys:[k(LOW,{},.9,.1),k(LOW,{sx:[0,.3,.95],hr:[.42,.5,.52],h:[.7,.6,.3]},.7,0),k(LOW,{sx:[0,.75,.66],hr:[.2,1.22,.24],h:[.4,.7,.55],er:[-1,0,0]},.9,.7),k(LOW,{sx:[0,.3,.95],hr:[.42,.5,.52],h:[.7,.6,.3]},.8,0),
  k(LOW,{},.7,.1),k(LOW,{sx:[0,-.3,.95],hl:[.42,.5,-.52],h:[.7,.6,-.3]},.7,0),k(LOW,{sx:[0,-.75,.66],hl:[.2,1.22,-.24],h:[.4,.7,-.55],el:[-1,0,0]},.9,.7),k(LOW,{sx:[0,-.3,.95],hl:[.42,.5,-.52],h:[.7,.6,-.3]},.8,0)]},
{id:'leglift',name:'Seated leg lifts',secs:50,sides:1,near:'r',cam:[-36,18],feel:'quad',
 cue:'Sit tall, one leg folded in, the other straight. Lift the straight leg a little, then lower.',easy:'Easier: lean back on your hands, or just tighten the thigh without lifting.',
 keys:[0,1].map(u=>k(SEAT,{p:[0,.1,0],t:[-.1,.99,0],h:[.05,1,0],hl:[.27,.46,-.02],hr:[.27,.46,.02],el:[0,-.1,-1],er:[0,-.1,1],fl:[.3,.06,.02],tl:[.06,0,.13],kl:[.2,.1,-1],fr:[u?.83:.86,u?.32:.06,.2],tr:[.03,.15,0]},1.1,u?.7:.2))},
{id:'straddle',name:'Straddle shoulder rolls',secs:40,cam:[-52,30],feel:'spine',
 cue:'Sit with your legs wide and lean forward, arms out. Roll one shoulder down, then the other.',easy:'Easier: sit on a cushion, bend your knees and stay higher up.',
 keys:[1,0,-1,0].map(d=>k(STRAD,d?{t:[.89,.42,.14*d],sx:[0,-.5*d,.87],hl:[.5,.04,d>0?-.5:-.7],hr:[.5,.04,d>0?.7:.5],h:[1,.05,-.2*d]}:{},1,d?.4:0))},
{id:'hinge',name:'One-leg hinge',secs:50,sides:1,near:'r',cam:[-22,8],feel:'ham',rel:true,
 cue:'Stand on one leg, knee soft. Push your hips back and lower your chest slowly, back flat.',easy:'Easier: keep your back toes on the floor, or hold a wall.',
 keys:[k(STAND,{fl:[-.12,.1,-.1],tl:[.1,-.09,0]},1.6,.3),
  k(STAND,{p:[-.08,.88,0],t:[1,.02,0],h:[1,.05,0],hl:[.02,-.56,0],hr:[.02,-.56,0],fl:[-.955,.86,-.1],tl:[-.03,-.15,0],kl:[0,-1,0]},3,.8)]},
{id:'toes',name:'Toe-hold squat lifts',secs:30,cam:[-34,10],feel:'ham',
 cue:'Squat low and hold your toes. Keep hold and lift your hips until you feel the stretch.',easy:'Easier: hold your shins and keep your knees more bent.',
 keys:[k(SQUAT,{hl:[.17,.07,-.2],hr:[.17,.07,.2],fl:[0,.06,-.19],fr:[0,.06,.19]},1.8,.6),
  k(SQUAT,{p:[-.12,.82,0],t:[.5,-.86,0],h:[.3,-.95,0],hl:[.17,.07,-.2],hr:[.17,.07,.2],fl:[0,.06,-.19],fr:[0,.06,.19],kl:[1,0,-.2],kr:[1,0,.2]},1.8,1.2)]},
{id:'pigeon',name:'Pigeon',secs:60,sides:1,near:'r',cam:[-36,20],feel:'glute',
 cue:'Front shin across, back leg long. Keep your hips level and fold slowly over the front leg.',easy:'Easier: cushion under your hip, foot closer in. Your knee must feel fine.',
 keys:[[[.55,.83,0],[.3,.95,0],.42,1.8,.5],[[.96,.25,0],[1,-.1,0],.84,2.4,4]].map(([t,h,x,d,w])=>
  k(QUAD,{p:[-.05,.15,0],t,h,hl:[x,.04,-.18],hr:[x,.04,.18],fl:[-.89,.05,-.1],tl:[-.15,-.02,0],kl:[0,-1,0],fr:[.28,.05,-.13],tr:[.01,0,-.14],kr:[.4,.05,1]},d,w))},
{id:'hops',name:'Little hops',secs:40,cam:[-60,8],feel:'calf',rel:true,
 cue:'Hop lightly on the spot, knees soft, arms loose. Barely leave the floor.',easy:'Easier: keep your toes down and just bounce your heels.',
 keys:[k(STAND,{p:[-.02,.88,0],hl:[.2,-.32,-.04],hr:[.2,-.32,.04]},.24,.04),k(STAND,{p:[0,1.02,0],fl:[0,.17,-.13],fr:[0,.17,.13],tl:[.12,-.1,-.02],tr:[.12,-.1,.02],hl:[.23,-.27,-.06],hr:[.23,-.27,.06]},.24,.02)]},
{id:'golf',name:'Golf swings',secs:40,cam:[-72,10],feel:'spine',rel:true,
 cue:'Feet planted, arms loose. Turn your chest and let both arms swing to one side, then the other.',easy:'Easier: make smaller swings and keep your hands low.',
 keys:[1,0,-1,0].map(d=>k(STAND,{p:[0,.9,0],fl:[0,.06,-.2],fr:[0,.06,.2],...(d?{sx:[.5*d,0,.87],hx:[.18*d,0,.98],
  hl:d>0?[.12,-.12,-.53]:[.3,-.24,.38],hr:d>0?[.3,-.24,-.38]:[.12,-.12,.53]}:{hl:[.2,-.5,.08],hr:[.2,-.5,-.08]})},.6,d?.12:0))},
{id:'sky',name:'Hold up the sky',secs:40,cam:[-66,8],feel:'side',rel:true,
 cue:'Lift both hands up the middle and press the sky, rising onto your toes. Open your arms down.',easy:'Easier: keep your heels on the floor.',
 keys:[k(STAND,{hl:[.2,-.44,.1],hr:[.2,-.44,-.1]},1.2,.3),k(STAND,{hl:[.24,-.08,.1],hr:[.24,-.08,-.1],el:[0,-.3,-1],er:[0,-.3,1]},1.3,0),
  k(STAND,{...TIPTOE,hl:[.04,.55,.1],hr:[.04,.55,-.1],h:[.15,1,0],el:[0,0,-1],er:[0,0,1]},1.5,1),k(STAND,{hl:[.04,.03,-.56],hr:[.04,.03,.56]},1.4,0)]},
{id:'bow',name:'Draw the bow',secs:40,cam:[-86,8],feel:'chest',rel:true,
 cue:'Sink into a wide stance. Push one arm out and pull the other back, like drawing a bow.',easy:'Easier: stand taller. Your knees point the same way as your toes.',
 keys:[0,1,0,-1].map(d=>k(HORSE,d?{hl:d>0?[.05,.03,-.57]:[.14,-.02,-.06],hr:d>0?[.14,-.02,.06]:[.05,.03,.57],h:[.02,1,-.18*d],el:[0,0,-1],er:[0,0,1]}
  :{p:[-.06,.76,0],hl:[.24,-.12,.2],hr:[.24,-.12,-.2],el:[0,-.6,-1],er:[0,-.6,1]},1.3,d?1:.1))},
{id:'sway',name:'Low sway',secs:40,cam:[-82,12],feel:'low',
 cue:'Wide stance, hands on your thighs. Swing your chest low from one knee to the other.',easy:'Easier: stand higher and keep the circle small. Do not let your head hang.',
 keys:[[.62,.75,.42,-.09],[.9,.5,0,0],[.62,.75,-.42,.09],[.9,.5,0,0]].map(([x,y,z,p])=>k(HORSE,{p:[-.16,.62,p],t:[x,y,z],h:[x,y+.15,z],hl:[.15,.45,-.31],hr:[.15,.45,.31],el:[-.2,.3,-1],er:[-.2,.3,1]},1.3,z?.5:0))},
{id:'feet',name:'Hands to feet',secs:40,cam:[-26,10],feel:'ham',
 cue:'Reach up tall, then slide your hands down the front of your legs towards your feet.',easy:'Easier: bend your knees and stop at your shins. Roll up slowly.',
 keys:[k(STAND,{hl:[.05,1.98,-.15],hr:[.05,1.98,.15],el:[0,0,-1],er:[0,0,1]},1.4,.5),k(STAND,{p:[-.06,.91,0],t:[.7,.71,0],h:[.8,.6,0],hl:[.72,.92,-.15],hr:[.72,.92,.15]},.9,0),k(STAND,{p:[-.1,.9,0],t:[1,.12,0],h:[1,0,0],hl:[.5,.44,-.15],hr:[.5,.44,.15]},.9,0),
  k(STAND,{p:[-.13,.89,0],t:[.5,-.86,0],h:[.3,-.95,0],hl:[.17,.12,-.15],hr:[.17,.12,.15]},1.3,1.3),k(STAND,{p:[-.1,.9,0],t:[1,.12,0],h:[1,0,0],hl:[.5,.44,-.15],hr:[.5,.44,.15]},.9,0),k(STAND,{p:[-.06,.91,0],t:[.7,.71,0],h:[.8,.6,0],hl:[.72,.92,-.15],hr:[.72,.92,.15]},.9,0)]},
{id:'tap',name:'Chest tapping',secs:40,cam:[-66,8],feel:'chest',rel:true,
 cue:'Tap lightly with a loose hand below your collarbone and towards your armpit. Swap hands.',easy:'Keep it light, like patting a dog. It should never hurt.',
 keys:[1,1,1,1,-1,-1,-1,-1].flatMap((d,i)=>[.2,.09].map(x=>{const z=.26-(i%4)*.05,hand=[x,-.1-(i%4)*.03,-z*d];return k(STAND,{...(d>0?{hr:hand,er:[0,-.6,1]}:{hl:hand,el:[0,-.6,-1]})},x>.1?.3:.18,.03)}))},
{id:'belly',name:'Belly breathing',secs:60,cam:[-40,8],feel:'chest',rel:true,
 cue:'Hands on your belly. Breathe in through your nose and let it grow. Breathe out longer.',easy:'Close your eyes if you like. Shoulders stay down.',
 keys:[k(STAND,{hl:[.17,-.42,.1],hr:[.17,-.42,-.1],el:[-.3,-.2,-1],er:[-.3,-.2,1],p:[0,.925,0]},5,.6),k(STAND,{hl:[.25,-.41,.09],hr:[.25,-.41,-.09],el:[-.3,-.2,-1],er:[-.3,-.2,1],b:[.045,0,0],h:[-.03,1,0],p:[0,.935,0]},4,.4)]},
{id:'seiza',name:'Kneeling sit',secs:45,cam:[-34,12],feel:'quad',
 cue:'Kneel and sit back on your heels, tops of your feet flat. Sit tall and breathe slowly.',easy:'Easier: cushion between your hips and heels. Skip it if your knees complain.',
 keys:[k(KNEEL,{},3.5,.5),k(KNEEL,{t:[-.01,1,0],h:[-.02,1,0],b:[.03,0,0]},3.5,.5)]},
{id:'cans',name:'Can lifts',secs:40,cam:[-56,30],feel:'chest',prop:'cans',
 cue:'On your front, a small can in each hand. Lift them from in front out to your sides and back.',easy:'Easier: do it with empty hands. Keep your forehead near the floor.',
 keys:[k(REST,{hl:[.98,.08,-.14],hr:[.98,.08,.14]},.9,.3),k(REST,{hl:[.88,.25,-.45],hr:[.88,.25,.45]},.8,0),k(REST,{hl:[.6,.2,-.56],hr:[.6,.2,.56],el:[-1,.2,-.4],er:[-1,.2,.4]},.8,.6),k(REST,{hl:[.88,.25,-.45],hr:[.88,.25,.45]},.8,0)]},
{id:'sweeps',name:'Stick sweeps',secs:40,cam:[-56,30],feel:'chest',prop:'stick',
 cue:'On your front, hold a broomstick wide in front of you. Sweep it slowly to one side, then the other.',easy:'Easier: let the stick slide on the floor.',
 keys:[1,0,-1,0].map(d=>k(REST,d?{t:[1,.1,.14*d],hl:d>0?[.98,.2,.02]:[.42,.2,-.7],hr:d>0?[.42,.2,.7]:[.98,.2,-.02],h:[1,.05,.15*d]}:{t:[1,.1,0],hl:[.86,.22,-.52],hr:[.86,.22,.52]},1.1,d?.5:0))},
{id:'pulls',name:'Stick pull-downs',secs:40,cam:[-56,30],feel:'chest',prop:'stick',
 cue:'Reach the stick out long, then pull it over your head to your shoulders. Squeeze and reach again.',easy:'Easier: pull it only to the top of your head, or use a towel.',
 keys:[k(REST,{t:[1,.12,0],hl:[.95,.24,-.46],hr:[.95,.24,.46]},1.3,.4),k(REST,{t:[1,.16,0],hl:[.56,.33,-.5],hr:[.56,.33,.5],el:[-1,-.4,0],er:[-1,-.4,0]},1.3,.7)]},
{id:'goal',name:'Goalpost lifts',secs:40,cam:[-56,30],feel:'chest',
 cue:'On your front, elbows out and bent. Lift your hands and elbows off the floor, hold, lower.',easy:'Harder: loop a light band around your feet and hold the ends.',
 keys:[k(REST,{hl:[.79,.04,-.42],hr:[.79,.04,.42],el:[-.5,0,-1],er:[-.5,0,1]},1,.3),k(REST,{t:[1,.08,0],hl:[.74,.3,-.44],hr:[.74,.3,.44],el:[-.6,.1,-1],er:[-.6,.1,1]},1,.8)]},
{id:'press',name:'Lying stick press',secs:40,cam:[-56,30],feel:'chest',prop:'stick',
 cue:'Lift your chest a little. Push the stick away in front of you, then pull it back in.',easy:'Easier: keep your chest lower. Harder: put a band across your back.',
 keys:[k(REST,{t:[.94,.34,0],h:[.85,.4,0],hl:[.68,.27,-.42],hr:[.68,.27,.42],el:[-1,-.3,-.6],er:[-1,-.3,.6]},1.1,.4),k(REST,{t:[.94,.34,0],h:[.85,.4,0],hl:[.98,.36,-.34],hr:[.98,.36,.34],el:[0,-.4,-1],er:[0,-.4,1]},1.1,.6)]},
{id:'breathe',name:'Tall breaths',secs:30,cam:[-78,6],feel:'chest',rel:true,
 cue:'Breathe in and sweep your arms up. Breathe out and let them float down.',easy:'Four slow breaths and you are ready for the day.',
 keys:[k(STAND,{},1.5,.6),k(STAND,{hl:[.04,.02,-.56],hr:[.04,.02,.56]},1.5,0),
  k(STAND,{hl:[.03,.57,-.05],hr:[.03,.57,.05],h:[.12,1,0]},1.5,.7),k(STAND,{hl:[.04,.02,-.56],hr:[.04,.02,.56]},1.5,0)]}
];

// The routines, in order. 'id:seconds' overrides the usual time.
const LISTS={
 5:'cat lunge pigeon knees bridge hinge',
 10:'cat:35 dog lunge pigeon knees bridge twist quad:40 hinge toes circles breathe',
 15:'cat wrist thread dog dogtwist lunge pigeon cobra knees bridge twist:60 quad hinge:60 toes circles wide breathe',
 back:'cat wipers rolls scorpion slides knees twist',
 hips:'cat:30 table hiplift pulses elbows reachups leglift straddle',
 posture:'cat:30 thread cans sweeps pulls goal press',
 qigong:'hops golf sky bow sway feet tap belly seiza'};
for(const n in LISTS)LISTS[n]=LISTS[n].split(' ').map(x=>{const[id,secs]=x.split(':'),m=MOVES.find(m=>m.id===id);return secs?{...m,secs:+secs}:m});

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
const FIELD=['p','t','b','h','sx','hx','hl','hr','fl','fr','tl','tr','kl','kr','el','er','n'];
const BASE={b:[0,0,0],sx:[0,0,1],hx:[0,0,1],tl:[.15,-.04,-.03],tr:[.15,-.04,.03]};
function full(q){const o={...BASE,n:[L.torso],...q};if(q.c){o.t=sub(q.c,q.p);o.n=[len(o.t)]}o.t=norm(o.t);for(const f of['kl','kr','el','er'])o[f]=norm(o[f]);return o}
function solve(q,rel){
  const s=norm(q.sx),h=norm(q.hx),neck=add(q.p,norm(q.t),q.n[0]),mid=add(mix(q.p,neck,.5),q.b);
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
