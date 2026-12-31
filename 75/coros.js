// Reads workouts, sleep and recovery straight from COROS (https://mcp.coros.com) on this phone. Nothing goes through another server.
// He signs in on the COROS page (OAuth with PKCE); the keys stay in this phone's local storage. Only the three read tools below are ever called.
const Coros=(()=>{
const KEY='seventyfive.coros',DATA='seventyfive.watch',HOME='https://mcp.coros.com';
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch{}return null};
let K=ls(KEY)||{},app;const keep=()=>ls(KEY,K);
const here=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const fail=(code,extra='')=>Object.assign(new Error(code),{code,extra});
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),rnd=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const get=async(u,o={})=>{let r;try{r=await fetch(u,{...o,cache:'no-store',signal:AbortSignal.timeout(30000)})}catch(e){throw fail('offline')}return r};
const mine=u=>{const x=new URL(u);if(x.protocol!=='https:'||!/(^|\.)coros\.com$/.test(x.hostname))throw fail('address');return u};

// ---------- signing in ----------
async function connect(){
  const r=await get(HOME+'/.well-known/oauth-authorization-server');if(!r.ok)throw fail('start',r.status);const m=await r.json();
  const ends={iss:mine(m.issuer),auth:mine(m.authorization_endpoint),token:mine(m.token_endpoint),revoke:m.revocation_endpoint?mine(m.revocation_endpoint):null},reg=mine(m.registration_endpoint);
  let c=K.client&&K.ends?.iss===ends.iss&&K.back===here()?K.client:null,why='';
  if(!c)for(const how of['client_secret_post','none']){ // with a secret COROS can also hand out a key that renews itself
    const q=await get(reg,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({client_name:'seventy five',redirect_uris:[here()],grant_types:['authorization_code','refresh_token'],response_types:['code'],token_endpoint_auth_method:how,scope:'openid mcp.tools offline_access'})});
    const j=await q.json().catch(()=>({}));if(q.ok&&j.client_id){c={id:j.client_id,secret:j.client_secret||null,how:j.token_endpoint_auth_method||how,scope:j.scope||''};break}why=j.error||q.status}
  if(!c)throw fail('register',why);
  const v=rnd(),state=rnd(),ch=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
  K={...K,ends,client:c,back:here(),wait:{v,state,t:Date.now()}};keep();
  const u=new URL(ends.auth);for(const[k,x]of Object.entries({response_type:'code',client_id:c.id,redirect_uri:here(),scope:c.scope||'openid mcp.tools offline_access',state,code_challenge:ch,code_challenge_method:'S256',resource:ends.iss}))u.searchParams.set(k,x);
  location.href=u.href}
async function token(p){const c=K.client,h={'content-type':'application/x-www-form-urlencoded'},b=new URLSearchParams({...p,client_id:c.id});
  if(c.secret){if(c.how==='client_secret_basic'){h.authorization='Basic '+btoa(c.id+':'+c.secret);b.delete('client_id')}else b.set('client_secret',c.secret)}
  const r=await get(K.ends.token,{method:'POST',headers:h,body:b}),j=await r.json().catch(()=>({}));
  if(!r.ok||!j.access_token)throw fail(r.status>=500?'busy':'signin',j.error||r.status);
  K.key={a:j.access_token,r:j.refresh_token||K.key?.r||null,x:Date.now()+(+j.expires_in||3600)*1000};delete K.wait;keep()}
const finish=(code,state)=>{if(!K.wait||K.wait.state!==state)throw fail('elsewhere');return token({grant_type:'authorization_code',code,redirect_uri:K.back,code_verifier:K.wait.v,resource:K.ends.iss})};
let renewing=null;
const renew=()=>renewing??=(async()=>{if(!K.key?.r)throw fail('signin','ended');await token({grant_type:'refresh_token',refresh_token:K.key.r,resource:K.ends.iss})})().finally(()=>renewing=null);
async function off(){const k=K.key,e=K.ends,c=K.client;K={};ls(KEY,null);ls(DATA,null);Object.assign(api.watch,{list:[],sleep:{},rec:null,at:0,err:''});
  if(k&&e?.revoke&&c)for(const t of[k.r,k.a])if(t)fetch(e.revoke,{method:'POST',body:new URLSearchParams({token:t,client_id:c.id,...(c.secret?{client_secret:c.secret}:{})})}).catch(()=>{})}

// ---------- asking COROS ----------
let sid=null,ready=false,n=0;
async function answer(r,id){ // plain JSON, or an event stream that may stay open after the answer
  if(!(r.headers.get('content-type')||'').includes('event-stream')){const t=await r.text();return t?JSON.parse(t):null}
  const rd=r.body.getReader(),de=new TextDecoder();let buf='';
  for(;;){const{done,value}=await rd.read();buf+=done?'\n\n':de.decode(value,{stream:true});const ev=buf.split(/\r?\n\r?\n/);buf=ev.pop();
    for(const e of ev){const d=e.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trimStart()).join('\n');if(!d)continue;let j;try{j=JSON.parse(d)}catch{continue}if(j.id===id){rd.cancel().catch(()=>{});return j}}
    if(done)return null}}
async function rpc(method,params,again=true){
  if(K.key.x-Date.now()<60000&&K.key.r)await renew();
  const note=method.startsWith('notifications/'),id=note?undefined:++n,h={'content-type':'application/json',accept:'application/json, text/event-stream',authorization:'Bearer '+K.key.a};
  if(ready)h['mcp-protocol-version']='2025-06-18';if(sid)h['mcp-session-id']=sid;
  const r=await get(K.ends.iss+'/mcp',{method:'POST',headers:h,body:JSON.stringify({jsonrpc:'2.0',id,method,params})});
  if(r.status===401){if(!again)throw fail('signin',401);await renew();return rpc(method,params,false)}
  if(r.status===404&&sid&&again&&method!=='initialize'){sid=null;ready=false;await hello();return rpc(method,params,false)}
  if(!r.ok)throw fail(r.status>=500||r.status===429?'busy':'answer',r.status);
  sid=r.headers.get('mcp-session-id')||sid;if(note)return;
  const j=await answer(r,id);if(!j)throw fail('answer','empty');if(j.error)throw fail('answer',j.error.code);return j.result}
async function hello(){if(ready)return;await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'seventy five',version:'1'}});ready=true;await rpc('notifications/initialized',{}).catch(()=>{})}
async function call(name,args){const r=await rpc('tools/call',{name,arguments:args});let t=(r.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n');if(r.isError)throw fail('answer','tool');if(/^\s*"/.test(t))try{t=JSON.parse(t)}catch{}return String(t)}

// ---------- reading the answers ----------
const ymd=n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`};
const clock=t=>t.split(':').reduce((s,x)=>s*60+ +x,0)/60;
function sports(t){const o=[];for(const part of t.split(/\n(?=\d+\.\s)/)){const h=part.match(/^\d+\.\s+(.+?)\s+[\u2014\u2013-]\s+(\d{4}-\d\d-\d\d)/m);if(!h)continue;
  const m=part.match(/Duration:\s*(\d+(?::\d\d){1,2})/),a=+part.match(/startTimestamp=(\d+)/)?.[1],b=+part.match(/endTimestamp=(\d+)/)?.[1],code=+part.match(/SportType:\s*(\d+)/)?.[1];
  const span=b>a?(b-a)/60:0,still=[402,800,801,802].includes(code); // rests between climbs and sets are part of the session
  const min=Math.floor(Math.max(m?clock(m[1]):span,still?span:0));if(min>0)o.push({d:h[2],n:h[1].slice(0,40),m:Math.min(600,min)})}return o}
function sleeps(t){const o={};for(const part of t.split(/\n(?=\d{4}-\d\d-\d\d\s*\n)/)){const d=part.match(/^\d{4}-\d\d-\d\d/)?.[0],w=part.match(/Main Sleep Window:\s*\S+\s+(\d\d:\d\d)\s*-\s*\S+\s+(\d\d:\d\d)/),s=part.match(/Main Sleep \(asleep\):\s*(?:(\d+)h)?\s*(?:(\d+)\s*min)?/);
  if(d&&w)o[d]={bed:w[1],up:w[2],sl:s?(+s[1]||0)*60+(+s[2]||0):0}}return o}
const WHY={offline:'No connection to COROS. Your ticks are safe, it tries again next time.',busy:'COROS is busy. Try again in a few minutes.',signin:'COROS wants you to sign in again.',elsewhere:'The sign-in came back to a different window. Tap Connect COROS once more.',register:'COROS did not let this app sign in.',denied:'You did not allow it, so nothing is connected.'};
let run=null;
const tell=e=>{api.watch.err=(WHY[e?.code]||'COROS gave an answer this app does not understand.')+(e?.extra&&e.code!=='offline'?` (${String(e.code)} ${String(e.extra).slice(0,40)})`:'');if(e?.code==='signin'){delete K.key;keep()}};
const pull=()=>run??=(async()=>{const w=api.watch;w.busy=true;w.err='';app.redraw();
  try{await hello();const range={startDate:ymd(-13),endDate:ymd(0)};
    w.list=sports(await call('querySportRecords',{...range,limit:60}));
    const[s,r]=await Promise.allSettled([call('querySleepOverview',range),call('queryEvoLab',{section:'recovery'})]);
    if(s.status==='fulfilled')w.sleep=sleeps(s.value);const m=r.status==='fulfilled'?r.value.match(/Recovery:\s*(\d+)\s*%/):null;w.rec=m?+m[1]:null;w.at=Date.now();
    ls(DATA,{list:w.list,sleep:w.sleep,rec:w.rec,at:w.at});app.watched()}
  catch(e){tell(e)}
  w.busy=false;run=null;app.redraw()})();

const api={watch:{list:[],sleep:{},rec:null,at:0,err:'',busy:false,...ls(DATA)},get on(){return!!K.key},pull,off,
  async connect(){api.watch.err='';api.watch.busy=true;app.redraw();try{await connect()}catch(e){tell(e)}api.watch.busy=false;app.redraw()},
  // a sign-in that ended in Safari can be carried over to the Home Screen app by hand
  async paste(t){const m=t.match(/coros:([^\s:]+):([^\s:]+)/);if(!m)return false;try{await finish(decodeURIComponent(m[1]),decodeURIComponent(m[2]));pull()}catch(e){tell(e);app.redraw()}return true},
  async start(a){app=a;const q=new URLSearchParams(location.search),code=q.get('code'),state=q.get('state'),err=q.get('error');
    if(code||err)history.replaceState(null,'',here());
    if(err){tell({code:err==='access_denied'?'denied':'register',extra:err==='access_denied'?'':err});return app.redraw()}
    if(code){if(!K.wait||K.wait.state!==state)return app.carry(`coros:${encodeURIComponent(code)}:${encodeURIComponent(state||'')}`);
      api.watch.busy=true;app.redraw();try{await finish(code,state)}catch(e){tell(e)}api.watch.busy=false;app.redraw()}
    if(K.key)pull()}};
return api})();
