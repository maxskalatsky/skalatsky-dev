#!/usr/bin/env node
/* Screenshots of every First Person moment, a phone recording, and frame rate.
   Usage: node scripts/screens.js [output folder]    Default: a folder in the system temp directory. */
"use strict";
var B=require("./browser.js"),fs=require("fs"),path=require("path"),os=require("os");
var OUT=path.resolve(process.argv[2]||path.join(os.tmpdir(),"penalty-first-person"));fs.mkdirSync(OUT,{recursive:true});
var KICKS=[["goal",1.95,1.92,69,"goal"],["save",1.5,1.1,69,"saved"],["post",2.45,1.2,69,"post"],["over",.5,1.8,95,"over"],["last",-1.95,.4,69,"goal"]];
var S=function(js){return "(function(){var s=window.__fp.state();return "+js+";})()";};
async function tour(browser,name,vp,video){var o={viewport:vp,deviceScaleFactor:video?1:2};if(video)o.recordVideo={dir:OUT,size:vp};
  var ctx=await browser.newContext(o),pg=await ctx.newPage(),shot=async function(n){if(!video)await pg.screenshot({path:path.join(OUT,name+"-"+n+".png")});};
  await pg.goto(B.page+"?qa=1");await pg.click("#guestBtn");await shot("0-home");await pg.click("[data-open=penaltyPick]");await pg.waitForTimeout(400);await shot("1-choice");await pg.click("[data-open=fpen]");
  for(var i=0;i<KICKS.length;i++){var k=KICKS[i];await pg.waitForFunction(S("s.phase==='aim'&&s.kick==="+(i+1)+"&&s.ph>1.7"),null,{timeout:20000});
    var a=await pg.evaluate(function(k){var c=window.__fp.screen(0,1.15,8.5),t=window.__fp.screen(k[1],k[2],8.5);return[t.x-c.x,t.y-c.y];},k),x=vp.width/2,y=vp.height*.6;
    await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x+a[0]/1.45,y+a[1]/1.45,{steps:video?24:6});await pg.mouse.up();await pg.waitForTimeout(video?700:350);
    await pg.evaluate(function(k){window.__fp.setAim(k[1],k[2]);window.__fp.setPower(k[3]);var d=k[4];window.__fp.force(function(o){return o.result===d&&(d==="saved"?!o.close:d!=="goal"||o.gap>.5);});},k);
    if(i===0||i===4)await shot((i+2)+"-"+k[0]+"-aim");await pg.click("#fpShoot");
    if(i===0){await pg.waitForFunction(S("s.phase==='flight'"));await shot("2-goal-strike");}
    await pg.waitForFunction(S("s.phase==='flight'&&s.shotT>s.out.T*.66"));await shot((i+2)+"-"+k[0]+"-flight");
    await pg.waitForFunction(S("s.phase==='after'&&s.ph>.5"));await shot((i+2)+"-"+k[0]+"-result");await pg.evaluate(function(){window.__fp.setPower(null);});}
  await pg.waitForFunction(S("s.phase==='end'"),null,{timeout:20000});await pg.waitForTimeout(video?1800:600);await shot("7-end");
  await ctx.close();if(video){var f=await pg.video().path();fs.renameSync(f,path.join(OUT,name+".webm"));}}
async function rate(browser,dpr,slow){var ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:dpr}),pg=await ctx.newPage();await pg.goto(B.page+"?qa=1");
  if(slow>1)await(await ctx.newCDPSession(pg)).send("Emulation.setCPUThrottlingRate",{rate:slow});
  await pg.click("#guestBtn");await pg.click("[data-open=penaltyPick]");await pg.click("[data-open=fpen]");
  await pg.evaluate(function(){window.__t=[];var l=0;(function f(t){if(l)window.__t.push(t-l);l=t;requestAnimationFrame(f);})(0);});
  for(var i=0;i<4;i++){await pg.waitForFunction(S("s.phase==='aim'&&s.kick==="+(i+1)+"&&s.ph>.8"),null,{timeout:40000});
    await pg.evaluate(function(i){window.__fp.setAim(i%2?1.8:-1.8,1.2);window.__fp.setPower(69);document.getElementById("fpShoot").click();},i);}
  await pg.waitForFunction(S("s.phase==='aim'&&s.kick===5"),null,{timeout:40000});
  var t=(await pg.evaluate(function(){return window.__t.slice(5);})).sort(function(a,b){return a-b;}),sum=t.reduce(function(a,b){return a+b;},0);await ctx.close();
  console.log("  pixel ratio "+dpr+", processor slowed "+slow+"x: "+(1000*t.length/sum).toFixed(0)+" fps average, 95th percentile frame "+t[Math.floor(t.length*.95)].toFixed(0)+" ms, slowest "+t[t.length-1].toFixed(0)+" ms ("+t.length+" frames)");}
(async function(){var b=await B.chromium.launch();
  await tour(b,"phone",{width:390,height:844});await tour(b,"desktop",{width:1280,height:800});await tour(b,"phone-recording",{width:390,height:844},true);
  console.log("Frame rate at 390x844, four full kicks each (this computer, no graphics card, not a real phone)");
  await rate(b,1,1);await rate(b,2,1);await rate(b,2,4);await rate(b,1,4);await b.close();console.log("Saved to "+OUT);
})().catch(function(e){console.error(e);process.exit(1);});
