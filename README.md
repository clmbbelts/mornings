# Morning mobility (home-screen app)
Static files, no build step. `moves.js` holds the routine (order, seconds, words, 3D poses); `app.js` the timer, sound and drawing; `sw.js` the offline copy.
To put it on an iPhone: host this folder on any https address, open it in Safari, Share, Add to Home Screen. After the first open it works in flight mode.
`LISTS` in `moves.js` sets the 5, 10 and 15 minute versions and the three themed routines. Each move adds 8 s to get into place.
Raise the number in `CACHE` in `sw.js` with every change, or phones keep the old version.
