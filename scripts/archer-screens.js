#!/usr/bin/env node
/* Screenshots of every Archer moment and the home tiles, plus frame rate.
   Usage: node scripts/archer-screens.js [output folder]    Default: a folder in the system temp directory. */
"use strict";
var B=require("./browser.js"),fs=require("fs"),path=require("path"),os=require("os");
var OUT=path.resolve(process.argv[2]||path.join(os.tmpdir(),"archer-duel"));fs.mkdirSync(OUT,{recursive:true});
var S=function(js){return "(function(){var s=window.__ar.state();return "+js+";})()";};
var WANT=[100,60,0,30,100];
async function pull(pg,vp){var x=vp.width/2,y=vp.height*.55;await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x,y+85,{steps:8});return[x,y];}
async function full(pg,vp,at){await pg.mouse.move(at[0],Math.min(vp.height-3,at[1]+160),{steps:6});await pg.waitForFunction(S("s.draw>=1"));
  await pg.evaluate(function(){var s=window.__ar.state().spec;window.__ar.setAim((s.x-window.ArcherCore.driftFor(s))/s.D,s.y/s.D);});}
async function tour(b,name,vp){var pg=await(await b.newContext({viewport:vp,deviceScaleFactor:2})).newPage(),shot=function(n){return pg.screenshot({path:path.join(OUT,name+"-"+n+".png")});};
  await pg.goto(B.page+"?qa=1");await pg.evaluate(function(k){localStorage.setItem(k,JSON.stringify([{id:"q",avatar:"rocket",nick:"Ace",best:{penalty:6,race:38,archer:310},stars:{penalty:2,race:3,archer:3},hill:{unlocked:3,best:{0:6,1:7},stars:{0:3,1:2}},fp:{best:11,stars:3}}]));},B.KEY);await pg.reload();
  await pg.click(".profile-tile");await pg.waitForTimeout(500);await shot("0-home");await pg.evaluate(function(){window.__ar.seed(11);});await pg.click("[data-open=archer]");
  for(var i=0;i<5;i++){await pg.waitForFunction(S("s.phase==='aim'&&s.arrow==="+(i+1)+"&&s.ph>1.7"),null,{timeout:20000});if(i===3)await pg.evaluate(function(){window.__ar.setWind(4);});if(i===0)await shot("1-ready");
    var at=await pull(pg,vp);if(i===0){await pg.waitForTimeout(150);await shot("2-draw");}await full(pg,vp,at);await pg.waitForTimeout(700);if(i===0)await shot("3-full-draw");if(i===4)await shot("7-golden-aim");
    if(i===3){await shot("5-strong-wind");await pg.waitForFunction(S("s.shake>.75"),null,{timeout:15000});await shot("6-shake");}
    await pg.evaluate(function(w){window.__ar.force(function(o){return o.base===w;});},WANT[i]);await pg.mouse.up();
    await pg.waitForFunction(S("s.phase!=='flight'||s.shotT>s.out.T*.42"));if(i===0||i===4)await shot((i?"8-golden":"4")+"-flight");
    await pg.waitForFunction(S("s.phase==='after'&&s.ph>.8"));await shot(i===4?"9-golden-hit":"4-result-"+(i+1));}
  await pg.waitForFunction(S("s.phase==='end'"),null,{timeout:20000});await pg.waitForTimeout(700);await shot("end");await pg.context().close();}
async function rate(b,dpr,slow){var ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:dpr}),pg=await ctx.newPage(),vp={width:390,height:844};await pg.goto(B.page+"?qa=1");if(slow>1)await(await ctx.newCDPSession(pg)).send("Emulation.setCPUThrottlingRate",{rate:slow});
  await pg.click("#guestBtn");await pg.click("[data-open=archer]");await pg.evaluate(function(){window.__t=[];var l=0;(function f(t){if(l)window.__t.push(t-l);l=t;requestAnimationFrame(f);})(0);});
  for(var i=0;i<4;i++){await pg.waitForFunction(S("s.phase==='aim'&&s.arrow==="+(i+1)+"&&s.ph>.8"),null,{timeout:60000});await full(pg,vp,await pull(pg,vp));await pg.waitForTimeout(500);await pg.mouse.up();}
  await pg.waitForFunction(S("s.phase==='aim'&&s.arrow===5"),null,{timeout:60000});var t=(await pg.evaluate(function(){return window.__t.slice(5);})).sort(function(a,c){return a-c;}),sum=t.reduce(function(a,c){return a+c;},0);await ctx.close();
  console.log("  pixel ratio "+dpr+", processor slowed "+slow+"x: "+(1000*t.length/sum).toFixed(0)+" fps average, 95th percentile frame "+t[Math.floor(t.length*.95)].toFixed(0)+" ms, slowest "+t[t.length-1].toFixed(0)+" ms ("+t.length+" frames)");}
(async function(){var b=await B.chromium.launch();await tour(b,"phone",{width:390,height:844});await tour(b,"desktop",{width:1280,height:800});
  console.log("Frame rate at 390x844, four full arrows each (this computer, no graphics card, not a real phone)");await rate(b,1,1);await rate(b,2,1);await rate(b,2,4);await rate(b,1,4);await b.close();console.log("Saved to "+OUT);})().catch(function(e){console.error(e);process.exit(1);});
