#!/usr/bin/env node
/* Plays First Person shootouts with the real rules and no drawing.
   Usage: node scripts/autopilot.js [shootouts] [seed]    Default 1000 shootouts, seed 7. Minimum 100.
   Exits 1 if any aim zone always or never scores. */
"use strict";
var C=require("../assets/fp-core.js");
var N=Math.max(100,parseInt(process.argv[2]||"1000",10)),SEED=parseInt(process.argv[3]||"7",10);
var COLS=[["left",-C.HW+.02,-C.HW*.64],["middle",-C.HW*.64,C.HW*.64],["right",C.HW*.64,C.HW-.02]];
var ROWS=[["top",C.GH*.68,C.GH-.02],["mid",C.GH*.32,C.GH*.68],["low",C.R,C.GH*.32]];
var AIMS=[];ROWS.forEach(function(r){COLS.forEach(function(c){AIMS.push({name:r[0]+" "+c[0],x0:c[1],x1:c[2],y0:r[1],y1:r[2]});});});
var POWERS=[["weak",0,30],["good",30,60],["rocket",60,78],["strong",78,90],["over",90,100]];
function pct(a,b){return b?(100*a/b).toFixed(0).padStart(4)+"%":"   -";}
var fail=[],bump=function(o,k,g){o[k]=o[k]||[0,0];o[k][1]++;if(g)o[k][0]++;};

/* 1. Even spread: every kick picks a random aim zone and a random power zone. */
function spread(seed0){var cell={},aimAll={},powAll={},save={},results={},trace=[];
  for(var i=0;i<N;i++){var g=C.createShootout(seed0*100000+i),r=C.rngFrom(seed0*7919+i),steps=0;
    while(!g.done){var a=AIMS[Math.floor(r()*AIMS.length)],p=POWERS[Math.floor(r()*POWERS.length)],k=g.kick;
      for(var t=r()*3;t>0;t-=.1)g.tick(.1);
      var o=g.strike({x:C.lerp(a.x0,a.x1,r()),y:C.lerp(a.y0,a.y1,r())},C.lerp(p[1],p[2]-.01,r())),goal=o.result==="goal";
      bump(cell,a.name+"|"+p[0],goal);bump(powAll,p[0],goal);results[o.result]=(results[o.result]||0)+1;
      if(p[0]!=="weak"&&p[0]!=="over")bump(aimAll,a.name,goal);
      if(p[0]!=="weak"&&(o.result==="goal"||o.result==="saved"))bump(save,k,o.result==="saved");
      trace.push(o.result);if(++steps>5)throw new Error("shootout ran past five kicks");}
    if(g.log.length!==5)fail.push("shootout "+i+" had "+g.log.length+" kicks");}
  return{cell:cell,aim:aimAll,pow:powAll,save:save,results:results,trace:trace.join()};}
var S=spread(SEED);
console.log("Autopilot: "+N+" shootouts, "+N*5+" kicks, seed "+SEED+"\n");
console.log("Goal rate by aim zone and power zone");
console.log("aim zone".padEnd(13)+POWERS.map(function(p){return p[0].padStart(8);}).join("")+"   playable*");
AIMS.forEach(function(a){var v=S.aim[a.name]||[0,0];
  console.log(a.name.padEnd(13)+POWERS.map(function(p){var c=S.cell[a.name+"|"+p[0]]||[0,0];return pct(c[0],c[1]).padStart(8);}).join("")+pct(v[0],v[1]).padStart(11)+"  ("+v[1]+" kicks)");
  if(v[1]<10)fail.push("not enough kicks at "+a.name);
  if(v[0]===0)fail.push(a.name+" never scores");if(v[0]===v[1])fail.push(a.name+" always scores");});
console.log("all aims".padEnd(13)+POWERS.map(function(p){var c=S.pow[p[0]];return pct(c[0],c[1]).padStart(8);}).join(""));
console.log("* playable = good, rocket and strong. Weak is always an easy save, the same rule as Classic.\n");
console.log("Goalie save rate by kick (shots on target, weak left out)");
[1,2,3,4,5].forEach(function(k){var v=S.save[k]||[0,0];console.log("  kick "+k+"  "+pct(v[0],v[1]));});
console.log("\nResults: "+Object.keys(S.results).sort().map(function(k){return k+" "+S.results[k];}).join(", "));

/* 2. Players: how the score lands for kids of different skill. */
function player(name,skill){var pts=0,goals=0,st=[0,0,0,0];
  for(var i=0;i<N;i++){var g=C.createShootout(SEED*300000+i),r=C.rngFrom(SEED*104729+i);
    while(!g.done){for(var t=r()*3;t>0;t-=.1)g.tick(.1);
      var side=r()<skill.reads?(g.lean==="l"?1:-1):(r()<.5?1:-1),corner=r()<skill.corner;
      var ax=corner?side*(C.HW*.82):side*r()*C.HW*.6,ay=corner?(r()<.5?C.GH*.82:C.GH*.16):.3+r()*1.5;
      ax+=(r()-.5)*skill.wobble;ay+=(r()-.5)*skill.wobble;
      g.strike({x:ax,y:ay},C.clamp(69+(r()+r()-1)*skill.timing,0,100));}
    pts+=g.points;goals+=g.goals;st[g.stars()]++;}
  console.log("  "+name.padEnd(28)+(goals/N).toFixed(1)+" goals  "+(pts/N).toFixed(1).padStart(4)+" points   stars 1/2/3: "+[1,2,3].map(function(k){return pct(st[k],N);}).join(" "));}
console.log("\nPlayers (average of "+N+" shootouts each)");
player("first try, random",{reads:.5,corner:.2,wobble:.7,timing:62});
player("getting it",{reads:.75,corner:.5,wobble:.4,timing:38});
player("sharp, aims for corners",{reads:.95,corner:.95,wobble:.2,timing:16});

/* 3. Same seed must replay the same shootout. */
if(spread(SEED).trace!==S.trace)fail.push("same seed gave a different result");
if(fail.length){console.log("\nFAIL\n  "+fail.join("\n  "));process.exit(1);}
console.log("\nPASS: no aim zone always or never scores, every shootout ran five kicks, seeded replay matches.");
