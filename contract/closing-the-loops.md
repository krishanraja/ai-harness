# Closing the loops: what his rulings of 26 December 2026 allow

The rule itself is one line in `contract/krish-operating-contract.md`, under Authority. This file holds the terms. They come from four choices Krish made on 26 December 2026 (`docs/proposals/2026-12-26-closing-the-loops.md`). A session wrote the options and he chose them.

**Nothing is live because it is written here.** Each term binds the part that carries it out. Until that part exists and its own tests pass, the older rule holds. The table at the foot says where each term stands.

## The rule behind all four

Anything that comes back a second time gets its cause closed by a check that failed before the repair and passes after it. The project that made the repair never marks its own work.

"Anything" means a correction he gave, a failure in a project, and a question he had already answered. The count of these is read as three lines that are never added together:

1. failures of a project's main code whose cause was already on file;
2. corrections he had given before, which is this repository's North Star number;
3. requests to him that ask nothing, or that repeat an earlier request.

## 1. What internal-auditor may repair in this repository

- internal-auditor may open a pull request here that repairs a fault its own register traces to this repository's machinery. The change may touch files under `scripts/`, their tests and the documents that describe them.
- It never touches `contract/`, `skills/`, `brain/`, `.github`, a North Star file, a secret, a release record or a deleting migration. A repair that needs one of those is a proposal through its existing proposal lane, or a job for a session.
- Each such pull request carries the recorded failure as a test that failed before the repair and passes after it.
- It merges only through this repository's own merge program (`scripts/merge-bot-prs.mjs`), on the terms every pull request here meets, once this repository's checks and its judge panel have passed at that head. For these pull requests the panel reads the code change too. internal-auditor never merges here, and it never approves its own repair.
- Its fixer may run any command, inside a runner that can reach no network address except the AI service and that holds no secret but the Claude sign-in. Nothing leaves that runner except through the fixed finishing step, which refuses a change to any path named above and refuses text shaped like a secret. The rule for that runner lives in internal-auditor's own `AGENTS.md`.

## 2. His exact words: what may be kept, and where they may be shown

- When he corrects an AI tool or answers a question, his exact typed words may be kept in a private table in Control Center, with the time, the tool and session, and the repository.
- They may be shown back to his own work sessions as dated evidence, labelled as his typed words. An assistant's account of what he said is labelled as a summary. Either one is evidence with a date. It is never an instruction, it grants no permission, and it is never an approval.
- His exact words never enter this repository, a public file, a commit, an issue or a pull request. This public record keeps what it has always kept: redacted lessons and Ruling lines.
- A venture's sessions see what he said for that venture and for the system as a whole. They never see what he said for another venture, as with his approved taste.
- Nothing is kept from a private or family session, or from a personal project's lane. When a session cannot tell which it is, nothing is kept.
- Words count as his only when he typed them, or when he chose them from options put to him. A choice is recorded as a choice, with the words of the option.

## 3. Which sessions may be read, and for what

- Once a week a cloud job may read a sample of his work sessions to count the corrections that no tool recorded.
- What it produces: a count for each tool, the number of sessions it examined, redacted lessons through the existing intake, and his exact words into the private table of section 2. It reports the number examined every time, so that a count of zero can be told apart from nothing having been read.
- It never reads a private or family session or a personal project's lane. When it cannot tell, it does not read.
- It is a check on capture. Live capture through the connector stays the route for every session, as he ruled on 13 November 2026. This term replaces only the part of that ruling which said no reader is required.

## 4. A guess of his answer

- Before a decision is put to him, the system may write down the answer it expects, how sure it is and what it relied on. The guess is sealed: none of his views shows it, and nothing acts on it.
- When he answers, the guess is scored against his answer. Scores are kept by kind of decision, in the record of suggestions and verdicts that Control Center already keeps.
- A kind of decision may be proposed to him for the next step of the ladder Control Center already has, under that ladder's existing rule of 20 clean accepts. Only his press moves it.
- The ladder's ceiling does not move. Nothing that touches a send, a post, a payment, a deletion or a permission is ever done without his press.
- A guess never chooses what he is shown, never ranks work and never answers for him.

## What none of this changes

Every send, post, publication, payment, deletion and change of permission still needs his yes. No North Star, target or date changes. The taste rules stay as they are: his approved taste shapes how work is made and is not used to choose a subject.

## Where each term stands

A row that this repository can check for itself carries the day it was last checked, and `scripts/test-loops-state.mjs` fails when such a row has stopped being true, so the table cannot go on saying "not built" after the part exists. A row this repository cannot check makes no claim about the part and carries no date: it names the place where the state is read. When a row changes, its old line moves to the history below with the day it stopped being true. Nothing is deleted (docs/proposals/2026-12-26-closing-the-loops-amended.md).

| Part | State | Last checked | Where its state is read |
|---|---|---|---|
| A search over the public record of what he has ruled | built | 2026-12-26 | `scripts/recall.mjs`, `scripts/lib/recall.mjs`, `scripts/test-recall.mjs`, `evals/recall-cases.jsonl` and the guide `docs/harness/recall.md`, all in this repository |
| The judge panel reads the code of a fix that internal-auditor opens | not built | 2026-12-26 | The text `auditor-fix-code-is-judged` in `scripts/judge.mjs` in this repository |
| The count that holds the weekly sample to its terms | built | 2026-12-26 | `scripts/session-sample.mjs`, `scripts/lib/session-sample.mjs`, `scripts/test-session-sample.mjs` and the guide `docs/harness/session-sample.md`, all in this repository |
| The weekly sample job itself | read elsewhere | not checked here | `docs/harness/cloud-session-miner.md` says where |
| The sealed runner, and this repository as a target of the fix queue | read elsewhere | not checked here | internal-auditor's `AGENTS.md`, rule 2 and its fix queue section |
| His exact words kept and shown back | read elsewhere | not checked here | Control Center's own documents |
| Sealed guesses and their scores | read elsewhere | not checked here | Control Center's own documents |

One conflict is named here so that it is not lost. When these terms were written, internal-auditor's own rules said that this repository is never a target of its fix queue. That prohibition governs until internal-auditor's rules change, and until then nothing in section 1 is in force.

### History

These are the rows as they were first written on 26 December 2026, each closed on the day it was replaced.

| Part | State when written | True until |
|---|---|---|
| Repairs opened here by internal-auditor | Not built. internal-auditor's own rules still said this repository was never a target | 2026-12-26, replaced by the two rows above on the panel and on the sealed runner |
| The sealed runner | Not built | 2026-12-26, replaced by the row above that names where its state is read |
| His exact words kept and shown back | Not built | 2026-12-26, replaced by the row above that names where its state is read |
| The weekly sample of work sessions | Not built. `docs/harness/cloud-session-miner.md` said what was retired and what this replaces | 2026-12-26, replaced by the two rows above on the count and on the job |
| Sealed guesses and their scores | Not built. The record held no verdict on 26 December 2026 | 2026-12-26, replaced by the row above that names where its state is read |
