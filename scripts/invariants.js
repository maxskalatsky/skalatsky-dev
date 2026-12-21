#!/usr/bin/env node
/* Plays the real page with real clicks and checks the promises we make to players.
   Do not edit a check to make it pass. Fix the game or report the blocker. */
"use strict";
var B=require("./browser.js"),C=require("../assets/fp-core.js"),A=require("../assets/archer-core.js"),fs=require("fs"),path=require("path");
var KEY=B.KEY,failed=0;
function check(name,ok,detail){console.log((ok?"  ok    ":"  FAIL  ")+name+(ok||detail===undefined?"":"\n          "+JSON.stringify(detail)));if(!ok)failed++;}
/* Players from every era of the site: with First Person, before First Person, before Hill Drive, and high scores
   from the old side view Archer and Classic Penalty that the new versions may never beat. */
var SEEDED=[
 {id:"pa",avatar:"rocket",nick:"Ace",best:{penalty:9,race:40,archer:120},stars:{penalty:2,race:3,archer:2},raceStats:{bestMs:210,bestAvg:290},hill:{unlocked:4,best:{0:5.7,1:7.6,2:6.1},stars:{0:3,1:2,2:3}},fp:{best:12,stars:3}},
 {id:"pb",avatar:"shark",nick:"<b>Fin</b>",best:{penalty:3,race:null,archer:60},stars:{penalty:1,race:0,archer:1},hill:{unlocked:2,best:{0:8},stars:{0:1}}},
 {id:"pc",avatar:"star",nick:"Old",best:{penalty:null,race:22,archer:null},stars:{penalty:0,race:1,archer:0}},
 {id:"pd",avatar:"robot",nick:"Champ",best:{penalty:15,race:50,archer:600},stars:{penalty:3,race:3,archer:3},raceStats:{bestMs:150,bestAvg:200},hill:{unlocked:8,best:{0:5,1:6,2:5,3:5,4:7,5:7,6:6,7:6},stars:{0:3,1:3,2:3,3:3,4:3,5:3,6:3,7:3}},fp:{best:4,stars:1}}];
/* What home should add up to, worked out here on purpose and not with the page's own code */
function wantTotal(p){var t=Math.max(p.stars.penalty||0,(p.fp&&p.fp.stars)||0)+(p.stars.race||0)+(p.stars.archer||0),h=(p.hill&&p.hill.stars)||{};Object.keys(h).forEach(function(k){t+=h[k];});return t;}
function wantBest(p){var a=[p.best.penalty,p.fp&&p.fp.best].filter(function(v){return typeof v==="number";});return a.length?String(Math.max.apply(null,a)):"--";}
/* Every saved number must still be there and never be worse (lower is better only for times). */
function lost(before,after,at){var out=[];Object.keys(before).forEach(function(k){var a=before[k],b=after?after[k]:undefined,p=at+"."+k;
  if(a&&typeof a==="object")out=out.concat(lost(a,b,p));
  else if(typeof a==="number"){var time=/raceStats|hill\.best/.test(p);if(typeof b!=="number"||(time?b>a:b<a))out.push(p+": "+a+" became "+b);}
  else if(a!==null&&a!==b)out.push(p+": "+a+" became "+b);});return out;}

async function newPage(browser,opts){var ctx=await browser.newContext(Object.assign({viewport:{width:390,height:844},hasTouch:true},opts||{})),pg=await ctx.newPage();
  pg.errs=[];pg.out=[];pg.on("pageerror",function(e){pg.errs.push(String(e));});pg.on("console",function(m){if(m.type()==="error")pg.errs.push(m.text());});
  pg.on("request",function(r){if(!/^(file|data|blob):/.test(r.url()))pg.out.push(r.url());});
  await pg.addInitScript(function(){window.__writes=[];["setItem","removeItem","clear"].forEach(function(m){var o=Storage.prototype[m];Storage.prototype[m]=function(k){window.__writes.push(m+" "+k);return o.apply(this,arguments);};});});
  await pg.goto(B.page+"?qa=1");return pg;}
var saved=function(pg){return pg.evaluate(function(k){return JSON.parse(localStorage.getItem(k)||"[]");},KEY);};
var st=function(pg){return pg.evaluate(function(){return window.__fp.state();});};
async function openFP(pg,seed){if(seed!==undefined)await pg.evaluate(function(n){window.__fp.seed(n);},seed);await pg.click("[data-open=fpen]");await pg.evaluate(function(){window.__fp.speed(8);});}
/* One kick with a real drag on the canvas and a real press on SHOOT */
async function kick(pg,r){await pg.waitForFunction(function(){return window.__fp.state().phase==="aim";},null,{timeout:20000});
  var n=(await st(pg)).kick,dx=(r()-.5)*230,dy=-60+r()*110;
  await pg.mouse.move(195,480);await pg.mouse.down();await pg.mouse.move(195+dx/2,480+dy/2,{steps:2});await pg.mouse.move(195+dx,480+dy,{steps:2});await pg.mouse.up();
  await pg.click("#fpShoot");
  await pg.waitForFunction(function(n){var s=window.__fp.state();return s.kick>n;},n);}
async function shootout(pg,r){for(var i=0;i<5;i++)await kick(pg,r);await pg.waitForSelector("#fpEnd.show",{timeout:20000});return st(pg);}
/* One arrow with a real drag: pull down, steer, let go */
var ar=function(pg){return pg.evaluate(function(){return window.__ar.state();});};
async function openArcher(pg,seed){if(seed!==undefined)await pg.evaluate(function(n){window.__ar.seed(n);},seed);await pg.click("[data-open=archer]");await pg.evaluate(function(){window.__ar.speed(6);});}
async function arrow(pg,r){await pg.waitForFunction(function(){return window.__ar.state().phase==="aim";},null,{timeout:20000});var n=(await ar(pg)).score,k=(await ar(pg)).arrow;
  await pg.mouse.move(195,480);await pg.mouse.down();await pg.mouse.move(195,560,{steps:3});await pg.mouse.move(195,650,{steps:3});await pg.waitForFunction(function(){return window.__ar.state().draw>=1;},null,{timeout:5000});
  await pg.mouse.move(150+r()*30,650+r()*40,{steps:3});await pg.mouse.up();
  await pg.waitForFunction(function(k){var s=window.__ar.state();return s.phase!=="aim"&&(s.arrow>k||s.done);},k,{timeout:5000});}
async function archerRound(pg,r){for(var i=0;i<5;i++)await arrow(pg,r);await pg.waitForSelector("#aEnd.show",{timeout:20000});return ar(pg);}
async function pick(pg,i){await pg.locator(".profile-tile").nth(i).click();}

(async function(){
  var browser=await B.chromium.launch(),pg=await newPage(browser),r=C.rngFrom(42),i,s,p,before;
  await pg.evaluate(function(a){localStorage.setItem(a[0],JSON.stringify(a[1]));},[KEY,SEEDED]);await pg.reload();

  console.log("\nA finished shootout always saves stars for a profile");
  for(i=0;i<6;i++){var who=i%3;await pick(pg,who);before=(await saved(pg))[who].fp||{best:-1,stars:0};await openFP(pg,900+i);s=await shootout(pg,r);p=(await saved(pg))[who].fp;
    var need=C.starsFor(s.points);
    check("player "+(who+1)+", shootout "+(i+1)+": "+s.points+" points, "+need+" star"+(need>1?"s":"")+" saved",!!p&&p.stars===Math.max(before.stars,need)&&p.best===Math.max(before.best,s.points)&&p.stars>=1,{before:before,after:p,points:s.points});
    await pg.click("#fpEnd [data-home]");await pg.click("#switchBtn");}
  await pick(pg,2);before=(await saved(pg))[2];await openFP(pg,77);for(i=0;i<5;i++)await kick(pg,r);await pg.reload();
  p=(await saved(pg))[2];check("closing the page right after kick five still keeps the result",p.fp&&p.fp.stars>=1&&lost(before,p,"p").length===0,p.fp);
  await pick(pg,1);before=JSON.stringify(await saved(pg));await openFP(pg,5);await kick(pg,r);await kick(pg,r);await pg.click("#fpen .fp-top [data-home]");
  check("leaving after two kicks saves nothing and goes home",JSON.stringify(await saved(pg))===before&&await pg.isVisible("#homeScreen"));

  await pg.reload();
  console.log("\nA finished Archer round always saves stars for a profile");
  for(i=0;i<6;i++){who=i%4;await pick(pg,who);before=(await saved(pg))[who];await openArcher(pg,400+i);s=await archerRound(pg,r);p=(await saved(pg))[who];need=A.starsFor(s.score);
    check("player "+(who+1)+", round "+(i+1)+": "+s.score+" points, "+need+" star"+(need>1?"s":"")+" saved",p.stars.archer===Math.max(before.stars.archer,need)&&p.stars.archer>=1&&p.best.archer===Math.max(before.best.archer===null?-1:before.best.archer,s.score),{before:before.best,after:p.best,stars:p.stars});
    check("  end screen shows the saved best",(await pg.textContent("#aEndBest"))===String(p.best.archer));
    await pg.click("#aEnd [data-home]");await pg.click("#switchBtn");}
  await pick(pg,2);before=(await saved(pg))[2];await openArcher(pg,77);for(i=0;i<5;i++)await arrow(pg,r);await pg.reload();p=(await saved(pg))[2];
  check("closing the page right after arrow five still keeps the result",p.stars.archer>=1&&typeof p.best.archer==="number"&&lost(before,p,"p").length===0,p);
  await pick(pg,1);before=JSON.stringify(await saved(pg));await openArcher(pg,5);await arrow(pg,r);await arrow(pg,r);await pg.click("#archer .fp-top [data-home]");
  check("leaving after two arrows saves nothing and goes home",JSON.stringify(await saved(pg))===before&&await pg.isVisible("#homeScreen"));await pg.reload();

  console.log("\nNo profile loses progress on reload");
  before=await saved(pg);check("nothing lost against the starting saves, in any game",lost(SEEDED,before,"players").length===0,lost(SEEDED,before,"players"));
  check("Classic Penalty saves are still there, untouched",SEEDED.every(function(q,n){return before[n].best.penalty===q.best.penalty&&before[n].stars.penalty===q.stars.penalty;}));
  await pg.reload();await pg.waitForSelector(".profile-tile");check("reload keeps every number",JSON.stringify(await saved(pg))===JSON.stringify(before));
  check("nickname is plain text, never HTML",(await pg.locator(".profile-tile .nick").nth(1).textContent())==="<b>Fin</b>"&&(await pg.locator(".profile-tile .nick b").count())===0);

  console.log("\nPenalty tile and home totals");
  /* Starting saves first: this is what a returning player sees the moment the new version loads */
  await pg.evaluate(function(a){localStorage.setItem(a[0],JSON.stringify(a[1]));},[KEY,SEEDED]);await pg.reload();
  for(i=0;i<SEEDED.length;i++){var q=SEEDED[i],tile=(await pg.locator(".profile-tile .stars").nth(i).textContent()).replace(/\D/g,"");await pick(pg,i);
    var home={total:(await pg.textContent("#starTotal")).replace(/\D/g,""),stars:(await pg.evaluate(function(){return 3-document.querySelectorAll("#stars-penalty .off").length;})),best:(await pg.textContent("#best-penalty")).replace("Best ","")},want={total:String(wantTotal(q)),stars:Math.max(q.stars.penalty,(q.fp&&q.fp.stars)||0),best:wantBest(q)};
    check("player "+(i+1)+" home: total "+want.total+", Penalty "+want.stars+" stars, best "+want.best,JSON.stringify(home)===JSON.stringify(want)&&tile===want.total,{home:home,want:want,login:tile});await pg.click("#switchBtn");}
  check("opening the site rewrites nothing",JSON.stringify(await saved(pg))===JSON.stringify(SEEDED));
  await pick(pg,2);var t0=+(await pg.textContent("#starTotal")).replace(/\D/g,"");await pg.click("[data-open=fpen]");
  check("Penalty tile opens First Person directly",await pg.isVisible("#fpen")&&(await st(pg)).phase==="aim"&&(await pg.locator("#penaltyPick,#penalty").count())===0);
  await pg.evaluate(function(){window.__fp.speed(8);});await shootout(pg,r);await pg.click("#fpEnd [data-home]");p=(await saved(pg))[2];
  check("home total goes up by the new First Person stars",+(await pg.textContent("#starTotal")).replace(/\D/g,"")===t0+p.fp.stars&&p.fp.stars>=1,{before:t0,fp:p.fp});

  console.log("\nRace and Hill Drive still open and play");
  await pg.click("[data-open=race]");await pg.click("#rStart");await pg.waitForFunction(function(){return window.__rr.state().state==="run";},null,{timeout:12000});await pg.waitForTimeout(260);
  await pg.evaluate(function(){window.__rr.tap(1);var s="L";window.__i=setInterval(function(){window.__rr.foot(1,s);s=s==="L"?"R":"L";},120);});await pg.waitForSelector("#rResults.show",{timeout:25000});await pg.evaluate(function(){clearInterval(window.__i);});
  check("Race runs a heat to the results, with its racer art showing",await pg.evaluate(function(){var a=document.querySelectorAll(".runner .sprite");return a.length===4&&Array.prototype.every.call(a,function(i){return i.parentNode.classList.contains("sprite-ok")&&i.offsetWidth>0;});}));
  await pg.click("#race .topbar [data-home]");await pg.click("[data-open=hill]");await pg.evaluate(function(){window.__hd.start(0);window.__hd.setInput(true,false);});
  await pg.waitForFunction(function(){return window.__hd.mode()==="done";},null,{timeout:25000});check("Hill Drive finishes level 1",true);await pg.click("#hill .topbar [data-home]");
  check("no page errors",pg.errs.length===0,pg.errs);check("no outside requests",pg.out.length===0,pg.out);

  console.log("\nGuest never writes to this device");
  await pg.goto(B.page+"?qa=1");before=JSON.stringify(await pg.evaluate(function(){return Object.assign({},localStorage);}));await pg.click("#guestBtn");
  await openFP(pg,31);await shootout(pg,r);await pg.click("#fpAgain");await shootout(pg,r);await pg.click("#fpEnd [data-home]");
  await openArcher(pg,31);await archerRound(pg,r);await pg.click("#aAgain");await archerRound(pg,r);await pg.click("#aEnd [data-home]");
  var w=await pg.evaluate(function(){return window.__writes;}),after=JSON.stringify(await pg.evaluate(function(){return Object.assign({},localStorage);}));
  check("two shootouts and two Archer rounds: zero storage writes",w.length===0&&before===after,w);

  console.log("\nReduced motion");
  var rm=await newPage(browser,{reducedMotion:"reduce"});await rm.click("#guestBtn");await openFP(rm,12);await shootout(rm,r);await rm.click("#fpEnd [data-home]");await openArcher(rm,12);await archerRound(rm,r);
  check("a full shootout and a full Archer round finish with reduced motion on",rm.errs.length===0,rm.errs);

  console.log("\nHouse rules");
  var root=path.join(__dirname,".."),files=["index.html","assets/fp.js","assets/fp-core.js","assets/archer.js","assets/archer-core.js"],dash=files.filter(function(f){return /[\u2014\u2013]/.test(fs.readFileSync(path.join(root,f),"utf8"));});
  check("no em dashes in the page or game files",dash.length===0,dash);
  var urls=[];files.forEach(function(f){(fs.readFileSync(path.join(root,f),"utf8").match(/(?:src|href|url)\s*[=(]\s*["']?(?:https?:)?\/\/[^"')\s]+/g)||[]).forEach(function(u){urls.push(f+" "+u);});});
  check("no outside addresses loaded by the page",urls.length===0,urls);
  await browser.close();
  console.log(failed?"\nFAIL: "+failed+" check"+(failed>1?"s":"")+" failed":"\nPASS: every invariant held");process.exit(failed?1:0);
})().catch(function(e){console.error("\nFAIL: the run stopped early\n",e);process.exit(1);});
