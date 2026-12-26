# Three pieces every growth engine carries

A growth engine is a repository whose job is to move one product's number. The rules every engine follows are in `contract/north-star-metric.md`, under Engines. This file adds three pieces those rules need and did not have: one yes for a day's exact batch, a forecast beside the number, and an alarm when a reading is old.

It says what each piece must do and never do. The names of the fields, their schema and the protocol version live in Control Center's engine protocol, which each engine carries as `docs/control-center/ENGINE-PROTOCOL.md`. Where the two disagree about a field, the protocol wins. Where they disagree about what may be sent, the stricter one wins until Krish rules.

**Nothing here is live because it is written here.** An engine uses a piece only once Control Center's live protocol offers it and the engine's own tests prove it. Until then the older way stands, one approval for each exact item. An engine on hold stays on hold: it may carry the code, and it wakes, asks and sends nothing.

## 1. One yes for a day's exact batch

By Krish's ruling of 26 December 2026, one approval of a day's exact batch releases every item in it, each with a receipt: posts, pitches from Jonny's box and cold emails. Anyone inside his own network stays in his hands. The full record is in ai-harness pull request 444.

- **He sees all of it.** The batch he approves shows every item in full: the words, the recipient or the channel, the mailbox, and the time. Nothing is summarised as "and 12 more".
- **It is fixed when he says yes.** His yes is tied to the exact content of every item. An item changed after his yes is not released. It comes back to him as a new ask.
- **Each item is released once.** Each has its own identity and its own receipt from the service that sent it. Sending the same batch again releases nothing.
- **One failure stays one failure.** An item that is refused or fails is reported by itself with its reason. It is never swapped for another item, and the other items keep their own results. If it is unknown whether an item went out, it is reported as unknown and is not tried again until that is settled.
- **Nobody in his network.** Before each item goes, the recipient's network status is read live. If the recipient is inside his network, the item is refused and becomes a draft for him to send himself. If the status cannot be read, the item is refused and says so. An unread status is never treated as "not in his network".
- **Only these three kinds, from these boxes.** Posts on the venture's own channels, pitches from Jonny's mailbox, and cold emails. Never his own mailbox. Never a reply to a person, a comment, a boost, a payment, a deletion or a change of permission. Each of those keeps its own approval.
- **It ends with the day.** A yes covers that batch only. It gives no standing permission, and items not released by the end of the day it names expire.

## 2. A forecast beside the number

A reading says where a number is. It does not say whether the present way of working can reach the target. Each objective an engine reports therefore carries a forecast with four parts:

1. **What this week's step needs**, in the number's own unit.
2. **What happened** in the last full week, from the same source.
3. **Whether the present route reaches the step:** yes, no or unknown.
4. **What that answer rests on:** the counts used, their dates, and every assumption, marked as an assumption.

- An input that was not read makes the answer unknown. It is never filled with an average, a guess or a zero.
- A private figure is given as a share of the target and never in full in a public repository.
- "No" does not change the target, the date or the North Star, which only Krish changes. It is the reason for the week's proposal to be a new route and not more of the same.
- A forecast is never reported as a result. When the week ends, what happened is written beside what was forecast, so the forecasts themselves can be judged.

## 3. An alarm when a reading is old

A number read eight days ago looks the same on a page as one read this morning. `contract/north-star-metric.md` already treats a reading more than 7 days old as U4. This makes the age impossible to miss.

- When the reading is more than 7 days old, the report opens with its age, before the number: "This reading is 8 days old."
- It then names the source that stopped, who can restore it, and the one step that does.
- The old number may still be shown, with its date. It is never shown as today's, never used to say that a week was won or lost, and never the basis of a forecast.
- Re-reading the number is the engine's first job that day. It reaches Krish only when the step that restores it is his alone.
- A reading that was never taken is a different fault. It says "not measured yet", not an age.

## How each piece is proved

An engine carries a piece when these pass in its own tests, with nothing sent to anyone:

| Piece | Proof |
|---|---|
| Batch | A batch of several items and one yes gives one receipt for each item |
| Batch | The same batch sent again releases nothing |
| Batch | A recipient inside his network is refused, and so is one whose status cannot be read |
| Batch | An item changed after his yes is not sent and comes back to him |
| Batch | One item fails and the others keep their own results |
| Forecast | One input missing gives "unknown", and no number is made up |
| Old reading | A reading 8 days old puts its age first in the report; one 7 days old does not |
