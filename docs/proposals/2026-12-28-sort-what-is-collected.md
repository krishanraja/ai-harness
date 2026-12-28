# What the projects collect is sorted and used, 2026-12-28

Status: proposed in this change.

## The ask

On 28 December Krish asked for a sorting process over the session archive and the taste engine, which both collect a great deal of unstructured material, so that the most valuable patterns go where they improve something. He also asked for a quick look for other places where information piles up.

## What was found

| Store | What happens to it | State on 28 December |
|---|---|---|
| Lessons that sessions record as they happen | Imported each day, grouped each week, proposed as changes to the skills | Working |
| Sessions kept from his computer | Nothing had read them since 23 October, when the session miner stopped | Sorted once, by hand and with the new script. Five lessons had no record, and were recorded |
| The taste ledger | Read every day, and turned into proposed rules | Waiting for his answers |
| His notes on what a subject is for | Filed, and none was ever marked as used | Stuck |
| 122 older standards in the database | Marked for a comparison with this repository's rules since 9 September | Not done |

The miner had two faults that nobody had seen, because it was stopped. It read every project on his computer, private and family ones included, and sends its lessons to this public repository. It also took prompts that Codex writes to itself for his words. The records it wrote before it stopped name no private project.

## What changes

1. `scripts/lib/session-scope.mjs` is one rule for which transcripts may be read, taken from `contract/closing-the-loops.md`, section 3: work only, and nothing when it cannot tell. The miner now follows it.
2. `scripts/sort-archive.mjs` sorts the sessions kept from his computer on the same terms. The list it makes is private and it sends nothing.
3. `brain/stores.yaml` gains four stores, each with what sorts it, what it turns into and how to tell that it is stuck. Two rows that called a table dead now say that another system uses that name every day.

No approval rule changes. The miner's route and its limits stay as they are.

## Which part of the North Star it moves

The number is how often Krish gives the same correction twice in a week. It has had no reading since the miner stopped. This makes the miner safe to start again, which the reading needs. It has not moved the number.

## Not done here

- The miner is still stopped on his computer, by a conflict in a saved batch that only that computer holds.
- The sort has no schedule.
- The chat exports stay unread.

## Rollback

Revert the pull request. The miner would read private projects again, so set `miner.enabled` to `false` in `contract/learning-policy.yaml` first.
