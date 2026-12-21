#!/usr/bin/env node
/* Plays Archer Duel rounds with the real rules and no drawing.
   Usage: node scripts/archer-autopilot.js [rounds] [seed]    Default 1000 rounds per player, seed 7. Minimum 1000.
   Exits 1 if any wind level makes scoring impossible, or if perfect aim hits every bullseye. */
"use strict";
var C=require("../assets/archer-core.js");
var N=Math.max(1000,parseInt(process.argv[2]||"1000",10)),SEED=parseInt(process.argv[3]||"7",10),fail=[];
/* wind: how much of the push the player allows for. wobble: finger error in metres at 13 m. hold: seconds at full draw.
   full: how often the bow is drawn all the way. */
var PLAYERS=[
  {name:"first try",wind:0,wobble:.62,hold:[.3,5],full:.8},
  {name:"getting it",wind:.45,wobble:.38,hold:[.4,3.6],full:.95},
  {name:"sharp",wind:.8,wobble:.17,hold:[.5,2.4],full:1},
  {name:"perfect aim",wind:1,wobble:0,hold:[.5,2.4],full:1}];
function pct(a,b){return b?(100*a/b).toFixed(0).padStart(4)+"%":"   -";}
function gauss(r){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r());}
function shootOne(g,p,r){var s=g.spec,held=C.lerp(p.hold[0],p.hold[1],r()),full=r()<p.full,h=C.handAt(held,s.phase);
  var e=p.wobble/13,aim={x:(s.x-C.driftFor(s)*p.wind)/s.D+gauss(r)*e*.6+h.x,y:s.y/s.D+gauss(r)*e*.6+h.y};
  /* A careful player waits for the sway to cross the middle, so half of it is corrected */
  if(p.wind>=.8){aim.x-=h.x*.5;aim.y-=h.y*.5;}
  return g.shoot(aim,full?1:.4+r()*.5,h);}
function round(seed,p,opts){var g=C.createRound(seed,opts),r=C.rngFrom(seed*31+17),n=0;
  while(!g.done){shootOne(g,p,r);g.advance();if(++n>5)throw new Error("round ran past five arrows");}
  if(g.log.length!==5)fail.push("a round had "+g.log.length+" arrows");return g;}

console.log("Archer autopilot: "+N+" rounds per player, "+N*PLAYERS.length+" rounds, seed "+SEED+"\n");
console.log("Score by player (top score 600)");
console.log("player".padEnd(13)+"average    low   middle   high    1 star 2 stars 3 stars");
var games={},trace="";
PLAYERS.forEach(function(p,pi){var list=[];for(var i=0;i<N;i++)list.push(round(SEED*1000003+pi*N+i,p));games[p.name]=list;
  var v=list.map(function(g){return g.score;}).sort(function(a,b){return a-b;}),st=[0,0,0,0];list.forEach(function(g){st[g.stars()]++;});
  trace+=v.join();
  console.log(p.name.padEnd(13)+(v.reduce(function(a,b){return a+b;},0)/N).toFixed(0).padStart(7)+String(v[Math.floor(N*.1)]).padStart(7)+String(v[N>>1]).padStart(9)+String(v[Math.floor(N*.9)]).padStart(7)+"   "+[1,2,3].map(function(k){return pct(st[k],N).padStart(8);}).join(""));});
console.log("(low and high are the 10th and 90th percentile)\n\nBullseye rate by arrow, and how often the arrow scores at all");
console.log("player".padEnd(13)+[1,2,3,4].map(function(n){return("arrow "+n).padStart(13);}).join("")+"   golden 5th");
PLAYERS.forEach(function(p){var line=p.name.padEnd(13);for(var n=0;n<5;n++){var b=0,s=0;games[p.name].forEach(function(g){if(g.log[n].base===100)b++;if(g.log[n].pts)s++;});
    line+=(pct(b,N)+" /"+pct(s,N)).padStart(13);
    if(p.name==="perfect aim"){if(b===N)fail.push("perfect aim hits every bullseye on arrow "+(n+1));if(b===0)fail.push("perfect aim never hits a bullseye on arrow "+(n+1));}}
  console.log(line);});
console.log("\nGolden arrow points (double)");
var vals=[200,120,60,20,10,0];console.log("player".padEnd(13)+vals.map(function(v){return(v?String(v):"miss").padStart(7);}).join(""));
PLAYERS.forEach(function(p){console.log(p.name.padEnd(13)+vals.map(function(v){return pct(games[p.name].filter(function(g){return g.log[4].pts===v;}).length,N).padStart(7);}).join(""));});
console.log("\nEvery wind level forced on all five arrows: how often an arrow scores / average points");
console.log("wind".padEnd(8)+PLAYERS.map(function(p){return p.name.padStart(16);}).join(""));
for(var w=0;w<=5;w++){var line=("  "+w).padEnd(8);PLAYERS.forEach(function(p,pi){var hit=0,pts=0;
    for(var i=0;i<N;i++)round(SEED*700001+w*N*9+pi*N+i,p,{wind:w}).log.forEach(function(o){if(o.pts)hit++;pts+=o.pts;});
    line+=(pct(hit,N*5)+" /"+(pts/N/5).toFixed(0).padStart(4)).padStart(16);
    if(hit===0)fail.push("wind "+w+" makes scoring impossible for "+p.name);
    if(hit<N*5*.1)fail.push("wind "+w+" leaves "+p.name+" scoring under 1 arrow in 10");});
  console.log(line);}
/* Partial draw must fall short, and the honest sight must hit with full draw and no wind */
var still={D:13,x:.4,y:0,wind:0,gold:false},o=C.decide(still,{x:.4/13,y:0},1,null,function(){return 0;});
if(o.base!==100)fail.push("full draw with no wind does not hit where the sight points");
o=C.decide(still,{x:.4/13,y:0},.4,null,function(){return 0;});if(!(o.dy<-.5))fail.push("a weak draw does not fall short");
var again="";PLAYERS.forEach(function(p,pi){var v=[];for(var i=0;i<N;i++)v.push(round(SEED*1000003+pi*N+i,p).score);again+=v.sort(function(a,b){return a-b;}).join();});
if(again!==trace)fail.push("same seed gave a different result");
if(fail.length){console.log("\nFAIL\n  "+fail.join("\n  "));process.exit(1);}
console.log("\nPASS: every wind level can be scored in, perfect aim still misses some bullseyes, seeded replay matches.");
