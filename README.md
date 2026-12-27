# Morning mobility (home-screen app)
Static files, no build step. `moves.js` holds the routine (order, seconds, words, 3D poses); `app.js` the timer, sound and drawing; `sw.js` the offline copy.
To put it on an iPhone: host this folder on any https address, open it in Safari, Share, Add to Home Screen. After the first open it works in flight mode.
`short:1` marks the moves in the 5-minute version. Each move adds 8 s to get into place; the full routine is 9 min 20 s.
