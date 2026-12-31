# seventy five (home-screen app)
Six daily rules for 75 days; a missed day takes 10 off the count. Static files, no build step, no server. All personal data stays in the phone's local storage, so keep names, goals and timetables out of this public folder.
`app.js` rules, screens and storage; `scene.js` the grainy landscape (the sun climbs one step per full day); `sw.js` the offline copy: raise the number in `CACHE` with every change, or phones keep the old version.
A plan can be pasted in the app (Plan, Paste a plan): `{"wake":"06:30","blocks":[{"n":"German","k":"class","d":[0,2],"s":"15:00","e":"16:30"}]}`. `d` is Monday 0 to Sunday 6; `k` is class, hustle, work, read or other. `start` and `books` ([{t,a,p,at}]) also work. Notebook photos sit in IndexedDB and are not in the backup.
Fonts: Inter, Six Caps, Reenie Beanie (SIL Open Font License, see the LICENSE files).
A second version runs as a private page inside Claude: the same `app.js`, `scene.js` and `style.css` plus `cloud.js` (not in this folder), which defines `Cloud` for saving, the COROS watch and Claude's weekly answer. Here `Cloud` is missing, so that code stays off.
