// The training week and the two gym routines. General templates: nothing personal belongs in this public file.
const TRAIN={
club:{n:'Running training',w:'Running training.',t:'Your normal training. Say how hard it was in the log tonight.'},
run:{n:'Morning run',w:'Easy morning run, 45 minutes.',t:'Slow enough to talk the whole way. Walk the first 3 minutes and the last 5.'},
tempo:{n:'Run with speed',w:'Run with speed, 45 minutes.',t:'10 minutes easy. Then 6 times 2 minutes quick and 2 minutes easy. Jog slowly for the rest.'},
gymA:{n:'Gym A',w:'Gym A, upper body first.',gym:[['chest','Chest press machine',6,10],['pulldown','Lat pulldown',8,12],['shoulder','Seated shoulder press, back on the pad',8,12],['row','Row with chest on the pad',8,12],['legext','Leg extension',10,15],['lateral','Lateral raise, dumbbells',12,15],['curl','Biceps curl',10,12],['pushdown','Triceps pushdown, cable',10,12]]},
gymB:{n:'Gym B',w:'Gym B, legs first.',gym:[['legpress','Leg press',8,12],['legcurl','Seated leg curl',10,15],['incline','Incline press, dumbbells or machine',8,12],['cablerow','Seated cable row',8,12],['pulldown','Lat pulldown',8,12],['calf','Seated calf raise',10,15],['hammer','Hammer curl, dumbbells',10,12],['pushdown','Triceps pushdown, cable',10,12]]},
open:{n:'Your choice',w:'One workout, inside or out.',t:'45 minutes of what you feel like: climb, walk, bike, swim.'},
rest:{n:'Break',w:'Break day. Sleep and eat well.',t:'Muscle grows today. The workout line counts by itself.'}};
const TRAINWEEK=['club','gymA','run','run','gymB','open','rest'];
