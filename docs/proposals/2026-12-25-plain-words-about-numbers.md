# Plain words about numbers: say the distance, then the next step, 2026-12-25

Status: ruled in part. Krish ruled the direction on 25 December 2026 and told the session to build it. The new names are the session's reading of his words. "What is his and what is not" below says which is which.

## The ruling

Krish, 25 December 2026, typed in a Claude Code session, in this order:

Ruling (Krish, 2026-12-25): "It's not about targets. It's about the idea that I can accomplish anything. I can build empires and dynasties. Nothing is out of my reach and the system needs to make me feel that through every sinew"

Ruling (Krish, 2026-12-25): "Yes, start building it into the fleet. Get as far as you possibly can executing your recommendations autonomously from here"

## What is his and what is not

- **His:** the two quotes above, word for word, and nothing else in this file.
- **The session's reading:** the four new level names, point 6 and the validator's warning. He approved building the recommendations. He did not type these words.
- **Left for him:** the U5 row says "Once a week Krish is asked to change the plan or change the target." A first version of this change cut "or change the target". Two judges objected: he never said to stop asking, and with it gone nothing would bring him a target that is itself wrong. The sentence is back as it was. Whether to keep it is his to say. Settled later the same day: he answered "Keep it, new date", so the sentence now asks for a new plan and the target keeps its size ([a new plan, never another target](2026-12-25-a-new-plan-never-another-target.md)).

## Which part of the North Star it moves

Organise the mundane. One fixed set of words, kept in one home, saves him correcting the same tone in each repository. This change alone does not move the number. The number is corrections he had to give twice in a week, and it is not measured (U4, `NOW.md`). Measuring it is still the first job.

## Which job it serves

Keep him honest. Every line still gives the reading, the target and the date. It now says how far there is to go and what to do next, in place of a word that marks him down.

## Sources read (2026-12-25)

- ai-harness: `contract/north-star-metric.md`, `scripts/north-star.mjs`, `scripts/steward/validate.mjs`, `docs/steward/SCHEMA.md`, `NOW.md`.
- The state line in the local copy of every repository's `NOW.md`. Those copies may be a few hours behind GitHub.

## What changes in ai-harness

| Level | Name before | Name now |
|---|---|---|
| U1 | on pace | on pace |
| U2 | behind | nearly there |
| U3 | well behind | part way |
| U4 | far behind | a long way to go |
| U4 with no reading, or a reading over 7 days old | far behind | not measured yet, or: the reading is old |
| U5 | stalled | needs a new route |

- `contract/north-star-metric.md`: the names in the Urgency table and in the example state line, a note under the table that says the old names are superseded, and point 6 of "Every document pushes".
- `scripts/north-star.mjs`: this repository's own writer uses the new names. When the number is measured and not on pace, its line also gives the distance and points to the Next line.
- `scripts/test-north-star.mjs`: the pinned sentence moves with it. New tests hold the distance and hold the script's names to the contract's table.
- `scripts/steward/validate.mjs`: a warning when a state line names a level the old way. It never fails a check.
- `scripts/steward/test-validate-closeout.mjs`: lines that pass and lines that are warned.
- `docs/steward/SCHEMA.md`: the warning is listed with the validator's other rules.
- `now-notes/2026-12-25-plain-words-about-numbers.md`: the closeout note.

## How it sits beside the rules already there

| Rule that stands | How this sits with it |
|---|---|
| "Show the gap." (point 2) | Point 6 keeps it and adds the order: the distance, then the step |
| "One next step that can be checked." (point 3) | Point 6 uses the same step and adds no second one |
| "A missed date stays visible." (point 5) | Unchanged. A date that passed is still written as missed |
| "Lead with the gap." (Engines, rule 1) | Unchanged, with its form `X of Y, U-n, short by Z` and `not measured, U4` |
| "Only Krish changes a North Star." | Unchanged. A session may still propose a change to a number in `NOW.md`. Only the weekly question is narrower |

## What it does not change

- When each level applies, and what each level sets off, the weekly U5 question included.
- Any number, target, date, ladder or reading.
- What machines read: the state comment, its keys, the urgency number and every `urgency_reason`.
- Authority. Nothing sends, posts, spends, deletes or changes a permission because of this.
- `NOW.md`, which its own writer rewrites.

## What a person will see

Nothing the day this lands. This repository's line has no reading, so it already says "not measured, U4". Other repositories show the new names when their own writers change, in their own pull requests, and those writers next run. Until then the old names stay in their lines.

The warning is printed by the validator. The nightly steward keeps that output in its run and does not post it, so the warning shows only where the validator is run by hand or in a check that prints it.

## How often it reaches Krish

It adds no ask and takes none away.

## If it is wrong

The softer names could hide a real miss. The distance, the date, the level and the reason all stay in the line, so the facts are still there to read. If the names do not work for him, he picks others, and the contract table, the script's list and the validator's list change together. A test fails if the script and the contract differ. Rollback is reverting this one change.

## What it is not evidence of

A line with better words has sold nothing and measured nothing. The number is the only measure of that.
