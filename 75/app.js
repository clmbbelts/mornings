{
const $=s=>document.querySelector(s),KEY='seventyfive.v1',DAYS=75,BACK=10;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RULES=[
  {id:'wake',name:'Up at the same time'},
  {id:'phone',name:'No phone for the first hour'},
  {id:'goals',name:'Goals written down',sub:'Every morning. Paper counts.'},
  {id:'out',name:'45 min workout, outside',need:45,time:1,short:'Outside workout'},
  {id:'in',name:'45 min workout',need:45,time:1,short:'Second workout'},
  {id:'hustle',name:'3 hours on a side hustle',need:180,time:1,short:'Side hustle'},
  {id:'read',name:'20 pages of fiction',need:20,short:'Fiction'}];
const KINDS={class:'Class',hustle:'Side hustle',out:'Workout outside',in:'Workout',read:'Fiction',other:'Other'};
const NEED={out:45,in:45,hustle:180,read:40};
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// ---------- dates ----------
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)},add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const gap=(a,b)=>Math.round((D(b)-D(a))/864e5),today=()=>iso(new Date()),wday=s=>(D(s).getDay()+6)%7;
const nice=(s,o={weekday:'long',day:'numeric',month:'long'})=>D(s).toLocaleDateString('en-GB',o);
const mins=t=>{const[a,b]=t.split(':').map(Number);return a*60+b},hm=m=>{m=(Math.round(m)%1440+1440)%1440;return`${pad(m/60|0)}:${pad(m%60)}`};
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};
const dur=m=>{m=Math.round(m);return m<60?`${m} min`:`${m/60|0} h${m%60?` ${m%60} min`:''}`};

// ---------- saved data (stays on this phone) ----------
const fresh=()=>({start:'2027-01-01',wake:'06:30',blocks:[{id:1,n:'Outside workout',k:'out',d:[0,1,2,3,4,5,6],s:'06:40',e:'07:25'}],goals:['','',''],days:{},weeks:{},timer:null,ready:false});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('This phone is not saving. Check private browsing.')}};
const day=d=>S.days[d]||{};
const patch=(d,o)=>{S.days[d]={...day(d),...o};save()};

// ---------- the rules ----------
const val=(d,r)=>{const v=day(d)[r.id]||0;return S.timer&&S.timer.d===d&&S.timer.r===r.id?v+(Date.now()-S.timer.t)/6e4:v};
const ok=(d,r)=>r.need?val(d,r)>=r.need:day(d)[r.id]===true;
const full=d=>RULES.every(r=>ok(d,r)),left=d=>RULES.filter(r=>!ok(d,r));
function count(upto=today()){ // a full day adds one, a missed day takes ten
  let n=0,hits=0,misses=0,best=0,end=null;const t=today();
  for(let d=S.start;d<=upto;d=add(d,1)){if(full(d)){n++;hits++}else if(d<t){n=Math.max(0,n-BACK);misses++}best=Math.max(best,n);if(n>=DAYS){end=d;break}}
  return{n,hits,misses,best,end}}
const begun=()=>today()>=S.start;
const lockOn=()=>{const m=nowM(),w=mins(S.wake),x=day(today());return begun()&&!count().end&&m>=w&&m<w+60&&!x.opened};

// ---------- timer ----------
function stop(){const t=S.timer;if(!t)return;const v=(day(t.d)[t.r]||0)+(Date.now()-t.t)/6e4;S.timer=null;patch(t.d,{[t.r]:Math.min(600,Math.round(v*10)/10)})}

// ---------- drawing ----------
let tab='today',planDay=wday(today()),fx=0,shown=-1;
const TICK='<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>',CROSS='<span class="tick"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></span>';
function rows(d){return'<ul class="rules">'+RULES.map(r=>{const done=ok(d,r),bad=day(d)[r.id]==='x',v=val(d,r),live=S.timer&&S.timer.d===d&&S.timer.r===r.id;
  let sub=r.sub||'',chip='';
  if(r.id==='wake')sub=`Out of bed at ${S.wake}`;
  if(r.id==='phone')sub=bad?'Broken today. Tap to change.':`Phone away until ${hm(mins(S.wake)+60)}`;
  if(r.id==='goals'&&day(d).text)sub=day(d).text.split('\n')[0];
  if(r.time){sub=v>=1?`${dur(v)} of ${dur(r.need)}`:r.id==='hustle'?'Something that makes you learn new skills':r.id==='out'?'Any weather':'Gym, climbing, mobility';
    if(d===today()&&(!done||live))chip=`<button class="chip ${live?'live':''}" data-a="timer" data-r="${r.id}">${live?'Stop':v>=1?'Resume':'Start'}</button>`}
  if(r.id==='read'){sub=`${v} of 20 pages`;if(!done)chip=`<button class="chip" data-a="pages" data-d="${d}">+5</button>`}
  return`<li class="${done?'on':bad?'bad':''}"><button class="main" data-a="rule" data-r="${r.id}" data-d="${d}" aria-pressed="${done}">${bad?CROSS:TICK}<span><b>${r.name}</b><small>${esc(sub)}</small></span></button>${chip}${r.need&&v>0&&!done?`<i class="bar" style="width:${v/r.need*100}%"></i>`:''}</li>`}).join('')+'</ul>'}

const blocksOn=w=>[{n:'Phone away',k:'lock',s:S.wake,e:hm(mins(S.wake)+60)},...S.blocks.filter(b=>b.d.includes(w))].sort((a,b)=>mins(a.s)-mins(b.s)||(a.k==='lock'?-1:1));
function nowLine(){const m=nowM(),b=blocksOn(wday(today())).filter(x=>x.k!=='lock'),cur=b.find(x=>mins(x.s)<=m&&m<mins(x.e)),nx=b.find(x=>mins(x.s)>m);
  if(cur)return`Now: ${cur.n}, until ${cur.e}`;if(nx)return`Next: ${nx.n} at ${nx.s}`;return''}

const V={
today(){const t=today(),c=count(),L=left(t),y=add(t,-1);
  const orb=(b,s)=>`<div class="orb"><canvas></canvas><div><b>${b}</b><span>${s}</span></div></div>`;
  const top=`<div class="top"><span class="mute">${nice(t)}</span><button class="txt" data-a="setup">Setup</button></div>`;
  if(!begun()){const n=gap(t,S.start);return top+orb(n,n===1?'day to go':'days to go')+`<p class="now">Starts ${nice(S.start)}</p><p class="mute">75 days. Miss one rule and you go back 10.</p>
    <div class="card"><h2>Before day one</h2><ol class="steps"><li><span>Pick the wake-up time you can keep every day, weekends too.</span></li><li><span>Turn on the phone lock for your first hour.</span></li><li><span>Write your three goals for 2027.</span></li></ol><div class="row"><button class="pill" data-a="setup">Set it up</button></div></div>
    <section><h2>Every day</h2><ul class="rules">${RULES.map(r=>`<li><span class="main"><span><b>${r.name}</b></span></span></li>`).join('')}</ul></section>`}
  if(c.end)return top+orb(75,'days done')+`<p class="now">You finished on ${nice(c.end)}.</p>`;
  let warn='';if(y>=S.start&&!full(y)&&!day(y).seen){const b=count(add(t,-2)).n;warn=`<div class="card"><h2>Yesterday is open</h2><p class="mute" style="margin-top:8px">Not ticked: ${left(y).map(r=>(r.short||r.name).toLowerCase()).join(', ')}. ${b?`As it stands you go back from ${b} to ${Math.max(0,b-BACK)}.`:'As it stands the day does not count.'}</p><div class="row"><button class="pill" data-a="edit" data-d="${y}">I did it, fix it</button><button class="pill alt" data-a="seen" data-d="${y}">It was a miss</button></div></div>`}
  const sun=wday(t)===6&&!S.weeks[t]?`<div class="card"><h2>Sunday check</h2><p class="mute" style="margin-top:8px">Did this week move your goals? Two minutes.</p><div class="row"><button class="pill" data-a="tab" data-t="goals">Do the check</button></div></div>`:'';
  return top+orb(c.n,`of ${DAYS} days`)+`<p class="now">${L.length?nowLine()||`${L.length} left today`:'Today is done.'}</p><p class="mute small">${L.length?`${RULES.length-L.length} of ${RULES.length} ticked`:c.n<DAYS?`${DAYS-c.n} to go`:''}</p>${warn}${sun}${rows(t)}`},

plan(){const B=blocksOn(planDay),w=mins(S.wake),sum=k=>B.filter(b=>b.k===k).reduce((s,b)=>s+mins(b.e)-mins(b.s),0);
  const miss=Object.keys(NEED).map(k=>[k,Math.max(0,NEED[k]-sum(k))]).filter(x=>x[1]);
  // free time between waking and lights out, with overlaps counted once
  let at=w,free=0;const night=w+960;for(const b of B.filter(b=>b.k!=='lock')){const s=Math.max(mins(b.s),w),e=mins(b.e);if(s>at)free+=s-at;at=Math.max(at,e)}free+=Math.max(0,night-at);
  const want=miss.reduce((s,x)=>s+x[1],0);
  const clash=[];const R=B.filter(b=>b.k!=='lock');R.forEach((b,i)=>{const n=R[i+1];if(n&&mins(n.s)<mins(b.e))clash.push(`${b.n} and ${n.n} overlap`)});
  R.forEach(b=>{if(mins(b.s)<w)clash.push(`${b.n} starts before you wake up`)});
  return`<div class="top"><h1>plan</h1><button class="txt" data-a="block">Add</button></div>
  <div class="seg" style="margin-top:20px">${WD.map((n,i)=>`<button data-a="pday" data-i="${i}" aria-pressed="${i===planDay}" aria-label="${n}">${n[0]}</button>`).join('')}</div>
  <section style="margin-top:18px">${B.map(b=>`<button class="blk k-${b.k}" ${b.k==='lock'?'data-a="setup"':`data-a="block" data-id="${b.id}"`}><time>${b.s}<i>${b.e}</i></time><div><b>${esc(b.n)}</b><small>${b.k==='lock'?'First hour, best spent outside':KINDS[b.k]}</small></div></button>`).join('')}
  <div class="blk"><time>${hm(night)}</time><div style="background:none;padding-left:0"><b>Lights out</b><small>8 hours before ${S.wake}</small></div></div></section>
  <div class="card"><h2>${miss.length?'Still to place':'Everything fits'}</h2><ul class="fit" style="margin-top:8px">${miss.map(([k,m])=>`<li><span>${KINDS[k]}</span><span>${dur(m)}</span></li>`).join('')}<li><span class="mute">Free time left</span><span>${dur(free)}</span></li></ul>
  ${want>free?`<p class="ember">This day is ${dur(want-free)} short. Something has to move.</p>`:''}${clash.map(x=>`<p class="ember">${esc(x)}.</p>`).join('')}</div>
  <div class="row"><button class="pill alt" data-a="paste">Paste a plan from Claude</button></div>`},

goals(){const t=today(),wk=add(t,6-wday(t)),W=S.weeks[wk]||{},from=[add(wk,-6),S.start].sort()[1];
  const G=S.goals.map((g,i)=>[g,i]).filter(x=>x[0].trim());let days=0;const fail=RULES.map(r=>{let f=0;for(let d=from;d<t;d=add(d,1))if(!ok(d,r))f++;return[r,f]}).sort((a,b)=>b[1]-a[1]);
  for(let d=from;d<=t;d=add(d,1))if(full(d))days++;const H=begun()?hours(from,t):null;
  return`<div class="top"><h1>goals</h1><button class="txt" data-a="goals">Edit</button></div>
  ${G.length?`<ul class="rules">${G.map(([g])=>`<li><span class="main"><span><b>${esc(g)}</b></span></span></li>`).join('')}</ul>`:`<div class="card"><p>What has to be true at the end of 2027? Three at most, each one something you can prove.</p><div class="row"><button class="pill" data-a="goals">Write them</button></div></div>`}
  <section><h2>This week</h2>${!begun()?`<p class="mute">The first check opens on ${nice(S.start)}.</p>`:`
  <p class="mute">${days} full ${days===1?'day':'days'}, ${dur(H.hustle)} on the side hustle, ${H.read} pages.${fail[0][1]?` Slipped most: ${(fail[0][0].short||fail[0][0].name).toLowerCase()}.`:''}</p>
  ${G.map(([g,i])=>`<label>${esc(g)}</label><div class="seg">${['Slipped','Stood still','Moved'].map((x,j)=>`<button data-a="rate" data-w="${wk}" data-i="${i}" data-v="${j}" aria-pressed="${W.r?.[i]===j}">${x}</button>`).join('')}</div>`).join('')}
  <label for="chg">One thing to change next week</label><textarea id="chg" data-week="${wk}" placeholder="Smaller is better">${esc(W.c)}</textarea>
  <div class="row"><button class="pill" data-a="copy">Copy my week for Claude</button></div>
  <p class="mute small" style="margin-top:10px">Paste it in the chat and we adjust the plan from there.</p>`}</section>
  ${Object.keys(S.weeks).filter(k=>k!==wk&&S.weeks[k].c).sort().reverse().map((k,i)=>`${i?'':'<section><h2>Earlier</h2>'}<p style="margin-top:12px"><span class="mute small">${nice(k,{day:'numeric',month:'long'})}</span><br>${esc(S.weeks[k].c)}</p>`).join('')}`},

days(){const c=count(),t=today(),end=add(t<S.start?S.start:t,DAYS-1-c.n+(begun()&&!full(t)?0:begun()?1:0));
  const first=add(S.start,-wday(S.start));let cells='';const last=[add(first,DAYS+6),add(t,6)].sort()[1];
  for(let d=first;d<=last;d=add(d,1)){const l=+d.slice(8);cells+=d<S.start?'<i></i>':d>t?`<i>${l}</i>`:`<button data-a="edit" data-d="${d}" class="${full(d)?'hit':d===t?'now':'miss'}" aria-label="${nice(d)}">${l}</button>`}
  return`<div class="top"><h1>${c.n} lit</h1></div><p class="mute" style="margin-top:8px">One window for every full day. ${c.n?`A miss turns off ${Math.min(BACK,c.n)}.`:'A miss turns off ten.'}</p>${sky(c.n)}
  <div class="stats"><div><b>${c.hits}</b><span>full days</span></div><div><b>${c.misses}</b><span>missed</span></div><div><b>${c.best}</b><span>highest</span></div></div>
  <p style="margin-top:18px">${c.end?'Finished.':`With no more misses you finish on ${nice(end,{day:'numeric',month:'long'})}.`}</p>
  <section><h2>Day by day</h2><div class="cal">${WD.map(x=>`<small>${x[0]}</small>`).join('')}${cells}</div><p class="mute small" style="margin-top:12px">Tap a past day to correct it.</p></section>`}};

function hours(a,b){const o={hustle:0,read:0,in:0,out:0};for(let d=a;d<=b;d=add(d,1))for(const k in o)o[k]+=val(d,RULES.find(r=>r.id===k));o.read=Math.round(o.read);return o}

function sky(n){ // 75 windows in four towers
  const T=[[26,2,5],[112,3,11],[228,3,6],[318,2,7]],base=300;let o='',w=0;
  const far=[[0,120],[34,150],[70,104],[96,170],[150,90],[196,140],[214,112],[262,176],[300,128],[352,150],[380,100]];
  for(const[x,h]of far)o+=`<rect x="${x}" y="${base-h}" width="42" height="${h}" fill="#0a1236"/>`;
  for(const[x,c,r]of T){const W=c*22+14,h=r*21+20;o+=`<rect x="${x}" y="${base-h}" width="${W}" height="${h}" fill="#06070f"/>`;
    if(r===11)o+=`<path d="M${x+14} ${base-h}v-10h${W-28}v10zM${x+W/2-9} ${base-h-10}v-9h18v9zM${x+W/2-1} ${base-h-19}v-26h2v26z" fill="#06070f"/>`;
    for(let j=0;j<r;j++)for(let i=0;i<c;i++){const on=w<n,q=(w*37%11)/11;o+=`<rect x="${x+10+i*22}" y="${base-20-j*21}" width="14" height="12" rx="1.5" fill="${on?`hsl(${34+q*10} ${88-q*14}% ${60+q*14}%)`:'#161b36'}"/>`;w++}}
  return`<svg class="sky" viewBox="0 0 400 312" role="img" aria-label="${n} of 75 windows lit"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#050507"/><stop offset=".55" stop-color="#0d1d66"/><stop offset=".88" stop-color="#2b4fc4"/><stop offset="1" stop-color="#9a4a3c"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/>${o}<rect y="300" width="400" height="12" fill="#06070f"/></svg>`}

function orbTo(p,dim){const cv=document.querySelector(dim?'#lock canvas':'#view canvas');if(!cv)return;cancelAnimationFrame(fx);
  if(dim||shown<0||Math.abs(p-shown)<.0005||matchMedia('(prefers-reduced-motion:reduce)').matches){Orb(cv,p,dim||1);if(!dim)shown=p;return}
  const a=shown,t0=performance.now();shown=p;Orb(cv,a);const f=t=>{const k=Math.min(1,(t-t0)/900);Orb(cv,a+(p-a)*(1-(1-k)**3));if(k<1&&cv.isConnected)fx=requestAnimationFrame(f)};fx=requestAnimationFrame(f)}

function draw(){$('#view').innerHTML=V[tab]();
  $('#nav').innerHTML='<div>'+[['today','Today'],['plan','Plan'],['goals','Goals'],['days','75']].map(([k,n])=>`<button data-a="tab" data-t="${k}" ${k===tab?'aria-current="page"':''}>${n}</button>`).join('')+'</div>';
  if(tab==='today'){const t=today(),c=count();orbTo(begun()?Math.min(1,(c.n+(full(t)?0:(RULES.length-left(t).length)/RULES.length))/DAYS):0)}lock()}

// ---------- first hour ----------
let peek=false;
function lock(){const on=peek||lockOn(),L=$('#lock');if(!on){if(!L.hidden){L.hidden=true;L.innerHTML='';document.body.style.overflow=''}return}
  const end=mins(S.wake)+60,m=peek?47:Math.ceil(end-nowM());
  if(L.hidden){L.hidden=false;document.body.style.overflow='hidden';const d=$('#sheet');if(d.open)d.close();
    L.innerHTML=`<div><h1>put it down</h1><p class="mute" style="margin-top:14px">Go outside. Take paper and write your goals.</p></div><div class="orb"><canvas></canvas><div><b id="lm"></b><span>min until ${hm(end)}</span></div></div>${peek?'<button class="hold" data-a="unpeek">Close the preview</button>':'<button class="hold" id="hold">Hold to open. That breaks rule 2.</button>'}`;
    orbTo(.04,.55);const h=$('#hold');if(h){let t;const off=()=>{clearTimeout(t);h.classList.remove('go')};
      h.onpointerdown=()=>{h.classList.add('go');t=setTimeout(()=>{patch(today(),{opened:true,phone:'x'});draw()},3000)};h.onpointerup=h.onpointerleave=h.onpointercancel=off;h.oncontextmenu=e=>e.preventDefault()}}
  $('#lm').textContent=m}

// ---------- sheets ----------
let formDays=[],editing=null;
const sheet=h=>{const d=$('#sheet');d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0};
const shut=()=>{const d=$('#sheet');if(d.open)d.close()};
const head=(t,b='Done',a='close')=>`<div class="top"><h2>${t}</h2><button class="txt" data-a="${a}">${b}</button></div>`;
function daySheet(d){editing=d;sheet(head(nice(d,{weekday:'long',day:'numeric',month:'short'}))+rows(d))}
function goalSheet(d){sheet(head('Your goals today','Save','savetext')+`${S.goals.some(g=>g.trim())?'':'<p class="mute">Tip: set your three 2027 goals in the Goals tab.</p>'}<label for="gt">Write them again, from memory</label><textarea id="gt" data-d="${d}" style="min-height:170px">${esc(day(d).text)}</textarea><div class="row"><button class="pill" data-a="savetext">Save</button><button class="pill alt" data-a="paper" data-d="${d}">I wrote them on paper</button></div>`)}
function blockSheet(id){const b=S.blocks.find(x=>x.id==id)||{n:'',k:'class',d:[planDay],s:'16:00',e:'17:00'};formDays=[...b.d];
  sheet(head(id?'Edit':'Add to the plan','Cancel')+`<form data-id="${id||''}"><label>What<input name="n" value="${esc(b.n)}" maxlength="60" placeholder="German class" autocomplete="off"></label>
  <label>Kind<select name="k">${Object.entries(KINDS).map(([k,n])=>`<option value="${k}" ${k===b.k?'selected':''}>${n}</option>`).join('')}</select></label>
  <div class="row" style="margin-top:0"><label>From<input type="time" name="s" value="${b.s}" required></label><label>To<input type="time" name="e" value="${b.e}" required></label></div>
  <label>Days</label><div class="seg">${WD.map((n,i)=>`<button type="button" data-a="fday" data-i="${i}" aria-pressed="${formDays.includes(i)}" aria-label="${n}">${n[0]}</button>`).join('')}</div>
  <div class="row"><button class="pill">Save</button></div>${id?`<button type="button" class="pill warn" data-a="del" data-id="${id}">Delete</button>`:''}</form>`)}
function setup(){const w=mins(S.wake),a=S.wake,b=hm(w+60);sheet(head('Setup')+`
  <div class="row" style="margin-top:0"><label>Wake-up time<input type="time" id="wk" value="${S.wake}"></label><label>Day one<input type="date" id="st" value="${S.start}"></label></div>
  <p class="mute small" style="margin-top:8px">For 8 hours of sleep, lights out at ${hm(w-480)}.</p>
  <section><h2>Lock the first hour</h2><p class="mute">A web app is not allowed to lock an iPhone, but the iPhone can do it. Set this once and your apps are blocked from ${a} to ${b}.</p>
  <ol class="steps"><li><span>Settings, Screen Time, Screen Time Schedule. Turn on Schedule and add one for every day. On iOS 26 or older this is called Downtime.</span></li>
  <li><span>Set the window to ${a} to ${b} and allow nothing in it.</span></li>
  <li><span>In Always Allowed keep only Phone, Clock and Maps.</span></li>
  <li><span>In Manage Screen Time tap Lock Screen Time Settings. Let someone else type the code, or you will talk yourself out of it.</span></li></ol>
  <h2 style="margin-top:22px;font-size:19px">Harder: shut the phone in your face</h2><p class="mute" style="margin-top:6px">In Shortcuts, Automation, new, App. Pick the apps that pull you in, Is Opened, Run Immediately. Add these actions:</p>
  <ol class="steps"><li><span>Format Date: Current Date, custom format HHmm.</span></li><li><span>Get Numbers from Input.</span></li><li><span>If the number is between ${+a.replace(':','')} and ${+b.replace(':','')}.</span></li><li><span>Lock Screen, then End If.</span></li></ol>
  <p class="mute" style="margin-top:14px">Best of all: charge the phone in another room and wake up to a real alarm clock.</p>
  <div class="row"><button class="pill alt" data-a="peek">See the first-hour screen</button></div></section>
  <section><h2>Your data</h2><p class="mute">Everything stays on this phone and nothing is sent anywhere. Deleting the app deletes it, so keep a backup now and then.</p>
  <div class="row"><button class="pill alt" data-a="backup">Copy a backup</button><button class="pill alt" data-a="paste">Paste plan or backup</button></div></section>`)}
const pasteSheet=()=>sheet(head('Paste it here','Cancel')+`<textarea id="pt" style="min-height:200px" placeholder="A plan from Claude, or a backup" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="row"><button class="pill" data-a="load">Load it</button></div>`);

// ---------- in and out ----------
const isT=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x),isD=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&iso(D(x))===x;
function load(txt){const raw=txt.replace(/[\u201c\u201d\u201e]/g,'"'),o=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)),n={};
  if(isT(o.wake))n.wake=o.wake;if(isD(o.start))n.start=o.start;
  if(Array.isArray(o.goals))n.goals=[0,1,2].map(i=>String(o.goals[i]??'').slice(0,200));
  if(Array.isArray(o.blocks))n.blocks=o.blocks.map((b,i)=>({id:i+1,n:String(b.n||KINDS[b.k]||'Block').slice(0,60),k:KINDS[b.k]?b.k:'other',d:(Array.isArray(b.d)?b.d:[]).filter(x=>x>=0&&x<7),s:b.s,e:b.e})).filter(b=>isT(b.s)&&isT(b.e)&&mins(b.e)>mins(b.s)&&b.d.length);
  if(o.days&&typeof o.days==='object'){n.days={};for(const k in o.days)if(isD(k)){const q=o.days[k],r={};for(const u of RULES){const v=q?.[u.id];if(u.need?Number.isFinite(v)&&v>=0:v===true||v==='x')r[u.id]=v}if(q?.text)r.text=String(q.text);if(q?.opened)r.opened=true;if(q?.seen)r.seen=true;n.days[k]=r}}
  if(o.weeks&&typeof o.weeks==='object'){n.weeks={};for(const k in o.weeks)if(isD(k))n.weeks[k]={c:String(o.weeks[k]?.c||''),r:[0,1,2].map(i=>[0,1,2].includes(o.weeks[k]?.r?.[i])?o.weeks[k].r[i]:null)}}
  if(!Object.keys(n).length)throw 0;if(n.days)S.timer=null;Object.assign(S,n);save()}
function week(){const t=today(),wk=add(t,6-wday(t)),W=S.weeks[wk]||{},from=[add(t,-6),S.start].sort()[1],c=count(),H=hours(from,t);let o=`My 75 day challenge, week to ${nice(t)}\nCount: ${c.n} of 75 (${c.hits} full days, ${c.misses} missed). Wake-up ${S.wake}.\n\n`;
  for(let d=from;d<=t;d=add(d,1))o+=`${nice(d,{weekday:'short',day:'numeric',month:'short'})}: ${full(d)?'full':(d===t?'so far missing ':'missed ')+left(d).map(r=>r.short||r.name).join(', ')}\n`;
  o+=`\nSide hustle ${dur(H.hustle)}, reading ${H.read} pages, workouts ${dur(H.in+H.out)}.\n`;
  S.goals.forEach((g,i)=>{if(g.trim())o+=`Goal: ${g} (${['slipped','stood still','moved'][W.r?.[i]]||'not rated'})\n`});if(W.c)o+=`Change next week: ${W.c}\n`;
  return o+`\nHelp me adjust my plan. Current plan:\n${JSON.stringify({wake:S.wake,blocks:S.blocks.map(({id,...b})=>b)})}`}
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch{sheet(head('Copy this')+`<textarea readonly style="min-height:300px">${esc(t)}</textarea>`)}}
let tt;function toast(m){const e=$('#toast');($('#sheet').open?$('#sheet'):document.body).append(e);e.textContent=m;e.offsetWidth;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2400)}

// ---------- taps ----------
const again=()=>{const o=$('#sheet').open&&editing;draw();if(o)daySheet(editing)};
const A={
  tab:b=>{tab=b.dataset.t;draw();scrollTo(0,0)},setup,close:shut,peek(){shut();peek=true;lock()},unpeek(){peek=false;lock()},
  rule(b){const r=RULES.find(x=>x.id===b.dataset.r),d=b.dataset.d,on=ok(d,r);
    if(r.id==='goals'&&!on&&d===today())return goalSheet(d);
    if(S.timer&&S.timer.d===d&&S.timer.r===r.id)stop();
    const was=full(d);patch(d,{[r.id]:on?(r.need?0:null):r.need||true});again();if(!was&&full(d)&&d===today())toast('Full day. One more window lit.')},
  timer(b){const r=b.dataset.r,live=S.timer?.r===r&&S.timer.d===today();stop();if(!live)S.timer={r,d:today(),t:Date.now()};save();again()},
  pages(b){const d=b.dataset.d;patch(d,{read:Math.min(20,(day(d).read||0)+5)});again()},
  edit:b=>daySheet(b.dataset.d),seen(b){patch(b.dataset.d,{seen:true});draw()},
  paper(b){patch(b.dataset.d,{goals:true});shut();draw()},
  savetext(){const t=$('#gt'),v=t.value.trim();if(!v)return toast('Write at least one goal.');patch(t.dataset.d,{goals:true,text:v});shut();draw()},
  goals(){sheet(head('Goals for 2027','Cancel')+[0,1,2].map(i=>`<label>Goal ${i+1}<input class="gi" maxlength="200" value="${esc(S.goals[i])}" placeholder="${['Pass the B1 exam in June','Climb 7a outdoors','Five shops selling my product'][i]}"></label>`).join('')+'<div class="row"><button class="pill" data-a="savegoals">Save</button></div>')},
  savegoals(){S.goals=[...document.querySelectorAll('.gi')].map(x=>x.value.trim());save();shut();draw()},
  rate(b){const{w,i,v}=b.dataset,W=S.weeks[w]=S.weeks[w]||{r:[],c:''};W.r=W.r||[];W.r[i]=+v;save();const y=scrollY;draw();scrollTo(0,y)},
  pday(b){planDay=+b.dataset.i;draw()},block:b=>blockSheet(b.dataset.id),
  fday(b){const i=+b.dataset.i;formDays=formDays.includes(i)?formDays.filter(x=>x!==i):[...formDays,i];b.setAttribute('aria-pressed',formDays.includes(i))},
  del(b){S.blocks=S.blocks.filter(x=>x.id!=b.dataset.id);save();shut();draw()},
  copy:()=>copy(week(),'Copied. Paste it to Claude.'),backup:()=>copy(JSON.stringify({...S,timer:null}),'Copied. Paste it in Notes.'),
  paste:pasteSheet,load(){try{load($('#pt').value);shut();shown=-1;draw();toast('Loaded.')}catch{toast('That does not look like a plan.')}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b);else if(e.target===$('#sheet'))shut()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));if(!formDays.length)return toast('Pick at least one day.');if(!isT(v.s)||!isT(v.e)||mins(v.e)<=mins(v.s))return toast('The end has to be after the start.');
  const id=+f.dataset.id,b={id:id||Math.max(0,...S.blocks.map(x=>x.id))+1,n:v.n.trim()||KINDS[v.k],k:v.k,s:v.s,e:v.e,d:formDays.sort()};S.blocks=id?S.blocks.map(x=>x.id===id?b:x):[...S.blocks,b];save();shut();draw()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='wk'&&isT(t.value)){S.wake=t.value;save();setup();draw()}if(t.id==='st'&&isD(t.value)){S.start=t.value;save();draw()}});
document.addEventListener('input',e=>{const w=e.target.dataset.week;if(w){S.weeks[w]=S.weeks[w]||{r:[]};S.weeks[w].c=e.target.value;save()}});
$('#sheet').addEventListener('close',()=>{editing=null;document.body.append($('#toast'))});

// ---------- clock ----------
let seen=today(),beat='';
function tick(){if(document.hidden)return;lock();const t=today();if(t!==seen){seen=t;planDay=wday(t)}
  const k=t+Math.floor(nowM())+(S.timer?Math.floor((Date.now()-S.timer.t)/6e4):'');if(k!==beat){beat=k;if(tab==='today'&&!$('#sheet').open)draw()}}
draw();setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{});
}
