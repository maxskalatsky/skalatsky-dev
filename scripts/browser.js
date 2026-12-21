/* Finds Playwright and opens the real page from disk. Shared by invariants.js and screens.js. */
"use strict";
var path=require("path"),cp=require("child_process"),url=require("url");
function load(){try{return require("playwright");}catch(e){}
  try{return require(path.join(cp.execSync("npm root -g").toString().trim(),"playwright"));}catch(e){}
  console.error("BLOCKED: Playwright is not installed, so the browser checks did not run.\nInstall it outside the repo with: npm install -g playwright && npx playwright install chromium");process.exit(2);}
exports.chromium=load().chromium;
exports.page=url.pathToFileURL(path.join(__dirname,"..","index.html")).href;
exports.KEY="playGamesProfilesV1";
