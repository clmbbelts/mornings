{
const $=i=>document.getElementById(i),app=$('app'),NS='http://www.w3.org/2000/svg';
const GAP=8; // seconds to get into place before each move
const store={get(k,d){try{return JSON.parse(localStorage.getItem('mm.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mm.'+k,JSON.stringify(v))}catch{}}};
let len=store.get('length',store.get('len')==='short'?'5':'10'),voice=store.get('voice',true),days=store.get('days',[]);
const NAMES={back:['Back','a stiff lower back'],posture:['Posture',null,null,'Grab a broomstick and two cans.'],hips:['Hips','back, hips, shoulders'],qigong:['Qigong',null,'Chinese qigong']};
const routine=n=>LISTS[n],total=n=>routine(n).reduce((s,m)=>s+m.secs+GAP,0);
const minutes=n=>Math.round(total(n)/60),today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};

// ---------- drawing ----------
const fig=$('fig'),el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);fig.append(e);return e};
const P=(c,w)=>el('path',{fill:'none',stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
const parts={};
for(const n of['legA','armA','body','hotspot','legB','armB'])parts[n]=n==='hotspot'?P('var(--hot)',1):P(n.endsWith('A')?'var(--far)':'var(--ink)',1);
const prop=P('var(--sun)',1);const head=el('circle',{fill:'var(--ink)'});
const bounds=m=>{ // frame every move once, so the figure never leaves the screen
  if(m.box)return m.box;const b=[9,9,-9,-9];let T=m.keys.reduce((s,q)=>s+q.d+q.w,0);
  for(let t=0;t<T;t+=.15){const s=poseAt(m,t);for(const n in s){if(n==='miss')continue;const q=project(s[n],m.cam),r=n==='head'?.12:.03;b[0]=Math.min(b[0],q[0]-r);b[1]=Math.min(b[1],q[1]-r);b[2]=Math.max(b[2],q[0]+r);b[3]=Math.max(b[3],q[1]+r)}}
  return m.box=b};
let W=0,H=0;const size=()=>{W=$('stage').clientWidth;H=$('stage').clientHeight};new ResizeObserver(size).observe($('stage'));size();
function draw(m,t,flip,sun){
  if(!W||!H)return;
  const s=poseAt(m,t),b=bounds(m),top=H*.17,bot=H*.86;
  const sc=Math.min((W-56)/Math.max(1.25,b[2]-b[0]),(bot-top)/Math.max(1.02,b[3]-b[1])),mid=(b[0]+b[2])/2*(flip?-1:1);
  const y0=bot+b[1]*sc;
  const to=v=>{const q=project(v,m.cam,flip);return[(W/2+(q[0]-mid)*sc).toFixed(1),(y0-q[1]*sc).toFixed(1),q[2]]},line=(...v)=>'M'+v.map(q=>to(q).slice(0,2).join(' ')).join('L');
  const w=.062*sc,set=(n,d,k=1)=>{parts[n].setAttribute('d',d);parts[n].setAttribute('stroke-width',w*k)};
  // nearer limbs dark, farther limbs pale
  const near=m.near||(project(s.pr,m.cam)[2]+project(s.sr,m.cam)[2]>=project(s.pl,m.cam)[2]+project(s.sl,m.cam)[2]?'r':'l'),far=near==='r'?'l':'r';
  const leg=q=>line(s['p'+q],s['k'+q],s['f'+q],s['t'+q]),arm=q=>line(s['s'+q],s['e'+q],s['h'+q]);
  set('legA',leg(far));set('armA',arm(far));set('legB',leg(near));set('armB',arm(near));
  const pale=Math.abs(Math.sin(m.cam[0]*Math.PI/180))>.94?'var(--ink)':'var(--far)';parts.legA.setAttribute('stroke',pale);parts.armA.setAttribute('stroke',pale);
  const a=to(s.p),c=to(s.neck),ctl=to(add(s.mid,sub(s.mid,mix(s.p,s.neck,.5))));
  set('body',`M${a[0]} ${a[1]}Q${ctl[0]} ${ctl[1]} ${c[0]} ${c[1]}`+line(s.pl,s.pr)+line(s.sl,s.sr)+line(s.neck,mix(s.neck,s.head,.6)),1.12);
  const hq=to(s.head);head.setAttribute('cx',hq[0]);head.setAttribute('cy',hq[1]);head.setAttribute('r',.1*sc);
  // a stick or cans in the hands
  const long=(a,b,x)=>add(b,sub(b,a),x),tick=h=>line(add(h,[0,-.05,0]),add(h,[0,.05,0]));
  prop.setAttribute('d',m.prop==='stick'?line(long(s.hr,s.hl,.14),long(s.hl,s.hr,.14)):m.prop?tick(s.hl)+tick(s.hr):'');prop.setAttribute('stroke-width',m.prop==='stick'?w*.6:w*1.5);prop.setAttribute('stroke','var(--hot)');
  // the part you should feel, in red
  const n=near,F={side:()=>line(mix(s.mid,s.p,.35),mix(s.mid,s.neck,.45)),spine:()=>line(mix(s.mid,s.p,.3),s.mid,mix(s.mid,s.neck,.4)),low:()=>line(mix(s.p,s.mid,.1),mix(s.p,s.mid,.95)),wrist:()=>line(mix(s['h'+n],s['e'+n],.35),s['h'+n]),
    calf:()=>line(mix(s['k'+n],s['f'+n],.2),mix(s['k'+n],s['f'+n],.75)),hip:()=>line(s['p'+n],mix(s['p'+n],s['k'+n],.38)),quad:()=>line(mix(s['p'+n],s['k'+n],.2),mix(s['p'+n],s['k'+n],.8)),ham:()=>line(mix(s['p'+n],s['k'+n],.2),mix(s['p'+n],s['k'+n],.8)),
    glute:()=>line(s['p'+n],mix(s['p'+n],s['k'+n],.3)),chest:()=>line(mix(s.neck,s.p,.12),mix(s.neck,s.p,.5))};
  set('hotspot',F[m.feel]());fig.append(['side','spine','low','chest'].includes(m.feel)?parts.armB:parts.hotspot);
  if(['side','spine','low','chest'].includes(m.feel))fig.insertBefore(parts.hotspot,parts.legB);
  // mat on the floor
  const cx=(m.span||(m.span=(()=>{const q=poseAt(m,0);const xs=['p','hl','hr','fl','fr','neck'].map(i=>q[i][0]);return[Math.min(...xs)-.3,Math.max(...xs)+.3]})()));
  $('mat').setAttribute('d',line([cx[0],0,-.42],[cx[1],0,-.42],[cx[1],0,.42],[cx[0],0,.42])+'Z');$('mat').setAttribute('fill','var(--mat)');
  $('sun').setAttribute('cx',W*.5);$('sun').setAttribute('r',Math.min(W,H)*.27);$('sun').setAttribute('cy',H*(.98-.56*sun));$('sun').setAttribute('fill','var(--sun)');
}

// ---------- sound ----------
let ac;const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function bell(f=660,v=.16,at=0){if(!ac||!voice)return;const t=ac.currentTime+at;for(const[r,g,d]of[[1,1,1.5],[2.76,.25,.6]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*r;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v*g,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ac.destination);o.start(t);o.stop(t+d)}}
function say(x){if(!voice||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang='en-GB';u.rate=.95;speechSynthesis.speak(u)}catch{}}
let lock;const awake=async on=>{try{if(on)lock=await navigator.wakeLock.request('screen');else{await lock?.release();lock=null}}catch{}};

// ---------- timer ----------
let list=[],i=0,phase='gap',left=0,on=false,last=0,tick=0,clock=0,half=false;
const cur=()=>list[i];
function enter(n,quiet){i=n;phase='gap';left=GAP;half=false;clock=0;const m=cur();
  $('name').textContent=m.name;$('cue').textContent=m.cue;$('easy').textContent=m.easy;bars();label();if(!quiet)say(`${m.name}. ${m.cue}`)}
function label(){const m=cur();$('side').textContent=phase==='gap'?(i?'Get into place':'Starting soon'):m.sides?(half?'Other side':'First side'):'';
  $('time').textContent=phase==='gap'?Math.ceil(left):`${Math.floor(Math.ceil(left)/60)}:${String(Math.ceil(left)%60).padStart(2,'0')}`;$('time').style.color=phase==='gap'?'var(--hot)':''}
function bars(){const b=$('bars');if(b.children.length!==list.length)b.innerHTML=list.map(m=>`<i style="flex-grow:${m.secs}"><b></b></i>`).join('');
  list.forEach((m,n)=>b.children[n].firstChild.style.width=(n<i?100:n>i||phase==='gap'?0:100*(1-left/m.secs))+'%')}
const progress=()=>{const t=list.reduce((s,m)=>s+m.secs+GAP,0),d=list.slice(0,i).reduce((s,m)=>s+m.secs+GAP,0);return(d+(phase==='gap'?GAP-left:GAP+cur().secs-left))/t};
function step(dt){left-=dt;clock+=dt;const m=cur();
  if(phase==='move'){if(m.sides&&!half&&left<=m.secs/2){half=true;clock=0;bell(560);say('Other side')}
    const c=Math.ceil(left);if(c!==tick&&c<=3&&c>0)bell(440,.06);tick=c}
  if(left<=0){const over=-left;
    if(phase==='gap'){phase='move';left=m.secs-over;tick=0;bell(660)}
    else if(i+1<list.length){bell(520);enter(i+1);left-=over}
    else return finish()}
  label();bars()}
function setOn(v){on=v;$('pause').textContent=v?'Pause':'Resume';last=performance.now();awake(v);if(!v)try{speechSynthesis.cancel()}catch{}}
function begin(){wake();list=routine(len);app.dataset.v='run';enter(0);setOn(true)}
function home(){on=false;awake(false);try{speechSynthesis.cancel()}catch{}app.dataset.v='home';show()}
function finish(){setOn(false);bell(523,.14);bell(659,.14,.18);bell(784,.14,.36);if(!days.includes(today())){days.push(today());store.set('days',days)}
  const n=days.length,r=(n-1)%21+1;$('dsub').textContent=n===1?'Your first morning. The reel asks for 21.':n<21?`Morning ${n} of 21.`:n===21?'21 mornings. How does your body feel?':`${n} mornings so far.`;
  $('dots').innerHTML=Array.from({length:21},(_,q)=>`<i class="${q<r?'on':''}"></i>`).join('');app.dataset.v='done'}
function show(){const n=days.length;$('days').textContent=NAMES[len]?NAMES[len][3]?NAMES[len][3]:NAMES[len][2]?`${minutes(len)} minutes of ${NAMES[len][2]}.`:`${minutes(len)} minutes for ${NAMES[len][1]}.`:days.includes(today())?`Done today. ${n} ${n===1?'morning':'mornings'} so far.`:n?`${n} ${n===1?'morning':'mornings'} so far. Ready for the next one?`:'Loosen up before the day starts.';
  for(const b of document.querySelectorAll('[data-len]')){b.textContent=NAMES[b.dataset.len]?.[0]??`${minutes(b.dataset.len)} min`;b.setAttribute('aria-pressed',b.dataset.len===len)}
  $('snd').textContent=voice?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',voice);
  $('moves').innerHTML=routine(len).map(m=>`<li><b>${m.name}<span>${m.sides?`${m.secs/2} s each side`:`${m.secs} s`}</span></b><p>${m.cue}</p><p>${m.easy}</p></li>`).join('')}

$('start').onclick=begin;$('again').onclick=home;$('quit').onclick=home;$('pause').onclick=()=>{wake();setOn(!on)};
$('next').onclick=()=>{wake();i+1<list.length?enter(i+1):finish()};$('prev').onclick=()=>{wake();enter(phase==='move'&&cur().secs-left>3?i:Math.max(0,i-1))};
$('snd').onclick=()=>{voice=!voice;store.set('voice',voice);if(!voice)try{speechSynthesis.cancel()}catch{}show()};
$('see').onclick=()=>$('list').hidden=false;$('close').onclick=()=>$('list').hidden=true;
for(const b of document.querySelectorAll('[data-len]'))b.onclick=()=>{len=b.dataset.len;store.set('length',len);show()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)setOn(false)}); // leaving the app pauses it

const calm=matchMedia('(prefers-reduced-motion:reduce)');
function frame(now){const dt=Math.min(1,(now-last)/1000);last=now;const v=app.dataset.v;
  if(v==='run'){if(on)step(dt);if(app.dataset.v==='run')draw(cur(),phase==='gap'?0:clock,cur().sides&&half,progress())}
  else if(v==='home'){const r=routine(len),q=now/1000,n=Math.floor(q/7)%r.length;draw(r[n],calm.matches?0:q%7,false,.72)}
  else draw(MOVES[MOVES.length-1],calm.matches?4.6:now/1000,false,1);
  requestAnimationFrame(frame)}
show();requestAnimationFrame(frame);
// offline copy, when the app is served from its own address
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))try{{
  // a new version takes over by itself, but never in the middle of a routine
  const had=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&app.dataset.v==='home')location.reload()});
  navigator.serviceWorker.register('sw.js').then(g=>{const look=()=>{if(!document.hidden)g.update().catch(()=>{})};look();document.addEventListener('visibilitychange',look)}).catch(()=>{})}}catch{}
}
