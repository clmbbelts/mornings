// Optional: keeps a copy of the log in a private GitHub repo and picks up plan changes from it.
// The phone only writes state.json, Claude only writes plan.json. The access key is typed in by the owner and stays on this phone.
const Sync=(()=>{
const KEY='seventyfive.sync',REPO='clmbbelts/seventyfive-diary',API='https://api.github.com/repos/'+REPO;
let K;try{K=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{K={}}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch{}};
const fail=c=>Object.assign(new Error(c),{code:c});
const req=async(path,o={},t=K.t)=>{let r;try{r=await fetch(API+path,{...o,cache:'no-store',signal:AbortSignal.timeout(20000),headers:{accept:'application/vnd.github+json',authorization:'Bearer '+t}})}catch{throw fail('offline')}
  if(r.status===401)throw fail('key');if(r.status===403||r.status===429)throw fail('refused');return r};
const enc=s=>{let b='';for(const c of new TextEncoder().encode(s))b+=String.fromCharCode(c);return btoa(b)},dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const WHY={offline:'No connection. It goes up next time.',key:'GitHub does not accept the key any more. Make a new one.',refused:'GitHub refused the key. It needs read and write access to Contents.',missing:'The key cannot see the diary repo. Pick that repo when you make the key.',public:'The diary repo is not private, so nothing was sent.'};
let app,timer,busy=false,again=false;
const tell=e=>{api.err=WHY[e?.code]||'GitHub gave an unexpected answer.'};
async function look(t){const r=await req('',{},t);if(r.status===404)throw fail('missing');if(!r.ok)throw fail('odd');if((await r.json()).private!==true)throw fail('public')}
async function push(){clearTimeout(timer);timer=null;if(!K.t)return;if(busy){again=true;return}busy=true;
  try{const body=app.state(),sig=JSON.stringify(body);if(sig!==K.sig){await look();
      for(let i=0;;i++){if(!K.sha||i){const g=await req('/contents/state.json');K.sha=g.ok?(await g.json()).sha:null}
        const r=await req('/contents/state.json',{method:'PUT',body:JSON.stringify({message:'log',content:enc(JSON.stringify({saved:new Date().toISOString(),...body})),...(K.sha?{sha:K.sha}:{})})});
        if(r.ok){K.sha=(await r.json()).content.sha;break}if((r.status!==409&&r.status!==422)||i>1)throw fail(r.status===404?'refused':'odd')}
      K.sig=sig}
    K.at=Date.now();api.err='';keep()}catch(e){tell(e)}
  busy=false;if(again){again=false;later()}}
const later=()=>{if(K.t&&!timer)timer=setTimeout(push,8000)};
async function pull(){if(!K.t)return;try{const r=await req('/contents/plan.json');if(r.status===404)return;if(!r.ok)throw fail('odd');const p=JSON.parse(dec((await r.json()).content));if(p.id&&p.id!==app.plan()){app.apply(p);later()}api.err=''}catch(e){tell(e)}}
const api={err:'',repo:REPO,get on(){return!!K.t},get at(){return K.at||0},later,push,pull,
  async connect(t){t=t.trim();await look(t);K={t};keep();await pull();await push()},
  why:e=>WHY[e?.code]||'GitHub gave an unexpected answer.',
  off(){clearTimeout(timer);timer=null;K={};try{localStorage.removeItem(KEY)}catch{}},
  start(a){app=a;pull().then(later);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(timer)push()}else pull().then(later)})}};
return api})();
