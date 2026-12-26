# Closing the loops: four choices on 26 December 2026

Status: ruled. On 26 December 2026 Krish asked how this repository and internal-auditor "could be made ten times better" as his memory, his checking and the base of "a brain double of myself that is self-improving, learning, and checking". A session studied both repositories and live state without changing anything, then put four questions to him as one batch. He chose one option in each. This file records what he chose, how far each choice reaches and what the canon now says. The session wrote the options. He chose them and did not write them.

## What the study found

Thirteen places, across four of his projects, where a learning loop is built up to its last step and stops there. The ones in this repository:

- A ruling he types in a session reaches the shared rules in 8 to 26 minutes (three rulings in December, timed from GitHub). No test shows that a tool then obeyed any ruling. The release test checks which skill a tool loads.
- The record holds 241 corrections reported by his AI tools since June. The detector of repeats matches shared words and found no repeat across days. Read by hand and grouped by meaning, 92 of the 241 fall into nine themes he had already corrected in an earlier week. That grouping is one session's judgement.
- 2,869 recorded rulings and 3,517 knowledge records are stored. No session can search them, and 6 of the knowledge records reach any session.
- The weekly job that proposes changes to the canon has proposed five since 18 October and merged none. Four carry the same title.

The others are in internal-auditor (63 recorded incidents and no check written from them; 34 fix tickets and 1 proven fix), in Control Center (a record of 1,489 machine suggestions and no verdict of his; an actions list with 124 open requests, 111 of which only his tick can close) and in ai-agent-eval (no job covered yet).

Sixty of the study's headline figures were derived a second time from primary sources by separate verifiers: 41 held, 18 held with a corrected number and 1 was removed.

## What he chose

| Question put to him | The option he chose | How far it reaches |
|---|---|---|
| "Shall I start building it in this session?" (a seven-part plan to close the loops) | "Yes, all seven parts (Recommended)" | **This plan.** The repairs that need no ruling come first, then the seven parts, each as its own change with its own tests. |
| "May your exact typed words (your corrections and answers) be kept privately in Control Centre and shown back to your own AI sessions as dated evidence, and may a weekly cloud job read a sample of your work sessions to count corrections nobody recorded? The second part reverses your ruling of 13 November that readers are not required. Private and family sessions stay out." | "Yes to both (Recommended)" | **Standing.** |
| "Before each yes or no question reaches you, may the system write down a sealed guess of your answer and score it once you answer? Nothing would act on a guess, and your press stays on every send, post, payment, deletion and permission." | "Yes, and let the ladder promote" | **Standing.** The option read: "As above, and a kind of decision may be proposed to you for the next step under the ladder's existing rule of 20 clean accepts. Moving it stays your press." |
| "May the nightly checker repair the rule book? It would open code fixes in ai-harness that merge only through that project's own review panel, and its fixer would run any command inside a sealed machine that reaches only the AI service." | "Yes to both (Recommended)" | **Standing.** |

Ruling (Krish, 2026-12-26): build all seven parts that close the learning loops, starting with the repairs that need no ruling, chosen from the session's options.

Ruling (Krish, 2026-12-26): his exact typed words may be kept privately in Control Center and shown back to his own AI sessions as dated evidence, and a weekly cloud job may read a sample of his work sessions to count corrections nobody recorded, with private and family sessions left out, chosen from the session's options.

Ruling (Krish, 2026-12-26): the system may write a sealed guess of his answer before a yes or no question reaches him and score it afterwards, nothing acts on a guess, and a kind of decision may be proposed to him for the ladder's next step under its existing rule of 20 clean accepts, chosen from the session's options.

Ruling (Krish, 2026-12-26): internal-auditor may open code fixes in ai-harness that merge only through ai-harness's own review panel, and its fixer may run any command inside a sealed machine that reaches only the AI service, chosen from the session's options.

## The seven parts

One rule governs them: anything that comes back a second time gets its cause closed by a check that failed before the repair and passes after it, and the project that made the repair never marks its own work.

1. One list of causes in internal-auditor, where a second appearance opens a prevention job.
2. A lesson counts as learned only when a fresh AI session fails it on the old rules and passes it on the new ones. A lesson of taste stays marked as waiting for his eye.
3. A search over what he has already ruled, where each result is labelled as his words or as an assistant's summary of him.
4. His answers recorded in the record of suggestions and verdicts that Control Center already keeps, with a sealed guess scored against each.
5. A fixer in internal-auditor that receives the whole failing log and proves its repair before it merges.
6. A door on his actions list that refuses a request which asks nothing and replaces last week's copy of a weekly request.
7. A weekly exam in which known faults are planted for every check and reviewer, with the result on one public page.

## Which part of the North Star it moves

All three. The number, corrections Krish had to give twice in a week, is not measured at the moment, and the study found that its detector cannot see a repeat that is worded differently. Parts 2 and 3 are how a correction is proven learned and found again. Parts 1, 5 and 7 are how the fleet's daily work is checked without him. Part 7's public page serves the third line, the public reference.

## What changes in this repository now

- `contract/closing-the-loops.md`, new: the terms of the three standing choices, and a table of what is built and what is not.
- `contract/krish-operating-contract.md`, Authority: one new rule that points at that file.
- `docs/harness/cloud-session-miner.md`: says which part of the ruling of 13 November 2026 stands and which part is replaced.
- `brain/README.md`: says that a search result is dated evidence and never an accepted requirement.
- `evals/core-behavior-cases.jsonl`: four cases that hold the limits.

Nothing else changes here in this pull request. The search itself (`scripts/recall.mjs`) and two repairs to the record arrive in a separate pull request by the same session.

## The older rules it meets, and which one governs

| Older rule | Where it lives | What happens to it |
|---|---|---|
| "readers not required": no Claude scheduled task reads sessions, and live capture is the route (Ruling, Krish, 2026-11-13) | `docs/harness/cloud-session-miner.md` | Narrowed. Live capture stays the route. A weekly job may now read a sample of work sessions as a check on capture. The retired miner stays retired until the new job is built |
| Runtime agents receive compact accepted views, never the raw evidence | `brain/README.md` | Stands for requirements. A search result is a new, narrower thing: a dated row of evidence, labelled, that binds nothing |
| An observation carries no prompt, transcript or personal data | `contract/krish-operating-contract.md`, Observation capture | Stands in full for `record_harness_observation` and for everything in this public repository. His exact words go only to a private table in Control Center |
| internal-auditor never merges in ai-harness, and ai-harness is never a fix target | internal-auditor `AGENTS.md`, rule 2 and the fix queue section | The first half stands. The second half changes in that repository when the part is built, and not before |
| The memory service never returns his own words | control-center `docs/DECISIONS/053-fleet-memory-is-a-derived-index.md` | Changed by his second choice, in that repository, by the session that builds the read tool there |
| The activity log does not read transcripts | control-center `docs/DECISIONS/048-what-my-ai-tools-did.md` | Stands for the activity log. The weekly sample is a separate job owned by this repository |
| Nothing that touches a wall is ever autonomous, and the ladder proposes at most its second step | control-center `docs/DECISIONS/030-the-corpus-and-the-ratchet.md`, `api/_autonomy.ts` | Stands in full. His third choice uses the ladder as it is |

## What it does not change

- Every send, post, publication, payment, deletion and change of permission still needs his yes.
- No North Star, target or date. Whether a repeated correction counts whenever it comes back, or only inside one week, is a change to how the number is read. Only he makes it, and it is put to him once the first honest reading exists.
- His approved taste is still for how work is made. A guess of his answer concerns a decision on his list and is scored only against that answer.
- Nothing is switched on by this file.

## My reading, not his words

- "Code fixes" is read as files under `scripts/`, their tests and the documents that describe them. The canon folders, `.github`, North Star files, secrets and release records stay out, as they do for every fix internal-auditor makes elsewhere. If he reads it wider, his reading wins.
- "Merge only through that project's own review panel" is read as: the panel must read the code change for these pull requests. Today it reads only the canon folders, so until that is built such a pull request waits.
- "A sealed machine that reaches only the AI service" is read as: no other network address, no secret but the Claude sign-in, and nothing leaves except through the fixed finishing step.
- That a venture's sessions never see what he said for another venture, and that nothing is kept from a personal project's lane, follow the walls his taste rules and activity rules already keep. He was asked about private and family sessions only.
- That words count as his only when he typed them or chose them is the session's term. It comes from the study's finding that any session can write a line that claims to be his ruling.

## After the judge panel's two readings

The judge panel read these terms twice on 26 December 2026. The first version merged because its commit carried his ruling lines. A first rewording was then blocked and withdrawn. This is what each reading said and what the terms say now.

| What the panel said | Which reading | What the terms say now |
|---|---|---|
| The contract line repeated the approval wall in other words | First | The line points at the walls of its own section and does not reword them |
| Taking the wall sentence away weakened it at the place where an exception is described | Second | `contract/closing-the-loops.md` names the two wall rules by their ids near its head and says they apply to everything in it |
| The table of what was built was a snapshot that would be read as current long after it was wrong | First | The table is back, each row with the day it was last checked, and `scripts/test-loops-state.mjs` fails when a row this repository can check stops being true |
| Removing the table erased history, and hid what was not built | Second | The first rows are kept under History, each with the day it stopped being true |
| The rule was recorded as live while its text said nothing was live | First | The text says the terms are limits, and that each permits nothing until its part is built |
| internal-auditor's pull requests merging here opposed two live rules without naming them | Second | Section 1 names `authority.never-publish-post-send`, which already approves that class of merge in advance, and says `authority.drafts-may-be-created` is untouched |
| Keeping his exact words is a write to an outside system that the wall covers | Both | Section 2 says so, and describes it as one narrow exception he approved, with what it covers and what it does not |
| The goal of one venture does not belong in a contract every venture reads | Second | The goal is named in this record and not in the contract file |
| internal-auditor was let in before the panel reads code | First | The contract says it opens no pull request here until the panel reads the code change for those pull requests |
| Every new loop still ends on him | First | A proposal to move a kind of decision up the ladder is the only thing these terms may add to his list, one at a time |

It serves his goal "Mindmake runs from day to day without him". On 25 December 2026 he chose four jobs to come off him once an AI passes a test on each, and one of them is running his AI system. The seven parts are that test. This is his own system doing its own work, and nothing here is offered for sale.

Two things stay open and are his to decide.

- The panel's own criterion on approval fails any exception to the wall whatever its reason, and is meant to be cleared only by his ruling on the commit. His four choices were recorded once, on the commit that first wrote these terms, and this correction carries no ruling line of its own. If the panel blocks it on that criterion, the block is reported to him and the session does not overrule it. The panel cannot check today that a ruling line holds words he chose. Section 2 sets the term that would let it check, and part 3 of the plan builds it.
- The panel's criterion on unasked building still asks for a paying leader's request in writing, where he asked for this himself. Whether a recorded request of his own counts as the asker is a question for him, and this change does not alter the criterion.

## Rollback

Revert the commit. The ruling of 13 November 2026 then reads as before, internal-auditor's lanes stay as they are, and nothing built under these terms may run until he rules again.
