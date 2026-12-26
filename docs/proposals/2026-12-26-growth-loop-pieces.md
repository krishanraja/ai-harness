# A forecast and an old-reading alarm for every growth engine, 2026-12-26

Status: proposed text for all growth engines, admitted when this change merges after the judge panel passes it. Control Center and each engine then build it in their own repositories.

## Who asked

On 26 December 2026 Krish read an audit of the growth engines and wrote: "Build the full plan for everything, all of it." The planning session wrote that plan and proposed these two pieces in it, as row AH2.

The same day this session asked him directly, "Should every growth engine report a weekly forecast and an out-of-date warning?", and recommended yes. He answered: "Yes, add the forecast and out-of-date warning" (Ruling, Krish, 2026-12-26). So he has asked for both pieces. The detailed wording is the session's.

## The problem

The build plan found two parts missing from how the engines report:

- **Reports say where the number is, not whether the plan can reach the target.** An engine can repeat a route for weeks that could never have been enough.
- **An old reading looks like a new one.** The age is recorded and easily missed.

## What changes

`contract/growth-loop-pieces.md` is a new file, and rule 8 of the Engines section points to it. It says what each piece must do, what it must never do, and how it is proved. The age limit stays in `contract/north-star-metric.md`, and the field names and the version stay in Control Center's engine protocol, so each fact has one home.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. This serves it indirectly: one text for every engine means he does not correct the same misreading in several places. Its larger effect is on the engines' own numbers.

## What it does not change

No approval rule, North Star, target, spending limit or hold changes, and no engine sends anything because of this file.

## What moved out after the judge panel's first review

The first version also held the plan's third piece, one approval for a day's exact batch. The panel blocked it, rightly: it rested on a ruling that no contract carried yet, so two readings of the approval rule would have stood side by side. That piece now travels with the ruling itself, in pull request 444.

## How it joins the existing rules

`contract/north-star-metric.md`, Engines section, gains rule 8, which points to the new file. Rule 1 there already says that every report opens with one line about the gap. An earlier draft of this change also claimed the opening of the report, so the two would have disagreed. Now there is one opening line, and when the reading is old it starts with the age. Rule 7 stays as it is. Rule 1 keeps its line and, since the follow-up on the same day, says that rule 8 adds the age to it when the reading is old: the judge panel had found that a reader who stopped at rule 1 would miss it.

## Rollback

In one pull request, mark rule 8 as withdrawn with the date and the reason, and put the same note at the top of `contract/growth-loop-pieces.md`. Neither is deleted, so a reader can still see what was asked of the engines and until when.
