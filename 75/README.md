# seventy five (home-screen app)
Six daily rules for 75 days; a missed day takes 10 off the count. Static files, no build step, no server. All personal data stays in the phone's local storage, so keep names, goals and timetables out of this public folder.
`app.js` rules, screens and storage; `scene.js` the grainy landscape (the sun climbs one step per full day); `sw.js` the offline copy: raise the number in `CACHE` with every change, or phones keep the old version.
A plan can be pasted in the app (Plan, Paste a plan): `{"wake":"06:30","blocks":[{"n":"German","k":"class","d":[0,2],"s":"15:00","e":"16:30"}]}`. `d` is Monday 0 to Sunday 6; `k` is class, hustle, work, read or other. `start` and `books` ([{t,a,p,at}]) also work. Notebook photos sit in IndexedDB and are not in the backup.
Fonts: Inter, Six Caps, Reenie Beanie (SIL Open Font License, see the LICENSE files).
`coros.js` connects to the official COROS MCP server from the browser (OAuth with PKCE, dynamic registration, the redirect address is this folder). Keys and watch data stay in the phone's local storage; only `querySportRecords`, `querySleepOverview` and `queryEvoLab` are called.
`train.js` holds the training week and the gym routines; each phone can change its own week in Plan.
`sync.js` is off until the owner types in a GitHub key: then `state.json` goes up to a private repo and `plan.json` comes down (fields as in a pasted plan, plus `id`, `note`, `habits`, `goals`, `train`, `tnote`, `gym`, `sets`, `stake`). A new `id` makes the phone apply it once.
