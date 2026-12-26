# Closing the loops: what changed after the judge panel's readings

This record adds to `docs/proposals/2026-12-26-closing-the-loops.md`, which is left exactly as it was when his four choices of 26 December 2026 were recorded. Nothing here is a new choice of his.

## What the panel said

The judge panel read the terms in `contract/closing-the-loops.md` three times on 26 December 2026.

1. On the first version, which merged because its commit carried his ruling lines, it said the table of what was built was a snapshot that would be read as current long after it was wrong.
2. On a first rewording, it said that removing that table erased history and hid what was not built. That rewording was withdrawn.
3. On a second rewording, it said that a date on a row nobody re-checks is the same fault again, that editing the first record in place left one path standing for two documents, and that describing an exception to the approval wall fails its approval criterion whatever the reason.

## What this change does

It changes only the table at the foot of `contract/closing-the-loops.md`, and adds the test that keeps it true.

- A row this repository can check for itself carries the day it was last checked. `scripts/test-loops-state.mjs` fails when such a row stops being true. It failed while this change was assembled, on the row for the weekly count, which is how that row came to say "built".
- A row this repository cannot check claims no date. It names the place where the state is read.
- The first rows of 26 December are kept under History, each with the day it stopped being true.
- The first record is not edited. This file is the record of what changed.

- A part made of several files counts as built only when every one of them is there, and its row names each one.
- The one conflict the first table named is kept in words under the table: internal-auditor's own rules said this repository is never a target of its fix queue, and that prohibition governs until those rules change.

It serves the job Krish chose on 25 December 2026 to come off him once an AI passes a test on it: running his AI system. A table that says what exists, and fails a test when it is wrong, is part of that test.

## What it does not do, and what is his to decide

The wording of the two exceptions he approved on 26 December 2026 is left as it merged: what internal-auditor may repair here, and keeping his exact typed words in his own Control Center. A clearer wording was written. It names the existing rules the exceptions stand on and says exactly what each covers. The panel's approval criterion fails any text that describes an exception to the wall, and is meant to be cleared only by his ruling on the commit. The session that wrote the clearer wording did not clear it with a ruling line of its own. Two questions go to him:

- whether the commit that carries the clearer wording may carry his choices of 26 December again, word for word, as its ruling;
- whether a request he makes himself, once recorded, counts as the asker under the panel's criterion on unasked building, which still asks for a paying leader's request in writing.

## Rollback

Reverting this change restores the table as first written. The test is removed with it.
