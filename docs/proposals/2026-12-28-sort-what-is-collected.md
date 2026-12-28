# What the projects collect is sorted and used, 2026-12-28

Status: proposed. It takes effect when the pull request that carries it merges.

## The ask

On 28 December Krish asked for a sorting process over the session archive and the taste engine, which both collect a great deal of unstructured material, so that the most valuable patterns go where they improve something. He also asked for a quick look for other places where information piles up.

## What was found

| Store | What happens to it | State on 28 December |
|---|---|---|
| Lessons that sessions record as they happen | Imported each day, grouped each week, proposed as changes to the skills | Working |
| Sessions kept from his computer | Nothing had read them since 23 October, when the session miner stopped | Sorted once, by hand and with the new script. Five lessons had no record, and were recorded |
| The taste ledger | Read every day, and turned into proposed rules | Waiting for his answers |
| His notes on what a subject is for | Filed, and none was ever marked as used | Stuck |
| His rejections of ideas and targets | Written by Control Center, and none since September is marked as read | Stuck |
| 122 older standards in the database | Marked for a comparison with this repository's rules since 9 September | Not done |

The miner had two faults that nobody had seen, because it was stopped. It read every project on his computer, private and family ones included, and sends its lessons to this public repository. It also took prompts that Codex writes to itself for his words. The records it wrote before it stopped name no private project.

## What changes

Items 1 and 2 came first, in pull request 481, which Krish asked to have split out. This change carries item 3.

1. `scripts/lib/session-scope.mjs` is one rule for which transcripts may be read, taken from `contract/closing-the-loops.md`, section 3: work only, and nothing when it cannot tell. The miner follows it.
2. `scripts/sort-archive.mjs` sorts the sessions kept from his computer on the same terms. The list it makes is private and it sends nothing.
3. `brain/stores.yaml` gains four stores, each with what sorts it, what it turns into and how to tell that it is stuck. The five tables retired on 9 September were all in use, so all five are now `reference`. That retirement rested on a search of this repository, which cannot show that a database table is dead. Each row keeps the record of its earlier retirement.

No approval rule changes. The miner's route and its limits stay as they are.

## How each store was read

Read on 28 December 2026, against the shared Supabase database and the private archive. No size is given, because this repository is public. Anyone with access can run each check again.

| Store | Check | Result |
|---|---|---|
| `judge_verdicts` | `select max(occurred_at)::date, min(occurred_at) filter (where occurred_at > '2026-09-09')::date, count(distinct occurred_at::date) filter (where occurred_at >= '2026-12-14') from judge_verdicts` | 28 December, 24 September, 15 of 15 days |
| `panel_runs` | the same with `started_at`, and `select distinct gate, subject_table from panel_runs where started_at >= '2026-12-14'` | the same dates and days; `idea`, `content_ideas` |
| `feedback_queue` | `select max(created_at)::date from feedback_queue`, `select count(*) from feedback_queue where created_at > '2026-09-09' and (consumed_at is not null or consumed_by_vera)`, and a search of control-center's `api` and `src` | newest 6 December, none consumed; written and read there |
| `skill_proposals` | `select count(*) from skill_proposals`, and the same search | empty; read and written by `api/_skillProposals.ts` |
| `learning_events` | `select max(created_at)::date from learning_events`, and the same search | newest 28 December; written there, no reader found |
| `taste-ledger` | `select max(decided_at)::date from mindmake_studio_learning_proposals`, beside the rows with `status = 'proposed'` | the last answer was on 24 November, and proposals wait |
| `feedback-cues` | `select count(*) from feedback_cues where used_in is not null and used_in::text not in ('[]', '{}', 'null')` | none |
| `harness-event-inbox` | the newest inbox row beside the newest row of `state/observations/` | both current to 28 December |
| `session-archive` | `node scripts/sort-archive.mjs --archive <checkout> --since 2026-10-23 --out <private file>` | 9 captures, 1,626 transcripts, none with a missing piece |

## Which part of the North Star it moves

The number is how often Krish gives the same correction twice in a week. It has had no reading since the miner stopped. This makes the miner safe to start again, which the reading needs. It has not moved the number.

It serves the system's own work of learning from him, and no venture directly.

## Not done here

- The miner is still stopped on his computer, by a conflict in a saved batch that only that computer holds.
- The sort has no schedule.
- The chat exports stay unread.

## Rollback

Revert the pull request that carries this file for the register. To undo pull request 481 as well, set `miner.enabled` to `false` in `contract/learning-policy.yaml` first, because the miner would read private projects again.
