# How old a reading may be before a growth engine must say so

Status: proposed text, admitted when this change merges after the judge panel passes it.

## Who asked

On 26 December 2026 Krish asked for the alarm itself: "Yes, add the forecast and out-of-date warning" (`docs/proposals/2026-12-26-growth-loop-pieces.md`). Later that day the session coordinating the growth engines build plan named this mismatch as one of its findings.

The judge panel held the change until he was asked about the longer limit directly. So this session described it to him: an engine could wait longer than 7 days, never longer than 15, would write down why, and could do so only when its number takes longer than a week to measure or settle. It recommended yes and asked, "Should I go ahead with all three: the longer limit capped at 15 days, the 31 January date in your goals file, and pull request 402?" He answered: "Yes" (Ruling, Krish, 2026-12-26). The wording is the session's.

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
| `contract/growth-loop-pieces.md`, section 2 | The age in the urgency table, 7 days, for every engine | 7 days. An engine may set a shorter limit. It may set a longer one, never above 15 days and written down with its reason, when its number takes longer than a week to measure or settle. A fortnightly engine uses 15 days |
| `contract/north-star-metric.md`, Engines, rules 1 and 8 | "more than 7 days old" and "old enough to be U4" | "past its age limit", which section 2 above sets |

`docs/proposals/2026-12-26-growth-loop-pieces.md` and `docs/proposals/2026-12-26-rule-pointers.md` describe the limit as 7 days for every engine. From this change on, this page governs that point.

## What it does not change

The urgency levels stay as they are. A reading more than 7 days old is still U4 for every engine, a fortnightly one included. No target, deadline, North Star, approval rule or engine code changes.

An engine that wants a limit above 15 days needs a change to the contract, so no engine can loosen the rule in its own repository beyond that. A fortnightly engine can therefore sit at U4 while its alarm is silent. U4 there means that a fresh number is due; the alarm means that the measuring itself is late.

## Which part of the North Star it moves

The harness's number is corrections Krish had to give twice in a week. This serves it indirectly: an engine's session that reads the contract no longer "corrects" a limit that was right.

## Rollback

Restore the earlier wordings in one pull request, and note the date and the reason on this page. This page stays as the record.
