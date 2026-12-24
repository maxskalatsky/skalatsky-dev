# Play Games (skalatsky.dev)

Four original games for 8-10 year olds: Penalty Kick, Reaction Race, Archer Duel, Hill Drive.
Penalty Kick and Archer Duel are first person and full screen. Their old versions are gone.
Live at https://skalatsky.dev/ via GitHub Pages from this repo, main branch, root.
Pushing to main deploys live. Prefer a branch and pull request unless Max says ship direct.

## Hard rules
- index.html plus local assets in assets/. No external requests, fonts, scripts, or trackers. Chosen Gemini artwork is used exactly, never redrawn or substituted.
- No personal details in the site or repo: no child name, photo, team, school, or location.
- Login is a profile picker only: avatar plus optional nickname, guest play allowed.
  No email, no password, no PIN, no accounts. Profiles, stars, and best scores
  stay in localStorage on the player device. Nothing is sent anywhere.
- Original games only. Do not copy branded games or help evade school filters.
- No em dashes in copy or comments. Plain words a kid can read.

## Design for 8-10 year olds
- Home is four huge game tiles. The whole tile is the button.
- Tap targets 56px and up. No hover-only controls. No menus to hunt through.
- One short line per game. Big back-to-home button in every game.
- End of game: stars (1 to 3), Play again, Home. Stars show on the tile.
- Phone first: all tiles fit one 390x844 screen. Desktop: three across.
- Bold arcade on deep navy (#0d2d6b), blue #0069AA, teal #00C99C, bright tile accents.
  Cool beats cute. Respect prefers-reduced-motion.

## Before any push
- Screenshot QA at 390x844 and 1280x800: login, home, each changed game.
  Inspect the screenshots for overlap, cropping, and tile fit.
- Click the full path: create player, PLAY, open game, back home, finish game,
  stars saved, reload, tap player tile, guest path.
- Nickname must render as plain text, never HTML.
- Report what was tested and label anything untested plainly.
- Penalty Kick and Archer Duel: run scripts/check.sh. It plays seeded games with the real rules and checks
  saving in a real browser. Do not edit a check to make it pass. scripts/screens.js (Penalty) and
  scripts/archer-screens.js take screenshots and frame rate.
- Rules live in assets/fp-core.js and assets/archer-core.js, drawing and sound in assets/fp.js and assets/archer.js.
  Add ?tune=1 to the address for the sliders, or hold the points badge for a second.
- Penalty saves have two generations: Classic in best.penalty and stars.penalty, First Person in fp.
  Home shows the better of the two. Never delete or move either one.

## Working loop
Sarah holds context and QA, Claude builds, Max is the merge point.
Keep changes small, one game at a time unless Max asks otherwise.

## Working loop: GitHub is the bus
- Sarah is chief of staff: sequencing, spec, acceptance criteria, gates, independent QA. Max is direction, taste, and merge approval.
- GitHub issue is the brief. Build from the issue, not chat memory. Standing rules live in this repo because fresh sessions start blank.
- Claude decomposes inside the task: subagents, parallel chunks, and file ownership are Claude's call within the issue boundaries.
- Branch plus pull request only. No merge, no push to main, no publish. Max approves merge in GitHub.
- Report blockers in the issue or PR thread. Do not wait for Max to notice.
- Sarah QAs independently in PR comments. Fix findings. Do not edit checks to make them pass.
- Slack is not the bus. Do not expect tasking there.
- Before PR, run scripts/check.sh, then spend a bounded pass trying to break the changed path: double submit or double tap, reload mid-flow, empty and huge input, back button, repeat the same action twice.
- Report defects found and fixed in that pass, or state none found. Sarah QA and Max UAT still follow, this pass does not replace them.
- Do not edit checks to make them pass. A feature existing in file is not done.
