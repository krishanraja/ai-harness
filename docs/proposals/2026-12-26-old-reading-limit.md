# How old a reading may be before a growth engine must say so

Status: proposed text, admitted when this change merges after the judge panel passes it.

## Who asked

On 26 December 2026 Krish asked for the alarm itself: "Yes, add the forecast and out-of-date warning" (`docs/proposals/2026-12-26-growth-loop-pieces.md`). Later that day he asked the session coordinating the growth engines build plan to "take care of documentation upgrades and alignments". That session relayed his words here, with this mismatch as one of its findings. He has not ruled on the 15-day limit by name. The wording is this session's.

## The problem

A growth engine is a repository whose job is to move one product's number. The contract told every engine to give the reading's age once it is more than 7 days old. Control Center's protocol, version 1.62.0, which says what an engine's report may contain, tells each engine to use "your own freshness limit". The two disagreed, and the engines had followed the protocol.

| Engine | Its limit in code on 26 December 2026 | The reason its code gives |
|---|---|---|
| answers-engine | 15 days | It measures once a fortnight |
| growth-mindmake | 14 days | "A week to settle, and a week late" |
| growth-heartside, growth-makeyourmindup, growth-legibility | 7 days | None needed: it is the contract's own limit |
| growth-full-time | 48 hours | None needed: it is stricter than the contract |

With a 7-day limit, an engine that measures once a fortnight would raise the alarm in the second week of every fortnight while nothing was wrong. An alarm that sounds when nothing is wrong stops being read.

## What changes

| Place | Before | After |
|---|---|---|
| `contract/growth-loop-pieces.md`, section 2 | The age in the urgency table, 7 days, for every engine | 7 days. An engine may set a shorter limit. It may set a longer one, written down with its reason, when its number takes longer than a week to measure or settle. A fortnightly engine uses 15 days |
| `contract/north-star-metric.md`, Engines, rules 1 and 8 | "more than 7 days old" and "old enough to be U4" | "past its age limit", which section 2 above sets |

`docs/proposals/2026-12-26-growth-loop-pieces.md` and `docs/proposals/2026-12-26-rule-pointers.md` describe the limit as 7 days for every engine. From this change on, this page governs that point.

## What it does not change

The urgency levels stay as they are. A reading more than 7 days old is still U4 for every engine, a fortnightly one included. No target, deadline, North Star, approval rule or engine code changes.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. This serves it indirectly: an engine's session that reads the contract no longer "corrects" a limit that was right.

## Rollback

Restore the earlier wordings in one pull request, and note the date and the reason on this page. This page stays as the record.
