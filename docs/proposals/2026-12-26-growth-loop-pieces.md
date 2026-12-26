# Three pieces every growth engine carries, 2026-12-26

Status: proposed text for all growth engines, admitted when this change merges after the judge panel passes it. Control Center and each engine then build it in their own repositories.

## The problem

Growth engines find work, prepare it and report a number. The build plan of 26 December 2026 found three parts of that loop missing:

- **Approval is slower than the work.** Each exact item needs its own yes, so prepared work waits. Krish ruled on 26 December 2026 that one yes may release a day's exact batch.
- **Reports say where the number is, not whether the plan can reach the target.** An engine can repeat a route for weeks that could never have been enough.
- **An old reading looks like a new one.** The age is recorded and easily missed.

## What changes

`contract/growth-loop-pieces.md` is a new file. It says what each of the three pieces must do, what it must never do, and how it is proved. The field names and the version stay in Control Center's engine protocol, so neither place holds a copy of the other's facts.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. This serves it indirectly: without it, every engine would interpret the same ruling for itself, and he could have to correct the same misreading more than once. Its larger effect is on the engines' own numbers.

## Terms that are not his words

He chose the batch, the three kinds of item, the receipt for each, and that his network stays in his hands. The rest is design, and he may overrule any of it: the yes is tied to exact content, an item is released once, an uncertain send is not retried, a yes ends with its day, and an unread network status is refused.

The last one is stricter than a rule Mindmake's growth engine holds from 28 October 2026. That engine lets Jonny pitch a show's own booking address when no network list names it, even if the status is unread. Inside a batch the stricter rule applies. A pitch to such an address can still go to Krish as its own single approval, as it does now.

## What it does not change

No engine sends anything because of this file. No North Star, target, spending limit or hold changes. An engine on hold may carry the code and stays silent.

## Still to do

- `contract/north-star-metric.md`, Engines section, should point here. Pull request 442 is changing that file now, so the pointer waits for it.
- The canon text for the ruling itself is in pull request 444.

## Rollback

Delete `contract/growth-loop-pieces.md`. Nothing else in this repository depends on it.
