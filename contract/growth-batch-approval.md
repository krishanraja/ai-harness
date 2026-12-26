# How a growth engine uses one yes for a day's exact batch

The rule itself is in `contract/krish-operating-contract.md`, under Authority: what one approval may release, and that anyone inside Krish's own network is never in a batch. It comes from his ruling of 26 December 2026 (`docs/proposals/2026-12-26-one-yes-for-a-days-batch.md`). This file says only how an engine and Control Center must carry it out. It applies to an engine that sends one of the three kinds the rule names; an engine without such a mailbox or channel has nothing to do here.

**Nothing is live because it is written here.** Field names and the version belong to Control Center's engine protocol. Until that protocol offers the route and the engine's tests below pass, each exact item needs its own approval. An engine on hold sends nothing and asks nothing.

## What the route must do

- **He sees all of it.** The batch he approves shows every item in full: the words, the recipient or the channel, the mailbox, and the time. Nothing is summarised as "and 12 more".
- **It is fixed when he says yes.** His yes is tied to the exact content of every item. An item changed after his yes is not released. It comes back to him as a new ask.
- **Each item is released once.** Each has its own identity and its own receipt from the service that sent it. Sending the same batch again releases nothing.
- **One failure stays one failure.** An item that is refused or fails is reported by itself with its reason. It is never swapped for another item, and the other items keep their own results. If it is unknown whether an item went out, it is reported as unknown and is not tried again until that is settled.
- **Nobody in his network.** Before each item goes, the recipient's network status is read live. If the recipient is inside his network, the item is refused and becomes a draft for him to send himself. If the status cannot be read, the item is refused and says so. An unread status is never treated as "not in his network".
- **Only these three kinds, from these boxes.** Posts on the venture's own channels, pitches from Jonny's mailbox, and cold emails. Never his own mailbox. Never a reply to a person, a comment, a boost, a payment, a deletion or a change of permission. Each of those keeps its own approval.
- **It ends with the day.** A yes covers that batch only. It gives no standing permission, and items not released by the end of the day it names expire.

One of these is stricter than a rule Mindmake's growth engine has held since 28 October 2026. That engine lets Jonny pitch a show's own booking address that no network list names, even when the status is unread. Inside a batch such an item is refused. It may still go to Krish as its own single approval, as it does now.

## How it is proved

These pass in the engine's and Control Center's own tests, with nothing sent to anyone:

| Test | What must happen |
|---|---|
| Several items, one yes | one receipt for each item |
| The same batch again | nothing is released |
| A recipient inside his network | refused, and offered to him as a draft to send himself |
| A recipient whose status cannot be read | refused, with that reason |
| An item changed after his yes | not sent, and it comes back to him |
| One item fails | the others keep their own results |

Passing tests show the route is safe to use. Whether it helped is judged by what was sent and what came back.
