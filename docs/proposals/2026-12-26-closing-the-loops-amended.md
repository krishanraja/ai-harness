# Closing the loops: what changed after the judge panel's readings, and his four answers to it

This record adds to `docs/proposals/2026-12-26-closing-the-loops.md`, which is left exactly as it was when his first four choices of 26 December 2026 were recorded. The rule index (`brain/rules.yaml`) now names this file as the source of the contract line, and keeps the first record as the source of the line it replaced, so the link from the old record to the new one is in the index and neither file is edited to make it.

It serves the job Krish chose on 25 December 2026 to come off him once an AI passes a test on it: running his AI system.

## What the panel said

The judge panel read the terms in `contract/closing-the-loops.md` five times on 26 December 2026, and blocked four of the five. Its readings did not agree with each other. It called the table of what is built a stale snapshot, and then called its removal an erasure of history. It called the sentence on the approval wall a duplicate, and then called its removal a weakening of the wall. It blocked an edit to the first record as one path standing for two documents, and then blocked the absence of a forward pointer inside that record. Each point was answered on its merits where it could be.

Two points could not be answered on their merits, because they are not about wording.

- The panel's approval criterion fails any text that describes an exception to the approval wall, whatever its reason, and is cleared only by his ruling on the commit.
- The panel's criterion on unasked building asked for a paying leader's request in writing, and blocked the weekly count of unrecorded corrections, which he had asked for himself.

The session held the changes and put both points to him.

## What he chose

On 26 December 2026 he answered four questions in an interactive batch. A session wrote the options and he chose them.

| The question, in short | His choice |
|---|---|
| When he asks for something himself and the request is on record, does the panel count him as the person who asked? | "Yes, my request counts" |
| What should a session do when the panel blocks something he has already chosen? | "Record it, then build the check" |
| May each of the three new weekly jobs be started once by hand as it merges, with one weekly scheduled task created on his account for the count? | "Yes, start each once" |
| How should the count of corrections he had to give twice be read? | "Show both for four weeks" |

Ruling (Krish, 2026-12-26): a request Krish makes himself, once it is recorded, counts as the asker under the judge panel's test on unasked building, which still blocks work nobody asked for, chosen from the session's options

Ruling (Krish, 2026-12-26): when the judge panel blocks something he has already chosen, the session records his choice word for word on the change and files the same words in his private record, and the step that lets the panel match a ruling line to words he typed or chose is built next, chosen from the session's options

Ruling (Krish, 2026-12-26): each of the three new weekly jobs may be started once by hand as it merges, and the weekly scheduled task for the count of unrecorded corrections may be created on his account, chosen from the session's options

The fourth choice changes nothing in this repository yet. The weekly page that shows both counts is built in internal-auditor, and its record is there. No North Star changes.

## What this change does

- The panel's test on unasked building gains one sentence: a request Krish makes himself, once it is recorded, names the asker, and work that nobody asked for still fails.
- The terms get the clearer wording that was held. The file names the two wall rules by their ids and says they apply to everything in it. Section 1 names the existing rule that already approves the fleet owner's pull requests merging here once green and judged. Section 2 says that keeping his words is a write the wall covers, and describes it as one narrow exception he approved, with what it covers and what it does not.
- The table of what is built carries, for each row this repository can check, the day it was last checked, and `scripts/test-loops-state.mjs` fails when such a row stops being true. A part made of several files counts as built only when every one of them is there. A row this repository cannot check claims no date and names where the state is read. The first rows are kept under History. The one conflict the first table named is kept in words under the table.
- The commit that makes these changes carries his choices as ruling lines, word for word, as he chose on the second question.

## What is still owed

- The step that lets the panel match a ruling line to words he typed or chose. Until it exists, a ruling line is the session's own record of his choice, and the panel cannot check it. It was built later the same day, and the table in `contract/closing-the-loops.md` names its files.
- Filing his eight choices of 26 December in his private record in Control Center, which this repository cannot see.

## Rollback

Reverting this change restores the terms and the table as first written, and takes the added sentence out of the panel's test. The test for the table is removed with it. His choices stay recorded in the commit history.
