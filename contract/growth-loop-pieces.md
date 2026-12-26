# Pieces every growth engine carries

A growth engine is a repository whose job is to move one product's number. The rules every engine follows are in `contract/north-star-metric.md`, under Engines. Rule 8 there points here. This file holds the detail of two pieces those rules need and did not have: a forecast beside the number, and an alarm when a reading is old.

They come from row AH2 of the growth engines build plan of 26 December 2026. The session that wrote the plan proposed both, and Krish asked for them that day: "Yes, add the forecast and out-of-date warning" (Ruling, Krish, 2026-12-26). The detailed wording is the session's. The record is `docs/proposals/2026-12-26-growth-loop-pieces.md`.

This file says what each piece must do and never do. The names of the fields, their schema and the protocol version live in Control Center's engine protocol, which each engine carries as `docs/control-center/ENGINE-PROTOCOL.md`. Where the two disagree about a field, the protocol wins.

**What this never changes.** It gives no authority. Every approval rule in `contract/krish-operating-contract.md` stands exactly as written there. An engine on hold stays on hold: it may carry the code, and it wakes, asks and sends nothing. An engine uses a piece once Control Center's live protocol offers it and the engine's own tests prove it.

## 1. A forecast beside the number

A reading says where a number is. It does not say whether the present way of working can reach the target. Each objective an engine reports therefore carries a forecast with four parts:

1. **What this week's step needs**, in the number's own unit.
2. **What happened** in the last full week, from the same source.
3. **Whether the present route reaches the step:** yes, no or unknown.
4. **What that answer rests on:** the counts used, their dates, and every assumption, marked as an assumption.

- An input that was not read makes the answer unknown. It is never filled with an average, a guess or a zero.
- A private figure is given as a share of the target and never in full in a public repository.
- "No" does not change the target, the date or the North Star, which only Krish changes. It is the reason for the week's proposal to be a new route and not more of the same. It adds no ask: the engine still makes that one weekly proposal, inside rule 4's limit of one ask on his list at a time.
- A forecast is never reported as a result. When the week ends, what happened is written beside what was forecast, so the forecasts themselves can be judged.

## 2. An alarm when a reading is old

A number read last week looks the same on a page as one read this morning. This section sets when an engine must say so, and what it does then.

- **The limit is the age at which the urgency table in `contract/north-star-metric.md` calls a reading old.** An engine may set a shorter one.
- **An engine whose number takes longer than a week to measure or to settle may set a longer limit, never above 15 days** (Ruling, Krish, 2026-12-26; docs/proposals/2026-12-26-old-reading-limit.md), as Control Center's protocol allows (version 1.62.0, read on 26 December 2026). It writes that limit and the reason in its own repository. An engine that measures once a fortnight uses 15 days, the age at which that version calls a fortnightly engine late.
- **A longer limit changes only this alarm.** The urgency table applies unchanged to every engine.

When a reading is past its limit:

- The report still opens with the one line that rule 1 of the Engines section asks for. That line now starts with the age: "This reading is 8 days old: X of Y, U4, short by Z" (for an engine with the 7-day limit).
- It then names the source that stopped, who can restore it, and the one step that does.
- The old number may still be shown, with its date. It is never shown as today's, never used to say that a week was won or lost, and never the basis of a forecast.
- Re-reading the number is the engine's first job that day, and its other work carries on after it. It reaches Krish only when the step that restores it is his alone.
- A reading that was never taken is a different fault. It says "not measured yet", not an age.

## How each piece is proved

Passing tests show that an engine may use a piece. They do not show that it helped. That is judged at the weekly close, when what happened is written beside what was forecast.

| Piece | Proof |
|---|---|
| Forecast | One input missing gives "unknown", and no number is made up |
| Forecast | The week's result is written beside the forecast it answers |
| Old reading | A reading one day past the limit puts its age at the start of the opening line; one exactly at the limit does not |
| Old reading | A number never read says "not measured yet" and gives no age |
