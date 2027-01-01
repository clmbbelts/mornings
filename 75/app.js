{
const C=Coros; // the watch
const $=s=>document.querySelector(s),KEY='seventyfive.v1',DAYS=75,BACK=10;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RULES=[
  {id:'wake',h:'#f3df7f',short:'Wake-up'},
  {id:'phone',h:'#b9aee0',short:'Phone-free hour'},
  {id:'goals',h:'#e6bfd8',short:'Goals'},
  {id:'work',h:'#cfe07a',need:45,time:1,short:'Workout'},
  {id:'hustle',h:'#f3b878',need:180,time:1,short:'Side hustle'},
  {id:'read',h:'#a7cfe3',need:20,short:'Reading'}];
const KINDS={class:'Class',hustle:'Side hustle',work:'Workout',read:'Reading',other:'Other'};
const NEED={work:45,hustle:180,read:40};
const SPINE=['#26304f','#c8553a','#4f6b4a','#6a5a9c','#8a6a2f'];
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
const BOOKS=[{t:'Same as Ever',a:'Morgan Housel',p:224,at:0},{t:'The Art of Thinking Clearly',a:'Rolf Dobelli',p:384,at:0}];
const fresh=()=>({v:6,start:'2027-01-04',wake:'06:30',blocks:[],goals:['','',''],books:BOOKS.map(b=>({...b})),cur:0,days:{},weeks:{},train:[...TRAINWEEK],sets:2,habits:[],timer:null});
// version 1 had two workouts a day; they become one. Versions 2 to 4 had books that went out again
const OUT={'The 48 Laws of Power':1,'The White Tiger':0,'Shoe Dog':0,'Project Hail Mary':0}; // 0: gone, 1: replaced by BOOKS[1]
const fix=o=>{if(o.blocks)o.blocks=o.blocks.filter(b=>!(!(o.v>=2)&&b.n==='Outside workout'&&b.s==='06:40'&&b.d.length===7)).map(b=>({...b,k:b.k==='in'||b.k==='out'?'work':b.k}));
  for(const k in o.days||{}){const q=o.days[k];if(q&&q.work==null&&(q.in||q.out))q.work=Math.max(q.in||0,q.out||0)}if(o.timer&&!RULES.some(r=>r.id===o.timer.r))o.timer=null;
  if(Array.isArray(o.books)&&!(o.v>=5)){const now=o.books[o.cur||0],has=o.books.some(b=>b?.t===BOOKS[1].t);
    const l=o.books.map(b=>b&&!b.at&&b.t in OUT?(OUT[b.t]&&!has?{...BOOKS[1]}:null):b).filter(Boolean);o.cur=Math.max(0,l.indexOf(now));o.books=l}
  if(!(o.v>=6)){if(o.start==='2027-01-01')o.start='2027-01-04';if(Array.isArray(o.train)&&o.train.join()==='run,gymA,run,rest,gymB,open,open')o.train=[...TRAINWEEK]}
  o.v=6;return o};
let S=fresh();try{S={...S,...fix(JSON.parse(localStorage.getItem(KEY)||'{}'))}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('This phone is not saving. Check private browsing.')}Sync.later()};
const day=d=>S.days[d]||{};
const book=()=>S.books[S.cur];
const read=(d,n)=>{const v=day(d).read||0,m=Math.max(-v,n),b=book();if(b&&d===today())b.at=Math.max(0,Math.min(b.p,b.at+m));patch(d,{read:v+m})};
const patch=(d,o)=>{S.days[d]={...day(d),...o};save()};

// ---------- the rules ----------
const val=(d,r)=>{const v=day(d)[r.id]||0;return S.timer&&S.timer.d===d&&S.timer.r===r.id?v+(Date.now()-S.timer.t)/6e4:v};
// the kind of training a day had is written down once the day is there, so changing the week later leaves the past alone
const kind=d=>d<today()&&TRAIN[day(d).k]?day(d).k:S.train[wday(d)];
function mark(){const t=today();let c=false;for(let d=S.start;d<=t;d=add(d,1)){const k=S.train[wday(d)],o=day(d).k;if(d===t?o!==k:!o){S.days[d]={...day(d),k};c=true}}if(c)save()}
const ok=(d,r)=>r.id==='work'&&kind(d)==='rest'?true:r.need?val(d,r)>=r.need:day(d)[r.id]===true;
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
let tab='today',planDay=wday(today()),shown=null,pages=[];
const words=(r,d)=>({wake:`Up at ${S.wake}.`,phone:`No phone until ${hm(mins(S.wake)+60)}.`,goals:'Goals in the notebook.',work:TRAIN[kind(d)].w,hustle:'Three hours on my own thing.',read:book()?`20 pages of ${esc(book().t)}.`:'20 pages of a book.'}[r.id]);
function rows(d){return'<ul class="rules">'+RULES.map(r=>{const done=ok(d,r),bad=day(d)[r.id]==='x',v=val(d,r),live=S.timer&&S.timer.d===d&&S.timer.r===r.id,now=d===today();
  let pen='',chip='';
  const q=day(d);if(bad)pen='broken today';
  if(r.id==='wake'&&q.up)pen=done?`up at ${q.up}`:`the watch says ${q.up}`;
  if(r.time){if(v>=1&&(!done||live))pen=done?`${dur(v)}, enough`:`${dur(r.need-v)} to go`;
    if(r.id==='work'&&q.wm&&!live)pen=`${esc(q.wn)}, ${dur(q.wm)}${done?'':v>=1?`. ${dur(Math.max(1,r.need-v))} to go`:''}`;
    if(now&&(!done||live))chip=`<button class="chip ${live?'live':''}" data-a="timer" data-r="${r.id}">${live?'Stop':v>=1?'Go on':'Start'}</button>`;
    if(r.id==='work'&&now&&!live)chip=kind(d)==='rest'?'':`<button class="chip" data-a="train" data-i="${wday(d)}">Open</button>`}
  if(r.id==='read'){const b=book();if(v&&!done)pen=`${20-v} pages to go`;else if(b?.at&&now)pen=b.at>=b.p?'finished, pick the next one':`page ${b.at} of ${b.p}`;if(!done)chip=`<button class="chip" data-a="pages" data-d="${d}" aria-label="Add 5 pages">+5</button>`}
  if(r.id==='goals'&&now&&!pages.some(p=>p.d===d))chip='<button class="chip" data-a="photo">Photo</button>';
  return`<li class="${done?'on':bad?'bad':''}" style="--h:${r.h}"><button class="main" data-a="rule" data-r="${r.id}" data-d="${d}" aria-pressed="${done}"><b><mark>${words(r,d)}</mark></b>${pen?`<span class="pen">${pen}</span>`:''}</button>${chip}</li>`}).join('')+'</ul>'}

const blocksOn=w=>[{n:'Phone away',k:'lock',s:S.wake,e:hm(mins(S.wake)+60)},...S.blocks.filter(b=>b.d.includes(w))].sort((a,b)=>mins(a.s)-mins(b.s)||(a.k==='lock'?-1:1));
function nowLine(){const m=nowM(),b=blocksOn(wday(today())).filter(x=>x.k!=='lock'),cur=b.find(x=>mins(x.s)<=m&&m<mins(x.e)),nx=b.find(x=>mins(x.s)>m);
  if(cur)return`Now: ${cur.n}, until ${cur.e}`;if(nx)return`Next: ${nx.n} at ${nx.s}`;return''}

const pic=(n,a,b)=>`<div id="pic"><canvas id="sky"></canvas><canvas id="sun"></canvas><canvas id="hill"></canvas><div id="num" aria-label="${n}">${n}</div><div class="bar"><span>${nice(today(),{weekday:'long',day:'numeric',month:'short'})}</span><button data-a="setup">Setup</button></div><div class="cap"><span>${a}</span><span>${b}</span></div></div>`;
// what the watch knows: last night, recovery and the last workout
function strip(){if(!C.on)return`<section id="watch"><h2>your watch.</h2><p>Connect COROS and your workout and wake-up tick themselves. You sign in on the COROS page and this app only reads.</p>${C.watch.err?`<p class="pen" style="margin-top:12px">${esc(C.watch.err)}</p>`:''}<div class="row"><button class="pill" data-a="connect">${C.watch.busy?'Connecting':'Connect COROS'}</button></div></section>`;
  const w=C.watch,t=today(),n=Object.keys(w.sleep||{}).sort().pop(),s=n&&gap(n,t)<3?w.sleep[n]:null,l=[...(w.list||[])].sort((a,b)=>a.d<b.d?1:-1)[0],ago=d=>d===t?'today':d===add(t,-1)?'yesterday':nice(d,{day:'numeric',month:'long'});
  const rest=s&&n===t?s.sl:null,rec=w.rec,tip=rec==null||w.err||kind(t)==='rest'?'':rec<50||(rest!=null&&rest<330)?'Go easy: a walk or a light climb still counts.':rec<80||(rest!=null&&rest<420)?'Half charged. Keep it steady today.':rest!=null?S.sets<3?'Slept and recovered. Good day to train.':'Slept and recovered. Make it a hard one.':S.sets<3?'Recovered. Good day to train.':'Recovered. Make it a hard one.';
  const work=RULES.find(r=>r.id==='work');
  return`<section id="watch"><div class="top"><h2>from your watch.</h2><button class="txt" data-a="watch" style="margin-top:-10px">${w.busy?'Checking':'Check again'}</button></div>
  ${w.at?`<div class="stats"><div><b>${s?`${s.sl/60|0}:${pad(s.sl%60)}`:'-'}</b><span>${s&&n!==t?`slept, ${nice(n,{weekday:'long'})}`:'slept'}</span></div><div><b>${s?s.up:'-'}</b><span>woke up</span></div><div><b>${rec==null?'-':rec+'%'}</b><span>recovered</span></div></div>${tip&&!ok(t,work)?`<p class="pen" style="margin-top:16px">${tip}</p>`:''}
  <p class="mute small" style="margin-top:12px">${l?`Last workout: ${esc(l.n)}, ${dur(l.m)}, ${ago(l.d)}.`:'No workout in the last two weeks.'} Checked ${nice(iso(new Date(w.at)))===nice(t)?'':nice(iso(new Date(w.at)),{day:'numeric',month:'short'})+' '}${pad(new Date(w.at).getHours())}:${pad(new Date(w.at).getMinutes())}.</p>`:w.err?'':'<p class="mute">Reading your COROS.</p>'}
  ${w.err?`<p style="margin-top:12px">${esc(w.err)}</p>`:''}</section>`}
// the watch only ever adds: a tick you took off by hand stays off until there is something new
function watched(){const t=today(),sum={};for(const x of C.watch.list){const o=sum[x.d]=sum[x.d]||{m:0,n:[]};o.m+=x.m;if(!o.n.includes(x.n))o.n.push(x.n)}
  const was=full(t);let hit='';
  for(const d in sum){if(d<S.start||d>t)continue;const q=day(d),m=Math.min(600,sum[d].m);if(m<=(q.wm||0))continue;
    const r=RULES.find(r=>r.id==='work'),had=ok(d,r);if(S.timer&&S.timer.d===d&&S.timer.r==='work')S.timer=null;
    patch(d,{work:Math.max(q.work||0,m),wm:m,wn:sum[d].n.join(' + ').slice(0,60)});if(!had&&ok(d,r))hit='Workout ticked by your watch.'}
  for(const d in C.watch.sleep){if(d<S.start||d>t)continue;const s=C.watch.sleep[d],q=day(d);if(q.up===s.up&&q.sl===s.sl)continue;
    patch(d,{up:s.up,sl:s.sl,...(q.wake===undefined&&q.up===undefined&&mins(s.up)<=mins(S.wake)+15?{wake:true}:{})})}
  if(!was&&full(t))hit='Full day. One step up.';if(hit)toast(hit)}
// ---------- habits and the log ----------
const MOOD=['Bad','Low','Okay','Good','Great'],FUEL=['Empty','Low','Okay','Good','Full'];
function habits(d){const H=S.habits,t=today();return`<section class="habits"><div class="top"><h2>habits.</h2><button class="txt" data-a="habit" style="margin-top:-10px">Add a habit</button></div>${H.length?'<ul>'+H.map(h=>{const on=!!day(d).h?.[h.id];
  return`<li><button class="tick" data-a="hab" data-id="${h.id}" data-d="${d}" aria-pressed="${on}"><i></i><b>${esc(h.n)}</b></button><button class="week" data-a="habit" data-id="${h.id}" aria-label="Edit ${esc(h.n)}">${Array.from({length:7},(_,i)=>{const x=add(d,i-6);return`<i class="${day(x).h?.[h.id]?'on':''}"></i>`}).join('')}</button></li>`}).join('')+'</ul>':'<p class="mute">Things you want to keep an eye on next to the six lines, like protein or stretching. They do not move the sun.</p>'}</section>`}
function log(d){const l=day(d).log||{},now=d===today();return`<section class="log"><h2>${now?'how was today?':'the log.'}</h2>
  <label>Mood</label><div class="seg">${MOOD.map((x,i)=>`<button data-a="feel" data-d="${d}" data-k="m" data-v="${i+1}" aria-pressed="${l.m===i+1}">${x}</button>`).join('')}</div>
  <label>Energy</label><div class="seg">${FUEL.map((x,i)=>`<button data-a="feel" data-d="${d}" data-k="e" data-v="${i+1}" aria-pressed="${l.e===i+1}">${x}</button>`).join('')}</div>
  <label for="lt${d}">What I did</label><textarea id="lt${d}" data-log="t" data-d="${d}" placeholder="Training, school, side hustle, anything">${esc(l.t)}</textarea>
  <label for="lf${d}">How it felt</label><textarea id="lf${d}" data-log="f" data-d="${d}" placeholder="Honest beats nice">${esc(l.f)}</textarea>
  ${now?Sync.on?'<p class="mute small" style="margin-top:12px">Claude reads this tonight.</p>':'<div class="row"><button class="pill alt" data-a="copyday">Copy my day for Claude</button></div>':''}</section>`}
const fromClaude=()=>S.note?`<div class="note"><h2>from claude.</h2><p style="white-space:pre-line">${esc(S.note)}</p><div class="row"><button class="pill" data-a="gotit">Got it</button></div></div>`:'';
function stake(c){const s=S.stake;if(!s||c.end)return'';const need=DAYS-c.n,from=today()<S.start?S.start:today(),room=gap(from,s.by)+1-need,n=Math.floor(room/(BACK+1));
  return`<section><h2>the promise.</h2><p>${room<0?`75 by ${nice(s.by,{day:'numeric',month:'long'})} is out of reach. ${esc(s.a)} goes to ${esc(s.to)}.`:`Not at 75 by ${nice(s.by,{day:'numeric',month:'long'})}? Then ${esc(s.a)} goes to ${esc(s.to)}. ${n?`You have room for about ${n} ${n===1?'miss':'misses'}.`:'No room for a miss any more.'}`}</p></section>`}
function grid(){const t=today(),ds=Array.from({length:14},(_,i)=>add(t,i-13)),row=(n,f,h)=>`<li><span>${n}</span>${ds.map(d=>`<i ${f(d)?`style="background:${h}"`:''} class="${d===t?'now':''}"></i>`).join('')}</li>`;
  return`<section><h2>two weeks.</h2><ul class="grid">${RULES.map(r=>row(r.short,d=>d>=S.start&&ok(d,r),r.h)).join('')}${S.habits.map(h=>row(esc(h.n),d=>day(d).h?.[h.id],'#a6adec')).join('')}</ul></section>`}
const V={
today(){const t=today(),c=count(),L=left(t),y=add(t,-1);
  if(!begun()){const n=gap(t,S.start);return pic(n,n===1?'day to go':'days to go','Starts '+nice(S.start,{day:'numeric',month:'long'}))+fromClaude()+`<section style="margin-top:28px"><h1>less talk.</h1><p style="margin-top:14px">Six lines a day, 75 days. Do all six and the sun moves one step up. Miss one and it rolls back ten.</p>${rows(t).replace(/<button class="chip.*?<\/button>/g,'').replace(/<button class="main"[^>]*>/g,'<span class="main">').replace(/<\/button>/g,'</span>')}<div class="row"><button class="pill" data-a="setup">Set it up</button></div></section>`+habits(t)+log(t)+strip()}
  if(c.end)return pic(75,'At the top.',nice(c.end,{day:'numeric',month:'long'}))+`<section style="margin-top:28px"><h1>you made it.</h1><p style="margin-top:14px">75 full days. ${c.misses?`${c.misses} missed on the way.`:'Not one missed.'}</p></section>`;
  let warn='';if(y>=S.start&&!full(y)&&!day(y).seen){const b=count(add(t,-2)).n;warn=`<div class="note"><h2>yesterday is open.</h2><p>Not marked: ${left(y).map(r=>r.short.toLowerCase()).join(', ')}. ${b?`As it stands you roll back from ${b} to ${Math.max(0,b-BACK)}.`:'As it stands the day does not count.'}</p><div class="row"><button class="pill" data-a="edit" data-d="${y}">I did it</button><button class="pill alt" data-a="seen" data-d="${y}">I missed it</button></div></div>`}
  const sun=wday(t)===6&&!S.weeks[t]?`<div class="note"><h2>sunday check.</h2><p>Did this week move your goals? Two minutes.</p><div class="row"><button class="pill" data-a="tab" data-t="goals">Do the check</button></div></div>`:'';
  return pic(c.n,L.length?nowLine()||`${L.length} left today`:'Day done.',`of ${DAYS} days`)+fromClaude()+warn+sun+rows(t)+habits(t)+log(t)+strip()},

plan(){const B=blocksOn(planDay),w=mins(S.wake),sum=k=>B.filter(b=>b.k===k).reduce((s,b)=>s+mins(b.e)-mins(b.s),0);
  const miss=Object.keys(NEED).filter(k=>k!=='work'||S.train[planDay]!=='rest').map(k=>[k,Math.max(0,NEED[k]-sum(k))]).filter(x=>x[1]);
  // free time between waking and lights out, with overlaps counted once
  let at=w,free=0;const night=w+960;for(const b of B.filter(b=>b.k!=='lock')){const s=Math.max(mins(b.s),w),e=mins(b.e);if(s>at)free+=s-at;at=Math.max(at,e)}free+=Math.max(0,night-at);
  const want=miss.reduce((s,x)=>s+x[1],0);
  const clash=[];const R=B.filter(b=>b.k!=='lock');R.forEach((b,i)=>{const n=R[i+1];if(n&&mins(n.s)<mins(b.e))clash.push(`${b.n} and ${n.n} overlap`)});
  R.forEach(b=>{if(mins(b.s)<w)clash.push(`${b.n} starts before you wake up`)});
  return`<div class="top"><h1>the plan.</h1><button class="txt" data-a="block">Add</button></div>
  <div class="seg" style="margin-top:20px">${WD.map((n,i)=>`<button data-a="pday" data-i="${i}" aria-pressed="${i===planDay}" aria-label="${n}">${n[0]}</button>`).join('')}</div>
  <section style="margin-top:18px">${B.map(b=>`<button class="blk k-${b.k}" ${b.k==='lock'?'data-a="setup"':`data-a="block" data-id="${b.id}"`}><time>${b.s}<i>${b.e}</i></time><div><b>${esc(b.n)}</b><small>${b.k==='lock'?'First hour, go outside':KINDS[b.k]}</small></div></button>`).join('')}
  <div class="blk k-end"><time>${hm(night)}</time><div><b>Lights out</b><small>8 hours before ${S.wake}</small></div></div></section>
  <section><h2>${miss.length?'still to place.':'it all fits.'}</h2><ul class="fit" style="margin-top:8px">${miss.map(([k,m])=>`<li><span>${KINDS[k]}</span><b>${dur(m)}</b></li>`).join('')}<li><span>Free time left</span><b>${dur(free)}</b></li></ul>
  ${want>free?`<p class="pen" style="margin-top:12px">This day is ${dur(want-free)} short. Something has to move.</p>`:''}${clash.map(x=>`<p class="pen" style="margin-top:12px">${esc(x)}.</p>`).join('')}</section>
  <div class="row"><button class="pill alt" data-a="paste">Paste a plan from Claude</button></div>
  <section><h2>training.</h2><p class="mute">Tap a day to see it or change it.</p><div style="margin-top:12px">${S.train.map((k,i)=>`<button class="blk k-${k==='rest'?'end':k==='open'?'other':TRAIN[k].gym?'work':'read'}" data-a="train" data-i="${i}"><time>${WD[i]}</time><div><b>${TRAIN[k].n}</b><small>${TRAIN[k].gym?gym(k).slice(0,3).map(x=>esc(x[1].split(',')[0])).join(', ')+' and more':S.tnote?.[i]?esc(S.tnote[i]):k==='rest'?'Counts by itself':'45 minutes'}</small></div></button>`).join('')}</div></section>`},

goals(){const t=today(),wk=add(t,6-wday(t)),W=S.weeks[wk]||{},from=[add(wk,-6),S.start].sort()[1],P=pages[0],G=S.goals.filter(g=>g.trim());
  let days=0;const fail=RULES.map(r=>{let f=0;for(let d=from;d<t;d=add(d,1))if(!ok(d,r))f++;return[r,f]}).sort((a,b)=>b[1]-a[1]);for(let d=from;d<=t;d=add(d,1))if(full(d))days++;const H=begun()?hours(from,t):null,B=begun()?body(from,t):'';
  return`<div class="top"><h1>write it down.</h1></div>
  ${P?`<button class="sheetimg" data-a="view" data-id="${P.id}" aria-label="Open the page"><img src="${P.url}" alt="Notebook page from ${nice(P.d)}"></button><p class="pen" style="margin-top:20px">${nice(P.d,{day:'numeric',month:'long'})}</p>`:'<p style="margin-top:16px">Your goals live in your notebook. Take a photo of the page and it stays here, so you see it every time you open this.</p>'}
  ${G.length?`<ul class="rules">${G.map(g=>`<li><span class="main"><b>${esc(g)}</b></span></li>`).join('')}</ul>`:''}
  <div class="row"><button class="pill" data-a="photo">${P?'Add a new page':'Add the page'}</button>${navigator.clipboard?.read?'<button class="pill alt" data-a="clip">Paste a photo</button>':''}</div>
  ${pages.length>1?`<div class="thumbs">${pages.slice(1).map(p=>`<button data-a="view" data-id="${p.id}"><img src="${p.url}" alt="Page from ${nice(p.d)}"></button>`).join('')}</div>`:''}
  <section><div class="top"><h2>the pile.</h2><button class="txt" data-a="book" style="margin-top:-10px">Add a book</button></div><div class="pile">${S.books.map((b,i)=>`<button data-a="book" data-i="${i}" style="background:${SPINE[i%5]};--w:${Math.min(100,80+b.p/24)}%;--m:${[0,3,1,2,0][i%5]}%;--p:${b.at/b.p*100}%"><span><b>${esc(b.t)}</b><small>${esc(b.a)}</small></span><i>${b.at>=b.p?'Read':i===S.cur?`p. ${b.at} of ${b.p}`:b.at?`p. ${b.at}`:`${b.p} p.`}</i></button>`).join('')}</div>
  ${book()&&book().at<book().p?`<p class="mute small" style="margin-top:12px">Reading ${esc(book().t)}. ${Math.ceil((book().p-book().at)/20)} days left at 20 pages.</p>`:''}</section>
  <section><h2>this week.</h2>${!begun()?`<p class="mute">The first check opens on ${nice(S.start)}.</p>`:`
  <p>${days} full ${days===1?'day':'days'}, ${dur(H.hustle)} on your own thing, ${H.read} pages. ${B}${fail[0][1]?` Slipped most: ${fail[0][0].short.toLowerCase()}.`:''}</p>
  <label>Look at the page. Did your goals move?</label><div class="seg">${['Slipped','Stood still','Moved'].map((x,j)=>`<button data-a="rate" data-w="${wk}" data-v="${j}" aria-pressed="${W.m===j}">${x}</button>`).join('')}</div>
  <label for="chg">One thing to change next week</label><textarea id="chg" data-week="${wk}" placeholder="Smaller is better">${esc(W.c)}</textarea>
  <div class="row"><button class="pill alt" data-a="copy">Copy my week for Claude</button></div>`}</section>
  ${Object.keys(S.weeks).filter(k=>k!==wk&&S.weeks[k].c).sort().reverse().map((k,i)=>`${i?'':'<section><h2>before.</h2>'}<p style="margin-top:12px"><span class="mute small">${nice(k,{day:'numeric',month:'long'})}</span><br>${esc(S.weeks[k].c)}</p>`).join('')}`},

days(){const c=count(),t=today(),end=add(t<S.start?S.start:t,DAYS-1-c.n+(begun()&&full(t)?1:0));
  const first=add(S.start,-wday(S.start));let cells='';const last=[add(first,DAYS+6),add(t,6)].sort()[1];
  for(let d=first;d<=last;d=add(d,1)){const l=+d.slice(8);cells+=d<S.start?'<i></i>':d>t?`<i>${l}</i>`:`<button data-a="edit" data-d="${d}" class="${full(d)?'hit':d===t?'now':'miss'}" aria-label="${nice(d)}">${l}</button>`}
  return`<div class="top"><h1>${c.end?'done.':c.n?`${DAYS-c.n} to go.`:'start small.'}</h1></div><p style="margin-top:14px">${c.end?'75 full days.':`With no more misses you finish on ${nice(end,{day:'numeric',month:'long'})}.`} ${c.n&&!c.end?`One miss costs ${Math.min(BACK,c.n)}.`:''}</p>
  <div class="stats"><div><b>${c.hits}</b><span>full days</span></div><div><b>${c.misses}</b><span>missed</span></div><div><b>${c.best}</b><span>highest</span></div></div>
  ${stake(c)}<section><div class="cal">${WD.map(x=>`<small>${x[0]}</small>`).join('')}${cells}</div><p class="mute small" style="margin-top:14px">Tap a past day to correct it or read its log.</p></section>${grid()}${stronger()}`}};

// workouts and sleep of a week in one line
function body(a,b){let w=0,m=0,n=0,sl=0,up=0;for(let d=a;d<=b;d=add(d,1)){const q=day(d);if(q.work>=1){w++;m+=q.work}if(q.up){n++;sl+=q.sl||0;if(q.wake===true)up++}}
  return(w?`${w} ${w===1?'workout':'workouts'}, ${dur(m)}. `:'')+(n?`${dur(sl/n)} of sleep a night, up on time ${up} of ${n}.`:'')}
// ---------- lifting ----------
const EX={};for(const k in TRAIN)for(const x of TRAIN[k].gym||[])EX[x[0]]={n:x[1],lo:x[2],hi:x[3]};
const gym=k=>S.gym?.[k]||TRAIN[k].gym,ex=id=>{for(const k in S.gym||{})for(const x of S.gym[k])if(x[0]===id)return{n:x[1],lo:x[2],hi:x[3]};return EX[id]};
const kg=n=>String(Math.round(n*100)/100);
const before=(id,d)=>Object.keys(S.days).filter(x=>x<d&&S.days[x].l?.[id]?.r.some(Boolean)).sort().pop();
function lifts(id,d){const b=before(id,d);if(!b)return{t:S.sets<3?'Pick a light weight. Stop with 4 reps left.':'Pick a weight that leaves 2 reps in you.'};
  const l=S.days[b].l[id],r=l.r.filter(Boolean),up=S.sets>2&&r.length>=S.sets&&r.every(n=>n>=ex(id).hi);
  return{w:l.w,r:l.r,t:`Last time ${l.w?kg(l.w)+' kg, ':''}${r.join(', ')} reps. ${S.sets<3?'Keep it light.':up?'All full: take the next weight up.':'Same weight, try one more rep.'}`}}
function trainSheet(i){const k=S.train[i],T=TRAIN[k],now=i===wday(today())&&begun(),t=today(),L=day(t).l||{},n=S.sets,live=S.timer?.r==='work'&&S.timer.d===t;
  sheet(head(T.n.toLowerCase()+'.')+(S.tnote?.[i]?`<p class="pen" style="margin-top:12px">${esc(S.tnote[i])}</p>`:'')+`${T.gym?`<p style="margin-top:12px">${n<3?'Easy start: 2 sets of everything, light, and stop with 4 reps left. Learn the movement first.':'3 sets of everything. Stop with 1 or 2 reps left.'} Rest 2 minutes between sets and breathe out as you push. Start with 5 minutes on the bike and one light set of each move.</p>
  ${gym(k).map(([id,name,lo,hi])=>{const p=lifts(id,t),v=L[id]||{r:[]};return`<div class="lift"><b>${esc(name)}</b><span class="mute small">${n} x ${lo} to ${hi}</span>${now?`<p class="pen">${p.t}</p><div class="sets" style="--n:${n}"><input id="w-${id}" data-lift="${id}" inputmode="decimal" aria-label="${esc(name)}, kg" placeholder="${p.w?kg(p.w)+' kg':'kg'}" value="${v.w||''}">${Array.from({length:n},(_,j)=>`<input id="r-${id}-${j}" data-lift="${id}" data-j="${j}" inputmode="numeric" aria-label="${esc(name)}, reps in set ${j+1}" placeholder="${p.r?.[j]||'reps'}" value="${v.r[j]||''}">`).join('')}</div>`:''}</div>`}).join('')}
  <button class="pill alt" style="margin-top:24px" data-a="sets" data-i="${i}">${n<3?'Go to 3 full sets':'Back to the easy start'}</button>`:`<p style="margin-top:12px;font-size:18px">${T.t}</p>`}
  ${now&&k!=='rest'?`<div class="row"><button class="pill" data-a="timer" data-r="work" data-i="${i}">${live?'Stop the timer':'Start the timer'}</button></div>`:''}
  <label for="tk">${WD[i]} is</label><select id="tk" data-i="${i}">${Object.keys(TRAIN).map(x=>`<option value="${x}" ${x===k?'selected':''}>${TRAIN[x].n}</option>`).join('')}</select>`)}
function stronger(){const o={};for(const d of Object.keys(S.days).sort())for(const id in S.days[d].l||{}){const w=S.days[d].l[id].w;if(w&&ex(id))(o[id]=o[id]||[]).push(w)}
  const l=Object.keys(o).filter(id=>o[id].length>1);return l.length?`<section><h2>getting stronger.</h2><ul class="fit">${l.map(id=>`<li><span>${ex(id).n.split(',')[0]}</span><b>${kg(o[id][0])} to ${kg(Math.max(...o[id]))} kg</b></li>`).join('')}</ul></section>`:''}
function hours(a,b){const o={hustle:0,read:0,work:0};for(let d=a;d<=b;d=add(d,1))for(const k in o)o[k]+=val(d,RULES.find(r=>r.id===k));o.read=Math.round(o.read);return o}

let last='';
function picture(){const el=$('#pic');if(!el)return;const W=el.clientWidth,H=el.clientHeight,k=Math.min(2,devicePixelRatio||1),name=Scene.at(new Date().getHours()),r=W*.23,c=count(),t=today();
  Scene.paint($('#sky'),name,W*k|0,H*k|0);Scene.paint($('#hill'),name,W*k|0,H*k|0,'hill');Scene.ball($('#sun'),name,r*2*k|0);
  const s=$('#sun');s.style.width=s.style.height=r*2+'px';const L=Scene.LOOK[name];$('#num').style.color=$('#pic .bar').style.color=L.num;
  if(name==='day')$('#pic .bar').style.color='#17161a';
  const p=begun()?Math.min(1,(c.n+(full(t)?0:(RULES.length-left(t).length)/RULES.length))/DAYS):0,go=q=>{const[x,y]=Scene.spot(q,W,H,r);s.style.transform=`translate(${x-r}px,${y-r}px)`};
  s.style.transition='none';go(shown??p);s.offsetWidth;s.style.transition='';go(p);shown=p;last=name}

function draw(){mark();$('#view').innerHTML=V[tab]();
  $('#nav').innerHTML='<div>'+[['today','Today'],['plan','Plan'],['goals','Goals'],['days','75']].map(([k,n])=>`<button data-a="tab" data-t="${k}" ${k===tab?'aria-current="page"':''}>${n}</button>`).join('')+'</div>';
  $('#view').className=tab==='today'?'hero':'';picture();lock()}
addEventListener('resize',()=>picture());

// ---------- first hour ----------
let peek=false;
function lock(){const on=peek||lockOn(),L=$('#lock');if(!on){if(!L.hidden){L.hidden=true;L.innerHTML='';document.body.style.overflow=''}return}
  const end=mins(S.wake)+60,m=peek?47:Math.ceil(end-nowM());
  if(L.hidden){L.hidden=false;document.body.style.overflow='hidden';const d=$('#sheet');if(d.open)d.close();
    L.innerHTML=`<h1>put<br>it<br>down.</h1><div><div class="m" id="lm"></div><p>minutes until ${hm(end)}. Go outside, take the notebook.</p></div>${peek?'<button class="hold" data-a="unpeek">Close the preview</button>':'<button class="hold" id="hold">Hold to open and break the rule</button>'}`;
    const h=$('#hold');if(h){let t;const off=()=>{clearTimeout(t);h.classList.remove('go')};
      h.onpointerdown=()=>{h.classList.add('go');t=setTimeout(()=>{patch(today(),{opened:true,phone:'x'});draw()},3000)};h.onpointerup=h.onpointerleave=h.onpointercancel=off;h.oncontextmenu=e=>e.preventDefault()}}
  $('#lm').textContent=m}

// ---------- sheets ----------
let formDays=[],editing=null;
const sheet=h=>{const d=$('#sheet');d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0};
const shut=()=>{const d=$('#sheet');if(d.open)d.close()};
const head=(t,b='Done',a='close')=>`<div class="top"><h2>${t}</h2><button class="txt" data-a="${a}">${b}</button></div>`;
function daySheet(d){editing=d;sheet(head(nice(d,{weekday:'long',day:'numeric',month:'short'}))+rows(d)+habits(d)+log(d))}
function bookSheet(i){const b=S.books[i]||{t:'',a:'',p:'',at:0};sheet(head(S.books[i]?'the book.':'add a book.','Cancel')+`<form data-f="book" data-i="${S.books[i]?i:''}"><label>Title<input name="t" value="${esc(b.t)}" maxlength="80" required autocomplete="off"></label><label>Author<input name="a" value="${esc(b.a)}" maxlength="60" autocomplete="off"></label>
  <div class="row" style="margin-top:0"><label>I am on page<input name="at" inputmode="numeric" pattern="[0-9]*" value="${b.at}"></label><label>Pages in total<input name="p" inputmode="numeric" pattern="[0-9]*" value="${b.p}" required></label></div>
  <div class="row"><button class="pill">${S.books[i]&&i!==S.cur?'Save and read this now':'Save'}</button></div>${S.books[i]?`<button type="button" class="pill warn" data-a="delbook" data-i="${i}">Take it off the pile</button>`:''}</form>`)}
function viewSheet(id){const p=pages.find(x=>x.id==id);if(p)sheet(head(nice(p.d,{day:'numeric',month:'long'}))+`<img src="${p.url}" alt="Notebook page" style="width:100%;display:block;margin-top:14px"><button class="pill warn" data-a="delpage" data-id="${p.id}">Delete this page</button>`)}
function habitSheet(id){const h=S.habits.find(x=>x.id===id);if(!h&&S.habits.length>=12)return toast('Twelve is plenty.');
  sheet(head(h?'the habit.':'a new habit.','Cancel')+`<form data-f="habit" data-id="${h?h.id:''}"><label>What do you want to do every day?<input name="n" value="${h?esc(h.n):''}" maxlength="60" required placeholder="Stretch for 10 minutes" autocomplete="off"></label><div class="row"><button class="pill">Save</button></div>${h?`<button type="button" class="pill warn" data-a="delhab" data-id="${h.id}">Delete</button>`:''}</form>`)}
function blockSheet(id){const b=S.blocks.find(x=>x.id==id)||{n:'',k:'class',d:[planDay],s:'16:00',e:'17:00'};formDays=[...b.d];
  sheet(head(id?'edit.':'add to the plan.','Cancel')+`<form data-id="${id||''}"><label>What<input name="n" value="${esc(b.n)}" maxlength="60" placeholder="German class" autocomplete="off"></label>
  <label>Kind<select name="k">${Object.entries(KINDS).map(([k,n])=>`<option value="${k}" ${k===b.k?'selected':''}>${n}</option>`).join('')}</select></label>
  <div class="row" style="margin-top:0"><label>From<input type="time" name="s" value="${b.s}" required></label><label>To<input type="time" name="e" value="${b.e}" required></label></div>
  <label>Days</label><div class="seg">${WD.map((n,i)=>`<button type="button" data-a="fday" data-i="${i}" aria-pressed="${formDays.includes(i)}" aria-label="${n}">${n[0]}</button>`).join('')}</div>
  <div class="row"><button class="pill">Save</button></div>${id?`<button type="button" class="pill warn" data-a="del" data-id="${id}">Delete</button>`:''}</form>`)}
function setup(){const w=mins(S.wake),a=S.wake,b=hm(w+60);sheet(head('setup.')+`
  <div class="row" style="margin-top:0"><label>Wake-up time<input type="time" id="wk" value="${S.wake}"></label><label>Day one<input type="date" id="st" value="${S.start}"></label></div>
  <p class="mute small" style="margin-top:8px">For 8 hours of sleep, lights out at ${hm(w-480)}.</p>
  <section><h2>lock the first hour.</h2><p class="mute">A web app is not allowed to lock an iPhone, but the iPhone can do it. Set this once and your apps are blocked from ${a} to ${b}.</p>
  <ol class="steps"><li><span>Settings, Screen Time, Screen Time Schedule. Turn on Schedule and add one for every day. On iOS 26 or older this is called Downtime.</span></li>
  <li><span>Set the window to ${a} to ${b} and allow nothing in it.</span></li>
  <li><span>In Always Allowed keep only Phone, Clock and Maps.</span></li>
  <li><span>In Manage Screen Time tap Lock Screen Time Settings. Let someone else type the code, or you will talk yourself out of it.</span></li></ol>
  <h2 style="margin-top:28px;font-size:22px">harder: it shuts in your face.</h2><p class="mute" style="margin-top:6px">In Shortcuts, Automation, new, App. Pick the apps that pull you in, Is Opened, Run Immediately. Add these actions:</p>
  <ol class="steps"><li><span>Format Date: Current Date, custom format HHmm.</span></li><li><span>Get Numbers from Input.</span></li><li><span>If the number is between ${+a.replace(':','')} and ${+b.replace(':','')}.</span></li><li><span>Lock Screen, then End If.</span></li></ol>
  <p class="mute" style="margin-top:14px">Best of all: charge the phone in another room and wake up to a real alarm clock.</p>
  <div class="row"><button class="pill alt" data-a="peek">See the first-hour screen</button></div></section>
  <section><h2>claude reads along.</h2>${Sync.on?`<p class="mute">Your log goes to your private GitHub repo and plan changes come back from it. ${Sync.err?esc(Sync.err):Sync.at?`Last saved ${nice(iso(new Date(Sync.at)),{day:'numeric',month:'short'})} ${pad(new Date(Sync.at).getHours())}:${pad(new Date(Sync.at).getMinutes())}.`:''}</p><div class="row"><button class="pill alt" data-a="sendnow">Save now</button></div><button class="pill warn" data-a="unsync">Disconnect</button>`:`<p class="mute">Paste the GitHub key for your private diary repo. It stays on this phone.</p><input id="gk" type="password" aria-label="GitHub key" placeholder="github_pat_" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="pen" id="kerr" style="margin-top:8px" aria-live="polite"></p><div class="row"><button class="pill alt" data-a="key">Connect</button></div>`}</section>
  <section><h2>your data.</h2><p class="mute">Everything stays on this phone${Sync.on?' and in your private repo':''}. Watch data comes straight from COROS to this app, and nothing else is sent anywhere. Deleting the app deletes it all, so keep a backup now and then. Photos are not in the backup.</p>
  <div class="row"><button class="pill alt" data-a="backup">Copy a backup</button><button class="pill alt" data-a="paste">Paste plan or backup</button></div>${C.on?'<button class="pill warn" data-a="unwatch">Disconnect COROS</button>':''}</section>`)}
const pasteSheet=()=>sheet(head('paste it here.','Cancel')+`<textarea id="pt" style="min-height:200px" placeholder="A plan from Claude, or a backup" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><div class="row"><button class="pill" data-a="load">Load it</button></div>`);

// ---------- in and out ----------
const isT=x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x),isD=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&iso(D(x))===x;
function clean(o){const n={};
  if(isT(o.wake))n.wake=o.wake;if(isD(o.start))n.start=o.start;
  if(Array.isArray(o.goals))n.goals=o.goals.slice(0,8).map(g=>String(g??'').slice(0,200));
  if(Array.isArray(o.habits))n.habits=o.habits.slice(0,12).map((h,i)=>({id:/^[a-z0-9]{1,12}$/.test(h?.id)?h.id:'h'+i,n:String(h?.n||'').slice(0,60)})).filter(h=>h.n);
  if(o.stake&&isD(o.stake.by))n.stake={a:String(o.stake.a||'').slice(0,40),to:String(o.stake.to||'').slice(0,60),by:o.stake.by};
  if(Array.isArray(o.tnote))n.tnote=WD.map((_,i)=>String(o.tnote[i]??'').slice(0,300));
  if(o.gym&&typeof o.gym==='object'){n.gym={};for(const k of['gymA','gymB'])if(Array.isArray(o.gym[k])){const l=o.gym[k].filter(x=>Array.isArray(x)&&/^[a-z]{2,20}$/.test(x[0])&&x[1]&&x[2]>0&&x[3]>=x[2]).map(x=>[x[0],String(x[1]).slice(0,60),Math.round(x[2]),Math.round(x[3])]);if(l.length)n.gym[k]=l}}
  if(typeof o.note==='string')n.note=o.note.slice(0,1500);if(typeof o.pid==='string')n.pid=o.pid.slice(0,40);
  if(Array.isArray(o.blocks))n.blocks=o.blocks.map((b,i)=>({id:i+1,n:String(b.n||KINDS[b.k]||'Block').slice(0,60),k:KINDS[b.k]?b.k:'other',d:(Array.isArray(b.d)?b.d:[]).filter(x=>x>=0&&x<7),s:b.s,e:b.e})).filter(b=>isT(b.s)&&isT(b.e)&&mins(b.e)>mins(b.s)&&b.d.length);
  if(Array.isArray(o.books)){n.books=o.books.map(b=>({t:String(b?.t||'').slice(0,80),a:String(b?.a||'').slice(0,60),p:Math.max(1,Math.round(+b?.p)||200),at:Math.max(0,Math.round(+b?.at)||0)})).filter(b=>b.t);n.cur=Math.min(Math.max(0,Math.round(+o.cur)||0),Math.max(0,n.books.length-1))}
  if(Array.isArray(o.train)&&o.train.length===7&&o.train.every(k=>Object.hasOwn(TRAIN,k)))n.train=[...o.train];if(o.sets===2||o.sets===3)n.sets=o.sets;
  if(o.days&&typeof o.days==='object'){n.days={};for(const k in o.days)if(isD(k)){const q=o.days[k],r={};for(const u of RULES){const v=q?.[u.id];if(u.need?Number.isFinite(v)&&v>=0:v===true||v==='x')r[u.id]=v}if(q?.text)r.text=String(q.text);if(Object.hasOwn(TRAIN,q?.k||''))r.k=q.k;
    if(q?.l&&typeof q.l==='object')for(const x in q.l)if(/^[a-z]{2,20}$/.test(x)&&Array.isArray(q.l[x]?.r))(r.l=r.l||{})[x]={w:+q.l[x].w||0,r:q.l[x].r.slice(0,3).map(z=>Math.round(+z)||0)};if(q?.opened)r.opened=true;if(q?.seen)r.seen=true;if(q?.h&&typeof q.h==='object')for(const x in q.h)if(/^[a-z0-9]{1,12}$/.test(x)&&q.h[x]===true)(r.h=r.h||{})[x]=true;
    if(q?.log&&typeof q.log==='object'){const g=q.log,z={};for(const x of['m','e'])if(g[x]>=1&&g[x]<=5)z[x]=Math.round(g[x]);for(const x of['t','f'])if(g[x])z[x]=String(g[x]).slice(0,4000);r.log=z}
    if(isT(q?.up)){r.up=q.up;r.sl=Math.max(0,Math.min(1440,Math.round(+q.sl)||0))}if(q?.wm>0){r.wm=Math.min(600,Math.round(+q.wm));r.wn=String(q.wn||'Workout').slice(0,60)}n.days[k]=r}}
  if(o.weeks&&typeof o.weeks==='object'){n.weeks={};for(const k in o.weeks)if(isD(k))n.weeks[k]={c:String(o.weeks[k]?.c||''),m:[0,1,2].includes(o.weeks[k]?.m)?o.weeks[k].m:null,...(o.weeks[k]?.r?{r:String(o.weeks[k].r).slice(0,2000)}:{})}}
  return n}
function load(txt){const raw=txt.replace(/[\u201c\u201d\u201e]/g,'"'),n=clean(fix(JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))));
  if(!Object.keys(n).length)throw 0;if(n.days)S.timer=null;Object.assign(S,n);save()}
function week(){const t=today(),wk=add(t,6-wday(t)),W=S.weeks[wk]||{},from=[add(t,-6),S.start].sort()[1],c=count(),H=hours(from,t);let o=`My 75 day challenge, week to ${nice(t)}\nCount: ${c.n} of 75 (${c.hits} full days, ${c.misses} missed). Wake-up ${S.wake}.\n\n`;
  for(let d=from;d<=t;d=add(d,1))o+=`${nice(d,{weekday:'short',day:'numeric',month:'short'})}: ${full(d)?'full':(d===t?'so far missing ':'missed ')+left(d).map(r=>r.short||r.name).join(', ')}\n`;
  o+=`\nSide hustle ${dur(H.hustle)}, reading ${H.read} pages, workouts ${dur(H.work)}. ${body(from,t)}\n`;for(let d=from;d<=t;d=add(d,1)){const q=day(d);if(q.up||q.wm)o+=`Watch, ${nice(d,{weekday:'short'})}: ${[q.up&&`up ${q.up}, slept ${dur(q.sl||0)}`,q.wm&&`${q.wn} ${dur(q.wm)}`].filter(Boolean).join('; ')}\n`}
  for(let d=from;d<=t;d=add(d,1)){const x=logText(d);if(day(d).log||day(d).h)o+=`\n${nice(d)}\n${x}\n`}
  const lf=[];for(let d=from;d<=t;d=add(d,1))for(const x in day(d).l||{})if(ex(x)&&day(d).l[x].r.some(Boolean))lf.push(`${nice(d,{weekday:'short'})} ${ex(x).n} ${kg(day(d).l[x].w)} kg x ${day(d).l[x].r.filter(Boolean).join(', ')}`);if(lf.length)o+=`Lifts: ${lf.join('; ')}\n`;
  o+=`Training week: ${S.train.map((k,i)=>`${WD[i]} ${TRAIN[k].n}`).join(', ')}\n`;S.goals.forEach(g=>{if(g.trim())o+=`Goal: ${g}\n`});if(W.m!=null)o+=`My goals this week: ${['slipped','stood still','moved'][W.m]}\n`;if(book())o+=`Reading: ${book().t}, page ${book().at} of ${book().p}\n`;if(W.c)o+=`Change next week: ${W.c}\n`;
  return o+`\nHelp me adjust my plan. Current plan:\n${JSON.stringify({wake:S.wake,blocks:S.blocks.map(({id,...b})=>b)})}`}
const logText=d=>{const q=day(d),l=q.log||{},H=S.habits.map(h=>`${h.n} ${q.h?.[h.id]?'yes':'no'}`);return[l.m&&`mood ${MOOD[l.m-1].toLowerCase()} (${l.m}/5)`,l.e&&`energy ${FUEL[l.e-1].toLowerCase()} (${l.e}/5)`,H.length&&`habits: ${H.join(', ')}`,l.t&&`did: ${l.t}`,l.f&&`felt: ${l.f}`].filter(Boolean).join('\n')};
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch{sheet(head('Copy this')+`<textarea readonly style="min-height:300px">${esc(t)}</textarea>`)}}
let tt;function toast(m){const e=$('#toast');($('#sheet').open?$('#sheet'):document.body).append(e);e.textContent=m;e.offsetWidth;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2400)}

// ---------- taps ----------
const again=()=>{const o=$('#sheet').open&&editing,y=scrollY,z=$('#sheet').scrollTop;draw();scrollTo(0,y);if(o){daySheet(o);$('#sheet').scrollTop=z}};
const A={
  hab(b){const{id,d}=b.dataset,h={...day(d).h};if(h[id])delete h[id];else h[id]=true;patch(d,{h});again()},habit:b=>habitSheet(b.dataset.id),
  delhab(b){S.habits=S.habits.filter(h=>h.id!==b.dataset.id);save();shut();draw()},
  feel(b){const{d,k,v}=b.dataset,l={...day(d).log};if(l[k]===+v)delete l[k];else l[k]=+v;patch(d,{log:l});again()},
  gotit(){S.note='';save();draw()},copyday(){const t=today();copy(`My day, ${nice(t)}\n${begun()?(full(t)?'Full day':'Still missing: '+left(t).map(r=>r.short).join(', '))+'\n':''}${logText(t)||'Nothing logged yet.'}`,'Copied. Paste it to Claude.')},
  async key(){const v=$('#gk').value;if(!v.trim())return toast('Paste the key first.');$('#kerr').textContent='Checking';try{await Sync.connect(v);draw();setup();toast('Connected.')}catch(e){const p=$('#kerr');if(p)p.textContent=Sync.why(e)}},
  unsync(){Sync.off();shut();draw();toast('Claude can no longer read along.')},sendnow(){Sync.push().then(()=>{if($('#sheet').open)setup()})},
  train:b=>trainSheet(+b.dataset.i),sets(b){S.sets=S.sets<3?3:2;save();trainSheet(+b.dataset.i)},
  tab:b=>{tab=b.dataset.t;draw();scrollTo(0,0)},setup,close:shut,peek(){shut();peek=true;lock()},unpeek(){peek=false;lock()},
  rule(b){const r=RULES.find(x=>x.id===b.dataset.r),d=b.dataset.d,on=ok(d,r);if(r.id==='work'&&kind(d)==='rest')return toast('Break day. This one counts by itself.');
    if(S.timer&&S.timer.d===d&&S.timer.r===r.id)stop();
    const was=full(d);if(r.id==='read')read(d,on?-(day(d).read||0):20-(day(d).read||0));else patch(d,{[r.id]:on?(r.need?0:null):r.need||true});again();if(!was&&full(d)&&d===today())toast('Full day. One step up.')},
  timer(b){const r=b.dataset.r,live=S.timer?.r===r&&S.timer.d===today();stop();if(!live)S.timer={r,d:today(),t:Date.now()};save();b.dataset.i?(shut(),draw()):again()},
  pages(b){const d=b.dataset.d;const w=full(d);read(d,5);again();if(!w&&full(d)&&d===today())toast('Full day. One step up.')},
  edit:b=>daySheet(b.dataset.d),seen(b){patch(b.dataset.d,{seen:true});draw()},
  photo(){$('#file').click()},async clip(){try{for(const i of await navigator.clipboard.read()){const t=i.types.find(x=>x.startsWith('image/'));if(t)return addPage(await i.getType(t))}toast('There is no photo to paste. Copy one first.')}catch{toast('Could not paste. Use Add the page.')}},
  view:b=>viewSheet(b.dataset.id),async delpage(b){const id=+b.dataset.id;try{await store('delete',id)}catch{return toast('Could not delete it. Try again.')}shut();await loadPages();draw()},
  book:b=>bookSheet(b.dataset.i===undefined?-1:+b.dataset.i),delbook(b){const i=+b.dataset.i;S.books.splice(i,1);if(S.cur>i||S.cur>=S.books.length)S.cur=Math.max(0,S.cur-1);save();shut();draw()},
  rate(b){const{w,v}=b.dataset,W=S.weeks[w]=S.weeks[w]||{c:''};W.m=+v;save();const y=scrollY;draw();scrollTo(0,y)},
  pday(b){planDay=+b.dataset.i;draw()},block:b=>blockSheet(b.dataset.id),
  fday(b){const i=+b.dataset.i;formDays=formDays.includes(i)?formDays.filter(x=>x!==i):[...formDays,i];b.setAttribute('aria-pressed',formDays.includes(i))},
  del(b){S.blocks=S.blocks.filter(x=>x.id!=b.dataset.id);save();shut();draw()},
  watch(){if(!C.watch.busy)C.pull()},connect(){if(!C.watch.busy)C.connect()},unwatch(){C.off();shut();draw();toast('COROS is disconnected.')},
  copy:()=>copy(week(),'Copied. Paste it to Claude.'),backup:()=>copy(JSON.stringify({...S,timer:null}),'Copied. Paste it in Notes.'),
  carry(){copy($('#sheet textarea').value,'Copied. Now open the app.')},
  paste:pasteSheet,async load(){if(/^\s*coros:/.test($('#pt').value)){const t=$('#pt').value;shut();return void C.paste(t)}try{load($('#pt').value);shut();draw();toast('Loaded.')}catch{toast('That does not look like a plan.')}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b);else if(e.target===$('#sheet'))shut()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
  if(f.dataset.f==='book'){const p=Math.round(+v.p),at=Math.round(+v.at)||0;if(!v.t.trim()||!(p>0))return toast('Title and number of pages, please.');const b={t:v.t.trim(),a:v.a.trim(),p,at:Math.max(0,Math.min(p,at))},i=f.dataset.i;if(i==='')S.books.push(b);else{S.books[+i]=b;S.cur=+i}if(S.books.length===1)S.cur=0;save();shut();draw();return}
  if(f.dataset.f==='habit'){const n=v.n.trim();if(!n)return;const h=S.habits.find(x=>x.id===f.dataset.id);if(h)h.n=n;else S.habits.push({id:'h'+Date.now().toString(36),n});save();shut();draw();return}
  if(!formDays.length)return toast('Pick at least one day.');if(!isT(v.s)||!isT(v.e)||mins(v.e)<=mins(v.s))return toast('The end has to be after the start.');
  const id=+f.dataset.id,b={id:id||Math.max(0,...S.blocks.map(x=>x.id))+1,n:v.n.trim()||KINDS[v.k],k:v.k,s:v.s,e:v.e,d:formDays.sort()};S.blocks=id?S.blocks.map(x=>x.id===id?b:x):[...S.blocks,b];save();shut();draw()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='tk'){S.train[+t.dataset.i]=t.value;save();draw();trainSheet(+t.dataset.i)}if(t.id==='wk'&&isT(t.value)){S.wake=t.value;save();setup();draw()}if(t.id==='st'&&isD(t.value)){S.start=t.value;save();draw()}});
document.addEventListener('input',e=>{const g=e.target.dataset.log;if(g){const d=e.target.dataset.d;patch(d,{log:{...day(d).log,[g]:e.target.value.slice(0,4000)}});return}
  const x=e.target.dataset.lift;if(x){const d=today(),l={...day(d).l},v=l[x]?{w:l[x].w,r:[...l[x].r]}:{w:0,r:[]},n=Math.max(0,parseFloat(e.target.value.replace(',','.'))||0);
    if(e.target.dataset.j===undefined)v.w=Math.min(500,n);else{for(let i=0;i<3;i++)v.r[i]=v.r[i]||0;v.r[+e.target.dataset.j]=Math.min(100,Math.round(n));if(!v.w)v.w=lifts(x,d).w||0}
    l[x]=v;patch(d,{l});return}
  const w=e.target.dataset.week;if(w){S.weeks[w]=S.weeks[w]||{};S.weeks[w].c=e.target.value;save()}});
$('#sheet').addEventListener('close',()=>{editing=null;document.body.append($('#toast'))});

// ---------- notebook photos (kept in the phone's own database) ----------
const db=()=>new Promise((y,n)=>{const q=indexedDB.open('seventyfive',1);q.onupgradeneeded=()=>q.result.createObjectStore('pages',{keyPath:'id'});q.onsuccess=()=>y(q.result);q.onerror=()=>n(q.error)});
const store=async(m,a)=>{const d=await db();try{return await new Promise((y,n)=>{const t=d.transaction('pages',m==='getAll'?'readonly':'readwrite'),q=t.objectStore('pages')[m](...(a===undefined?[]:[a]));t.oncomplete=()=>y(q.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
async function loadPages(){try{const l=await store('getAll');pages.forEach(p=>URL.revokeObjectURL(p.url));pages=l.sort((a,b)=>b.id-a.id).map(p=>({id:p.id,d:p.d,url:URL.createObjectURL(new Blob([p.buf],{type:'image/jpeg'}))}))}catch{}}
async function addPage(f){try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*k;c.height=im.naturalHeight*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));await store('put',{id:Date.now(),d:today(),buf:await b.arrayBuffer()});if(begun())patch(today(),{goals:true});await loadPages();draw();toast('Page saved.')}catch{toast('That photo did not work. Try another one.')}}
$('#file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addPage(f)};
addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();addPage(f)}});

// ---------- the watch ----------
function refresh(){if(document.activeElement?.tagName==='TEXTAREA')return;again()}
const carry=t=>{sheet(head('one more step.')+`<p style="margin-top:12px">COROS sent you back to the browser instead of the app. Copy this, open 75 from your Home Screen, then Setup, Paste plan or backup.</p><textarea readonly aria-label="Sign-in code">${esc(t)}</textarea><div class="row"><button class="pill" data-a="carry">Copy</button></div>`)};

// ---------- clock ----------
let seen=today(),beat='';
function tick(){if(document.hidden)return;lock();const t=today();if(t!==seen){seen=t;planDay=wday(t)}
  const k=t+Math.floor(nowM())+(S.timer?Math.floor((Date.now()-S.timer.t)/6e4):'');if(k!==beat){beat=k;if(tab==='today'&&!$('#sheet').open)light()}}
// each minute only the words change, the picture stays unless the light does
function light(){if(Scene.at(new Date().getHours())!==last||!$('#pic')||t0!==today()){t0=today();return draw()}const h=document.createElement('div');h.innerHTML=V.today();$('#pic .cap').innerHTML=h.querySelector('.cap').innerHTML;const a=$('#view .rules'),b=h.querySelector('.rules');if(a&&b)a.innerHTML=b.innerHTML}
let t0=today();
draw();Sync.start({state:()=>({state:{...S,timer:null},watch:{list:C.watch.list,sleep:C.watch.sleep,rec:C.watch.rec,at:C.watch.at},summary:week()}),plan:()=>S.pid,
  apply(p){const n=clean(p);for(const k of['days','weeks','start'])if(k!=='start'||begun())delete n[k];Object.assign(S,n,{pid:p.id});save();refresh()}});
C.start({redraw:refresh,watched,carry});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C.on&&Date.now()-C.watch.at>6e5)C.pull()});
loadPages().then(()=>{if(pages.length)draw()});setInterval(tick,1000);document.addEventListener('visibilitychange',tick);
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(g=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)g.update().catch(()=>{})})).catch(()=>{});
}
