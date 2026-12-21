#!/usr/bin/env node
/* Plays the real page with real clicks and checks the promises we make to players.
   Do not edit a check to make it pass. Fix the game or report the blocker. */
"use strict";
var B=require("./browser.js"),C=require("../assets/fp-core.js"),fs=require("fs"),path=require("path");
var KEY=B.KEY,failed=0;
function check(name,ok,detail){console.log((ok?"  ok    ":"  FAIL  ")+name+(ok||detail===undefined?"":"\n          "+JSON.stringify(detail)));if(!ok)failed++;}
/* Three players with progress, one saved before First Person existed and one before Hill Drive existed. */
var SEEDED=[
 {id:"pa",avatar:"rocket",nick:"Ace",best:{penalty:9,race:40,archer:120},stars:{penalty:2,race:3,archer:2},raceStats:{bestMs:210,bestAvg:290},hill:{unlocked:4,best:{0:5.7,1:7.6,2:6.1},stars:{0:3,1:2,2:3}},fp:{best:12,stars:3}},
 {id:"pb",avatar:"shark",nick:"<b>Fin</b>",best:{penalty:3,race:null,archer:60},stars:{penalty:1,race:0,archer:1},hill:{unlocked:2,best:{0:8},stars:{0:1}}},
 {id:"pc",avatar:"star",nick:"Old",best:{penalty:null,race:22,archer:null},stars:{penalty:0,race:1,archer:0}}];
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
async function openFP(pg,seed){await pg.click("[data-open=penaltyPick]");if(seed!==undefined)await pg.evaluate(function(n){window.__fp.seed(n);},seed);await pg.click("[data-open=fpen]");await pg.evaluate(function(){window.__fp.speed(8);});}
/* One kick with a real drag on the canvas and a real press on SHOOT */
async function kick(pg,r){await pg.waitForFunction(function(){return window.__fp.state().phase==="aim";},null,{timeout:20000});
  var n=(await st(pg)).kick,dx=(r()-.5)*230,dy=-60+r()*110;
  await pg.mouse.move(195,480);await pg.mouse.down();await pg.mouse.move(195+dx/2,480+dy/2,{steps:2});await pg.mouse.move(195+dx,480+dy,{steps:2});await pg.mouse.up();
  await pg.click("#fpShoot");
  await pg.waitForFunction(function(n){var s=window.__fp.state();return s.kick>n;},n);}
async function shootout(pg,r){for(var i=0;i<5;i++)await kick(pg,r);await pg.waitForSelector("#fpEnd.show",{timeout:20000});return st(pg);}
async function classic(pg){for(var i=0;i<5;i++){await pg.waitForFunction(function(i){var s=window.__pk.state();return s.kick===i+1&&!s.busy;},i,{timeout:15000});
    var g=await pg.locator("#pGoal").boundingBox();await pg.mouse.click(g.x+g.width*(i%2?.85:.15),g.y+g.height*.8);await pg.evaluate(function(){window.__pk.setPower(69);});await pg.click("#pShoot");}
  await pg.waitForSelector("#end-penalty.show",{timeout:15000});return pg.evaluate(function(){return window.__pk.state();});}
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

  console.log("\nNo profile loses progress on reload");
  before=await saved(pg);check("nothing lost against the starting saves",lost(SEEDED,before,"players").length===0,lost(SEEDED,before,"players"));
  await pg.reload();await pg.waitForSelector(".profile-tile");check("reload keeps every number",JSON.stringify(await saved(pg))===JSON.stringify(before));
  await pick(pg,0);await pg.click("[data-open=penaltyPick]");
  check("choice screen shows the saved best after reload",(await pg.textContent("#best-fpen"))==="Best "+before[0].fp.best&&(await pg.textContent("#best-classic"))==="Best "+before[0].best.penalty);
  await pg.click("#penaltyPick [data-home]");await pg.click("#switchBtn");
  check("nickname is plain text, never HTML",(await pg.locator(".profile-tile .nick").nth(1).textContent())==="<b>Fin</b>"&&(await pg.locator(".profile-tile .nick b").count())===0);

  console.log("\nClassic still completes");
  await pick(pg,2);before=await saved(pg);await pg.click("[data-open=penaltyPick]");await pg.click("[data-open=penalty]");s=await classic(pg);p=(await saved(pg))[2];
  check("five Classic kicks reach the end screen and save ("+s.points+" points)",p.best.penalty===s.points&&p.stars.penalty>=1,p);
  check("Classic does not touch First Person saves, or the other way round",JSON.stringify(p.fp)===JSON.stringify(before[2].fp)&&before[0].best.penalty===9&&before[1].best.penalty===3);
  check("no page errors",pg.errs.length===0,pg.errs);check("no outside requests",pg.out.length===0,pg.out);

  console.log("\nGuest never writes to this device");
  await pg.goto(B.page+"?qa=1");before=JSON.stringify(await pg.evaluate(function(){return Object.assign({},localStorage);}));await pg.click("#guestBtn");
  await openFP(pg,31);await shootout(pg,r);await pg.click("#fpAgain");await shootout(pg,r);await pg.click("#fpEnd [data-home]");
  await pg.click("[data-open=penaltyPick]");await pg.click("[data-open=penalty]");await classic(pg);
  var w=await pg.evaluate(function(){return window.__writes;}),after=JSON.stringify(await pg.evaluate(function(){return Object.assign({},localStorage);}));
  check("two First Person shootouts and one Classic: zero storage writes",w.length===0&&before===after,w);

  console.log("\nReduced motion");
  var rm=await newPage(browser,{reducedMotion:"reduce"});await rm.click("#guestBtn");await openFP(rm,12);await shootout(rm,r);
  check("a full shootout finishes with reduced motion on",rm.errs.length===0,rm.errs);

  console.log("\nHouse rules");
  var root=path.join(__dirname,".."),files=["index.html","assets/fp.js","assets/fp-core.js"],dash=files.filter(function(f){return /[\u2014\u2013]/.test(fs.readFileSync(path.join(root,f),"utf8"));});
  check("no em dashes in the page or game files",dash.length===0,dash);
  var urls=[];files.forEach(function(f){(fs.readFileSync(path.join(root,f),"utf8").match(/(?:src|href|url)\s*[=(]\s*["']?(?:https?:)?\/\/[^"')\s]+/g)||[]).forEach(function(u){urls.push(f+" "+u);});});
  check("no outside addresses loaded by the page",urls.length===0,urls);
  await browser.close();
  console.log(failed?"\nFAIL: "+failed+" check"+(failed>1?"s":"")+" failed":"\nPASS: every invariant held");process.exit(failed?1:0);
})().catch(function(e){console.error("\nFAIL: the run stopped early\n",e);process.exit(1);});
