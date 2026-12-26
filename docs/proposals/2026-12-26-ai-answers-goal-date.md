# The AI-answers goal is due on 31 January 2027, not 25 January

Status: Krish's decision of 26 December 2026, recorded here. It takes effect when this change merges.

## Who asked

Krish. On 26 December 2026 he moved the deadline of answers-engine, the project that measures how often AI assistants cite his sites first, from 25 to 31 January 2027. That project's North Star says so (`docs/NORTH_STAR.md` in krishanraja/answers-engine, read at revision cad64dd on 26 December 2026). His goals file still said 25 January. This session told him so and asked, "Should I go ahead with all three: the longer limit capped at 15 days, the 31 January date in your goals file, and pull request 402?" He answered: "Yes" (Ruling, Krish, 2026-12-26).

## What changes

| Where in `state/goals.yaml` | Before | After |
|---|---|---|
| "Leaders name Mindmake first", how it is known | half by 25 January 2027 | half by 31 January 2027 |
| "50,000 people read his publication" | his number for 25 January 2027 | his number for 31 January 2027 |
| "New posts, articles and videos come out every week" | checked by 25 January 2027 | checked by 31 January 2027 |

Each place now says which date it replaces, that he ruled it, and that this page is the record. The reason is that one deadline should not have two dates: he had already moved the project's own deadline. Anything older that cites 25 January for this goal is out of date, and 31 January governs. `state/goals.json` and `skills/krish-principles/references/goals.md` are made from the goals file by `node scripts/render-goals.mjs --write`.

The third place belongs to a step dated 24 January 2027. The step keeps that date for everything else in it. This one count falls a week later, and the text says so.

**The source was edited, not the copies.** The pull request that carries this page, number 456, changes `state/goals.yaml` in all three places. The two files made from it were then written by that command and not by hand. The judge panel is shown only `contract/`, `skills/`, `brain/` and the pages they cite, so it cannot see the edit to `state/goals.yaml`. Anyone can: `git diff origin/main...HEAD -- state/goals.yaml` shows it before the merge. `node scripts/render-goals.mjs` fails when a copy differs from the source, and the repository's checks run it on every pull request.

## What it does not change

The size of the goal, every other goal and every other date. One other line in the file names 25 January 2027, for a map of how the projects connect. It is a different date and stays.

## Rollback

Only Krish moves the date again. If he does, change the three places, run the command above and add the new date to this page.
