# A taste report says what it was about, and an instruction he types holds that day, 2026-12-30

Status: ruled. Krish gave both rulings on 30 December 2026, in a cloud session. This file holds the change to the shared rules that every repository's `AGENTS.md` carries. The parts that act on the rulings are built in three other repositories on the same day.

## Krish's words

On the first ruling, typed on 30 December 2026:

> "The Taste Engine should not just file feedback. It should file what that feedback was about, what I actually liked or disliked, and why."

The second is recorded as he ruled it and not in his exact words: an instruction he types is in force for that venture the same day, in his exact words, and the taste engine asks him only when it generalises or when two of his statements conflict.

## Why

The taste ledger is the record of what Krish has said he likes and dislikes. Sessions fill it by sending his words to Control Center with the tool `report_to_taste_engine`. Read on 30 December 2026, without changing anything:

- It held 1,245 things filed as his words. 837 of them arrived as reports from sessions, and 96 of those, which is 11%, said what they were about.
- Many were a bare approval, such as a single "agreed", or were text another AI had written that was filed as his.
- 22 of the 1,245 sat behind a taste rule he had approved. An instruction he typed waited for a rule to be proposed and approved before any maker read it.

A sentence of praise or complaint with nothing to say what it was about teaches nothing, because nobody can tell what he liked.

## What changes

One clause of `contract/templates/canon-block.md`, the one headed **Taste**. It was:

> **Taste:** where the Control Center connector offers them, before writing or designing for Krish read his approved rules with `get_approved_taste` (form only; empty means none yet, never invent one; without the connector, the `krish-voice` and `krish-design` copies), giving the repository you are in (owner/name) and, from a repository that serves several ventures, the venture the work is for; it returns only that venture's rules, never another's (Ruling, Krish, 2026-10-28: the taste ledger is keyed by venture, not repository), and when he states a preference about voice, design, a piece or an idea, send his exact typed words to `report_to_taste_engine` with where and when he typed them and the repository you are in (naming the venture from a repository that serves several); anything else you noticed goes only as an observation. A defect or engine failure never goes there: record it with `record_harness_observation`, so the taste system holds only preference and inspiration (Ruling, Krish, 2026-11-23). A report writes only to his own taste ledger and is exempt from the approval wall above (Ruling, Krish, 2026-10-26: "reports to my taste ledger are exempt from the approval wall"); it is never a send, post or publish to anyone. Never answer a card or approve a rule for him.

It becomes:

> **Taste:** where the Control Center connector offers them, before writing or designing for Krish read `get_approved_taste` (form only; empty means no rule, never invent one; without the connector, the `krish-voice` and `krish-design` copies), giving your repository (owner/name) and, if it serves several ventures, the work's venture; it returns only that venture's rules and, as `in_force`, his typed instructions in force the same day, never another's (Ruling, Krish, 2026-10-28). When he states a preference about voice, design, a piece or an idea, send his exact typed words to `report_to_taste_engine` with where and when he typed them, the repository and venture, what they were about, what he saw and who it was for (Rulings, Krish, 2026-12-30). Never file a bare yes or an AI's text as his words; anything else you noticed goes only as an observation. A defect or engine failure never goes there: use `record_harness_observation`, so the taste system holds only preference and inspiration (Ruling, Krish, 2026-11-23). A report writes only to his taste ledger, exempt from the approval wall above (Ruling, Krish, 2026-10-26: "reports to my taste ledger are exempt from the approval wall"), and is never a send, post or publish to anyone. Never answer a card or approve a rule for him.

Four things are new:

1. A report says what his words were about, what he was looking at when he said them, and who the work was for.
2. A bare yes is never filed. An approval with nothing else in it says nothing about what he likes.
3. Text he pasted from another AI is never filed as his words.
4. An instruction he types is in force the same day. A maker reads it back from `get_approved_taste`, in a list named `in_force`, beside the rules he approved. Like those rules, it is returned for the venture it was said about and never for another.

Every rule the clause held before is still in it: read his approved rules first and never invent one, name the repository and the venture, send his exact typed words with where and when, send anything else only as an observation, send a defect to `record_harness_observation`, treat a report as exempt from approval because it reaches nobody, and never answer a card or approve a rule for him.

## What was cut to pay for it

The clause was 205 words and is 205. The whole block was 2,727 words and still is, which is its ceiling in `contract/context-budget.yaml` (`docs/proposals/2026-12-30-canon-word-budget.md`). The characters every session loads are unchanged: 193,119 before and after.

The words that went:

- The reason beside the ruling of 28 October, "the taste ledger is keyed by venture, not repository". The rule itself stays in the words before it. The reason is on record in `docs/proposals/2026-10-30-taste-by-venture.md`.
- Repetition. The repository and the venture were each explained twice, once for reading and once for reporting. "Read his approved rules with `get_approved_taste`" is "read `get_approved_taste`", and the rules it returns are named a few words later.
- Single words with no rule in them: "none yet" is "no rule", "record it with" is "use", and "his own taste ledger" is "his taste ledger".

In the new words, "what he was looking at" is written "what he saw", and "text he pasted from another AI" is "an AI's text". His quoted words of 26 October, which make a report exempt from approval, stay as they were.

## What it depends on

The clause tells a session what to send and what it will get back. Three changes that were in review on 30 December 2026, in the same plan, make that true:

- Control Center's `report_to_taste_engine` takes what the words were about, what he was looking at and who it was for, and refuses a bare yes. Its `get_approved_taste` returns `in_force`.
- taste-engine works out which of his statements is a lasting instruction and marks it in force.
- content-engine holds the table those instructions are kept in. That table is not in the live database until Krish confirms it.

Until all three are live, `in_force` comes back empty or is not there. A session then has only the approved rules, as it does today, and nothing breaks. If one of the three is not merged, this clause promises a list that does not arrive, and the clause should be taken back to its earlier wording.

**A limit a reader should know.** No program can tell at the door whether a sentence was typed by him or pasted by him from another AI. That part of the clause rests on the session, and the taste engine's change in the same plan sets aside what it later recognises as pasted. The register of checks (`contract/canon-checks.yaml`) says what Control Center refused when it was read on 30 December, and its Taste row should be read again once the three changes are live.

## What the judge panel said, and what was done

It read the first version of this change on 30 December 2026.

- *The clause no longer said plainly that his in-force instructions are returned for the work's venture only.* Repaired: "never another's" now closes the sentence that names both the rules and the instructions.
- *The clause says `in_force` is returned while the changes that return it were still in review.* The section above says so and says what a session gets until then. The clause states the rule he gave and is not worded around a rollout that takes days, because that wording would have to be taken out again. His two rulings are the source.
- *The counts carry no query or commit to check them against.* That is true. They were read from the live ledger by the session that holds the plan, and they are in no file in this repository.
- *An instruction now reaches a maker without the approval that stood between a statement and a rule.* That is his first ruling of the day, and it is why the clause changes. The proposal records that ruling in the plan's words and not in his.

## Which part of the North Star it moves

The number is corrections Krish had to give twice in a week. It serves the goal the North Star names, "Mindmake runs from day to day without him". An instruction that holds the same day, in his words, is the shortest path from a correction to every maker that needs it. Whether the number moves is not measured yet.

## What happens after the merge

This repository's own jobs release the change and, on the next nightly run, open a pull request in each repository that carries the shared rules, with the new block. No session starts either by hand.

## Checks run on the change

On 30 December 2026, on Node 22: `node scripts/render.mjs --check`, `node scripts/brain-rules.mjs --check`, `node scripts/validate-surfaces.mjs --fleet-json docs/steward/fleet.json`, `node scripts/context-budget.mjs --canon-words`, `node scripts/test-brain-rules.mjs` and `node scripts/test-canon-sync.mjs`. Two drafts of the clause were over the ceiling, by one word and by two, and `node scripts/context-budget.mjs --canon-words` failed on each. One draft dropped his quoted words of 26 October, and `node scripts/test-canon-sync.mjs` failed on it, so they were put back.

## Rollback

Put the earlier wording of the clause back, which is quoted in full above, and record it in `brain/rules.yaml` with this file as its source. It is the same length, so the ceiling does not move.
