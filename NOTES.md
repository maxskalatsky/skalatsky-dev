# Notes

## Goal
Four original games for Alex age group, live at skalatsky.dev. Alex feedback is roadmap.
Games: Penalty Kick first person, Reaction Race v4 Grand Prix, Archer Duel first person, Hill Drive.

## Decisions and why
- Static GitHub Pages, index.html plus local assets, no external requests, because simple host and no accounts.
- Profile picker only, avatar plus optional nickname, guest play allowed, no email or password.
- Exact Gemini artwork used exactly, never redrawn or substituted, because polished art beat code-built characters.
- Penalty broadcast 3D killed Dec 22, 2026 for good, previews felt backwards versus live game Alex liked. Do not reopen unless Max asks.
- Sarah specs and QAs, Claude builds branch plus PR, Max approves merge.

## Save keys, do not rename
Renaming loses player progress.
- playGamesProfilesV1: profiles, stars, best scores.
- playGamesSoundV1: sound setting.
- Inside profile data: stars.race, stars.archer, stars.penalty, best.penalty, fp.best, fp.stars.
- Penalty has two generations, Classic best.penalty/stars.penalty and First Person fp. Home shows better of two. Never delete or move either.

## What did not work
- Penalty 3D broadcast previews felt backwards twice, killed.
- Code-built character replacement traded away polished Gemini art, rejected.

## Next
- Alex Archer drag and wind test.
- Confirm Alex sees one Penalty version.
